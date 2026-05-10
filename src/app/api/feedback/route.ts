import { NextRequest, NextResponse } from 'next/server';
import { feedbackRequestSchema } from '@/types/feedback';
import { scenarioRegistry } from '@/data/scenarios';
import { createSlidingWindowLimiter } from '@/lib/rateLimit';
// import { generateFeedback } from '@/lib/feedback/openaiClient';
import { structuredError } from '@/lib/errorLogger';

// ===== MOCK MODE =====
// 当设置了 OPENAI_API_KEY 时使用真实 AI，否则返回 mock 数据
const USE_MOCK = !process.env.OPENAI_API_KEY;

const rateLimiter = createSlidingWindowLimiter(10, 60_000);

function generateMockFeedback(decisionLog: any[]) {
  // 分析决策路径生成 mock 反馈
  const choiceEntries = decisionLog.filter((e: any) => e.kind === 'choice-selected');
  const hasListen = choiceEntries.some((e: any) => e.choiceId === 'A' && e.nodeId === 'doubt');
  const hasMoreNeeds = choiceEntries.some((e: any) => e.choiceId === 'B' && e.nodeId === 'trust');

  const strengths: string[] = [];
  const improvements: string[] = [];

  if (hasListen) {
    strengths.push('选择先倾听客户，展现了良好的同理心');
    strengths.push('没有急于推销，而是让客户主动表达');
  } else {
    improvements.push('建议先倾听客户的真实顾虑，而不是直接解释产品');
    improvements.push('过早进入产品讲解可能让客户产生抵触情绪');
  }

  if (hasMoreNeeds) {
    strengths.push('选择继续了解需求，有助于提供更精准的方案');
  } else {
    improvements.push('可以多了解客户的全面需求，而不是急于推荐单一产品');
  }

  const score = hasListen ? (hasMoreNeeds ? 88 : 75) : (hasMoreNeeds ? 65 : 55);

  return {
    summary: hasListen
      ? '整体表现不错！你展现了良好的倾听能力，能够让客户放下防备，逐步建立信任。在后续的需求挖掘和方案推荐环节还有提升空间。'
      : '本次训练中，你在应对客户质疑时选择了直接解释的方式，这在实际销售中可能会让客户感到被说教。建议在未来的沟通中多运用倾听技巧，先理解客户的真实顾虑。',
    strengths,
    improvements,
    score,
  };
}

export async function POST(request: NextRequest) {
  // Rate limiting
  const ip = request.headers.get('x-forwarded-for') ?? request.ip ?? 'unknown';
  const session = request.cookies.get('session')?.value ?? 'no-session';
  const key = `${ip}:${session}`;

  const rateResult = rateLimiter.consume(key);
  if (!rateResult.allowed) {
    return NextResponse.json(
      { error: 'rate_limited', retryAfterSeconds: rateResult.retryAfterSeconds },
      { status: 429 }
    );
  }

  // Parse and validate body
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'invalid_request', details: 'Invalid JSON body' },
      { status: 400 }
    );
  }

  const parsed = feedbackRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'invalid_request', details: parsed.error.issues[0]?.message ?? 'Validation failed' },
      { status: 400 }
    );
  }

  const { scenarioId, decisionLog, locale } = parsed.data;

  // Cross-check scenarioId exists
  const scenario = scenarioRegistry.find(s => s.id === scenarioId);
  if (!scenario) {
    return NextResponse.json(
      { error: 'invalid_request', details: `scenarioId "${scenarioId}" not found` },
      { status: 400 }
    );
  }

  // Cross-check last entry is an ending node
  const lastEntry = decisionLog[decisionLog.length - 1];
  const lastNode = scenario.nodes.find(n => n.id === lastEntry.nodeId);
  if (!lastNode || !lastNode.isEnding) {
    return NextResponse.json(
      { error: 'invalid_request', details: 'Last decision log entry must correspond to an ending node' },
      { status: 400 }
    );
  }

  // Mock mode: return simulated feedback based on decision path
  if (USE_MOCK) {
    // Simulate a small delay like a real API call
    await new Promise(resolve => setTimeout(resolve, 800));
    const mockFeedback = generateMockFeedback(decisionLog);
    return NextResponse.json(mockFeedback, { status: 200 });
  }

  // Real mode: Call GPT-4o
  try {
    const { generateFeedback } = await import('@/lib/feedback/openaiClient');
    const feedback = await generateFeedback({
      scenarioId,
      decisionLog: decisionLog as any,
      locale: locale ?? 'zh-CN',
    });
    return NextResponse.json(feedback, { status: 200 });
  } catch (error) {
    structuredError({
      scenarioId,
      errorType: 'ai_generation_failed',
      errorMessage: error instanceof Error ? error.message : 'Unknown error',
    });
    return NextResponse.json(
      { error: 'ai_unavailable', retryAfterSeconds: 30 },
      { status: 503 }
    );
  }
}

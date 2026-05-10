export type Choice = {
  id: 'A' | 'B' | 'C';
  text: string; // 1–100
  to: string; // 指向 Scenario.nodes 中某 id
};

export type Node = {
  id: string; // 1–50，在 Scenario 内唯一
  title: string; // 1–50
  videoFile: string; // 非空；相对或绝对 URL
  customerLine?: string; // 0–500
  nextNodeId?: string; // 若存在 → ∈ N(s)
  choices?: Choice[]; // 若存在 → 长度 1–3
  feedback?: string; // 1–500
  isEnding?: boolean;
};

export type Scenario = {
  id: string; // ^[a-z][a-z0-9]*(-[a-z0-9]+)*$，1–50
  title: string; // 1–50
  description: string; // 1–500
  estimatedMinutes: number; // 整数 1–999
  videoBasePath: string; // 非空
  startNodeId: string; // ∈ N(s)
  nodes: Node[]; // 长度 1–100
};

export type NodeType = 'normal' | 'choice' | 'highlight' | 'ending';

export function classifyNode(node: Node): NodeType {
  if (node.isEnding) return 'ending';
  if (node.choices && node.choices.length > 0) return 'choice';
  if (typeof node.feedback === 'string' && node.feedback.length > 0) return 'highlight';
  return 'normal';
}

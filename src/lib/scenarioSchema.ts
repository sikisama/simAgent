import { z } from 'zod';

const choiceSchema = z.object({
  id: z.enum(['A', 'B', 'C']),
  text: z.string().min(1).max(100),
  to: z.string().min(1).max(50),
});

const nodeSchema = z.object({
  id: z.string().min(1).max(50),
  title: z.string().min(1).max(50),
  videoFile: z.string().min(1),
  customerLine: z.string().max(500).optional(),
  nextNodeId: z.string().min(1).max(50).optional(),
  choices: z.array(choiceSchema).min(1).max(3).optional(),
  feedback: z.string().min(1).max(500).optional(),
  isEnding: z.boolean().optional(),
});

export const scenarioSchema = z.object({
  id: z.string().min(1).max(50).regex(/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/),
  title: z.string().min(1).max(50),
  description: z.string().min(1).max(500),
  estimatedMinutes: z.number().int().min(1).max(999),
  videoBasePath: z.string().min(1),
  startNodeId: z.string().min(1).max(50),
  nodes: z.array(nodeSchema).min(1).max(100),
});

export type ScenarioInput = z.infer<typeof scenarioSchema>;

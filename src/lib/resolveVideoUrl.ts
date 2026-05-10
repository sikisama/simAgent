import { ValidationError } from './errors';
import type { Scenario, Node } from '@/types/scenario';

export function resolveVideoUrl(scenario: Scenario, node: Node): string {
  const vf = node.videoFile;
  if (typeof vf !== 'string' || vf.length === 0) {
    throw new ValidationError(`videoFile missing on node ${node.id}`);
  }
  if (/^https?:\/\//.test(vf)) return vf; // 绝对 URL 大小写敏感
  const url = scenario.videoBasePath + vf;
  if (/(?<!:)\/{2,}/.test(url)) {
    throw new ValidationError(`double slash in resolved url: ${url}`);
  }
  return url;
}

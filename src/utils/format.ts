import { AttributeKey, Attributes } from '../types/game';
import { ATTRIBUTE_MAP } from '../data/lifeStages';

export function clamp(val: number, min = 0, max = 100): number {
  if (Number.isNaN(val)) return min;
  return Math.max(min, Math.min(max, Math.round(val)));
}

export function formatCredits(amount: number, showSign = false): string {
  const abs = Math.abs(Math.round(amount));
  const formatted = `₡${abs.toLocaleString('en-US')}`;
  if (showSign) {
    if (amount > 0) return `+${formatted}`;
    if (amount < 0) return `-${formatted}`;
  }
  return amount < 0 ? `-${formatted}` : formatted;
}

export function formatDeltaSummary(
  attributeChanges?: Partial<Attributes>,
  fundsDelta?: number
): string {
  const parts: string[] = [];
  if (attributeChanges) {
    for (const [k, v] of Object.entries(attributeChanges)) {
      if (!v) continue;
      const key = k as AttributeKey;
      const meta = ATTRIBUTE_MAP[key];
      const sign = v > 0 ? '+' : '';
      parts.push(`${meta ? meta.shortLabel : k} ${sign}${v}`);
    }
  }
  if (fundsDelta && fundsDelta !== 0) {
    parts.push(formatCredits(fundsDelta, true));
  }
  return parts.join(' · ');
}

export function createId(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function formatAge(age: number): string {
  return `${Math.floor(age)}`;
}

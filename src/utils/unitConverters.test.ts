import { describe, it, expect } from 'vitest';
import { lbsToKg, kgToLbs, ftInToCm, normalizeToMetric } from './unitConverters';

describe('unitConverters', () => {
  it('converts lbs to kg', () => {
    expect(Math.round(lbsToKg(180) * 10) / 10).toBe(81.6);
  });

  it('converts kg to lbs', () => {
    expect(Math.round(kgToLbs(80) * 10) / 10).toBe(176.4);
  });

  it('converts ft/in to cm', () => {
    expect(Math.round(ftInToCm(5, 10))).toBe(178);
  });

  it('passes through metric values unchanged', () => {
    const result = normalizeToMetric(80, 180, 'metric');
    expect(result).toEqual({ weight_kg: 80, height_cm: 180 });
  });

  it('converts imperial weight and height', () => {
    const result = normalizeToMetric(180, 5, 'imperial', 10);
    expect(result.weight_kg).toBeCloseTo(81.65, 0);
    expect(result.height_cm).toBeCloseTo(177.8, 0);
  });
});

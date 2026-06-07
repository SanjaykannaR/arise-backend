const LBS_TO_KG = 0.453592;
const KG_TO_LBS = 2.20462;
const IN_TO_CM = 2.54;
const CM_TO_IN = 0.393701;

export function lbsToKg(lbs: number): number {
  return lbs * LBS_TO_KG;
}

export function kgToLbs(kg: number): number {
  return kg * KG_TO_LBS;
}

export function inToCm(inches: number): number {
  return inches * IN_TO_CM;
}

export function cmToIn(cm: number): number {
  return cm * CM_TO_IN;
}

/** Convert ft + in to cm */
export function ftInToCm(feet: number, inches: number): number {
  return (feet * 12 + inches) * IN_TO_CM;
}

export function normalizeToMetric(
  weight: number,
  height: number,
  units: 'metric' | 'imperial',
  heightInches?: number,
): { weight_kg: number; height_cm: number } {
  if (units === 'metric') {
    return { weight_kg: weight, height_cm: height };
  }
  // Imperial: weight in lbs, height in feet (with optional inches passed separately)
  const totalInches = heightInches !== undefined ? height * 12 + heightInches : height;
  return {
    weight_kg: lbsToKg(weight),
    height_cm: inToCm(totalInches),
  };
}

export function displayWeight(kg: number, units: 'metric' | 'imperial'): number {
  return units === 'metric' ? Math.round(kg * 10) / 10 : Math.round(kgToLbs(kg) * 10) / 10;
}

export function displayHeight(cm: number, units: 'metric' | 'imperial'): number {
  return units === 'metric' ? Math.round(cm * 10) / 10 : Math.round(cmToIn(cm) * 10) / 10;
}

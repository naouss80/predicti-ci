export function updateProb(
  currentYesProb: number,
  side: 'YES' | 'NO',
  amountXof: number,
): number {
  const impact = Math.min(amountXof / 1500, 7)
  if (side === 'YES') {
    return Math.min(95, currentYesProb + impact * (1 - currentYesProb / 100))
  }
  return Math.max(5, currentYesProb - impact * (currentYesProb / 100))
}

export function calcPayout(amountXof: number, probPercent: number): number {
  return Math.round((amountXof * 100) / probPercent)
}

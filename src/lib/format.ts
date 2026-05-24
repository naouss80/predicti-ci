export const formatXOF = (n: number) =>
  Math.round(n).toLocaleString('fr-FR') + ' XOF'

export const formatPercent = (p: number) => `${Math.round(p)}%`

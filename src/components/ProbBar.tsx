type Props = {
  yesProb: number
  height?: 'sm' | 'md' | 'lg'
}

const HEIGHTS = { sm: 'h-1.5', md: 'h-2', lg: 'h-3' } as const

export function ProbBar({ yesProb, height = 'md' }: Props) {
  const yes = Math.max(0, Math.min(100, yesProb))
  return (
    <div className={`flex w-full overflow-hidden rounded-full bg-dim ${HEIGHTS[height]}`}>
      <div
        className="bg-yes transition-[width] duration-500 ease-out"
        style={{ width: `${yes}%` }}
      />
      <div
        className="bg-no transition-[width] duration-500 ease-out"
        style={{ width: `${100 - yes}%` }}
      />
    </div>
  )
}

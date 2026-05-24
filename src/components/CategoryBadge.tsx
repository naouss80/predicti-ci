import {
  Landmark,
  Star,
  TrendingDown,
  Music,
  Plane,
  Tag,
  type LucideIcon,
} from 'lucide-react'

const ICONS: Record<string, LucideIcon> = {
  Landmark,
  Star,
  TrendingDown,
  Music,
  Plane,
}

type Props = {
  label: string
  color: string
  icon: string
  size?: 'sm' | 'md'
}

export function CategoryBadge({ label, color, icon, size = 'sm' }: Props) {
  const Icon = ICONS[icon] ?? Tag
  const sizing = size === 'md' ? 'px-3 py-1.5 text-xs' : 'px-2.5 py-1 text-[11px]'

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold uppercase tracking-wide ${sizing}`}
      style={{ backgroundColor: `${color}1F`, color }}
    >
      <Icon size={size === 'md' ? 14 : 12} strokeWidth={2.5} />
      {label}
    </span>
  )
}

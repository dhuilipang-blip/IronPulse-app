'use client'

import { formatCurrency } from '@/lib/utils'

type MonthlyPoint = { month: string; revenue: number; checkIns: number; sessions: number }
type StatusPoint = { status: string; count: number }

const STATUS_META: Record<string, { label: string; color: string }> = {
  ACTIVE: { label: 'Activos', color: '#c6f135' },
  PAUSED: { label: 'Pausados', color: '#f59e0b' },
  EXPIRED: { label: 'Vencidos', color: '#f87171' },
  CANCELLED: { label: 'Cancelados', color: '#6b7280' },
}

function niceMax(n: number) {
  if (n <= 0) return 4
  const pow = Math.pow(10, Math.floor(Math.log10(n)))
  const step = pow / 2
  return Math.ceil(n / step) * step
}

export function RevenueAreaChart({ data }: { data: MonthlyPoint[] }) {
  const w = 640
  const h = 260
  const pad = { t: 20, r: 20, b: 28, l: 44 }
  const iw = w - pad.l - pad.r
  const ih = h - pad.t - pad.b
  const max = niceMax(Math.max(...data.map(d => d.revenue), 1))
  const points = data.map((d, i) => {
    const x = pad.l + (i * iw) / Math.max(data.length - 1, 1)
    const y = pad.t + ih - (d.revenue / max) * ih
    return { x, y, d }
  })
  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')
  const area = `${line} L ${points[points.length - 1]?.x.toFixed(1) ?? pad.l} ${pad.t + ih} L ${points[0]?.x.toFixed(1) ?? pad.l} ${pad.t + ih} Z`
  const ticks = [0, 0.25, 0.5, 0.75, 1].map(t => ({ v: Math.round(max * t), y: pad.t + ih - t * ih }))

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-[260px]">
        <defs>
          <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c6f135" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#c6f135" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((t, i) => (
          <g key={i}>
            <line x1={pad.l} y1={t.y} x2={w - pad.r} y2={t.y} stroke="#262c36" strokeDasharray="4 4" />
            <text x={pad.l - 8} y={t.y + 4} textAnchor="end" fontSize="10" fill="#8b949f">€{t.v}</text>
          </g>
        ))}
        {points.map((p, i) => (
          <text key={i} x={p.x} y={h - 6} textAnchor="middle" fontSize="11" fill="#8b949f">{p.d.month}</text>
        ))}
        <path d={area} fill="url(#revGrad)" />
        <path d={line} fill="none" stroke="#c6f135" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="3.5" fill="#c6f135" stroke="#0b0d10" strokeWidth="2" />
            <title>{`${p.d.month}: ${formatCurrency(p.d.revenue)}`}</title>
          </g>
        ))}
      </svg>
    </div>
  )
}

export function ActivityBarChart({ data }: { data: MonthlyPoint[] }) {
  const w = 640
  const h = 260
  const pad = { t: 20, r: 20, b: 28, l: 36 }
  const iw = w - pad.l - pad.r
  const ih = h - pad.t - pad.b
  const max = niceMax(Math.max(...data.map(d => Math.max(d.checkIns, d.sessions)), 1))
  const groupW = iw / Math.max(data.length, 1)
  const barW = Math.min(22, groupW * 0.22)
  const gap = 6
  const ticks = [0, 0.25, 0.5, 0.75, 1].map(t => ({ v: Math.round(max * t), y: pad.t + ih - t * ih }))

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-[260px]">
        {ticks.map((t, i) => (
          <g key={i}>
            <line x1={pad.l} y1={t.y} x2={w - pad.r} y2={t.y} stroke="#262c36" strokeDasharray="4 4" />
            <text x={pad.l - 8} y={t.y + 4} textAnchor="end" fontSize="10" fill="#8b949f">{t.v}</text>
          </g>
        ))}
        {data.map((d, i) => {
          const cx = pad.l + i * groupW + groupW / 2
          const h1 = (d.checkIns / max) * ih
          const h2 = (d.sessions / max) * ih
          const x1 = cx - barW - gap / 2
          const x2 = cx + gap / 2
          return (
            <g key={i}>
              <rect x={x1} y={pad.t + ih - h1} width={barW} height={Math.max(0, h1)} rx="4" fill="#c6f135">
                <title>{`${d.month} Check-ins: ${d.checkIns}`}</title>
              </rect>
              <rect x={x2} y={pad.t + ih - h2} width={barW} height={Math.max(0, h2)} rx="4" fill="#5eead4">
                <title>{`${d.month} Sesiones: ${d.sessions}`}</title>
              </rect>
              <text x={cx} y={h - 6} textAnchor="middle" fontSize="11" fill="#8b949f">{d.month}</text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export function MemberStatusDonut({ data }: { data: StatusPoint[] }) {
  const total = data.reduce((a, b) => a + b.count, 0)
  const radius = 80
  const stroke = 22
  const c = 2 * Math.PI * radius
  let offset = 0
  const segments = data.map((d) => {
    const frac = total > 0 ? d.count / total : 0
    const seg = { ...d, frac, dash: frac * c, offset: -offset }
    offset += frac * c
    return seg
  })

  return (
    <div className="flex items-center gap-6">
      <div className="relative flex-shrink-0" style={{ width: 200, height: 200 }}>
        <svg viewBox="0 0 200 200" className="w-[200px] h-[200px] -rotate-90">
          <circle cx="100" cy="100" r={radius} fill="none" stroke="#1a1f27" strokeWidth={stroke} />
          {total > 0 ? segments.filter(s => s.count > 0).map((s) => {
            const meta = STATUS_META[s.status] || { color: '#6b7280' }
            return (
              <circle key={s.status} cx="100" cy="100" r={radius} fill="none" stroke={meta.color} strokeWidth={stroke}
                strokeDasharray={`${s.dash} ${c - s.dash}`} strokeDashoffset={s.offset} strokeLinecap="butt" />
            )
          }) : (
            <circle cx="100" cy="100" r={radius} fill="none" stroke="#262c36" strokeWidth={stroke} />
          )}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-2xl font-semibold text-[#f5f5f5] font-[family-name:var(--font-geist-mono)]">{total}</span>
          <span className="text-[10px] tracking-[0.18em] text-[#8b949f] uppercase mt-1">Miembros</span>
        </div>
      </div>
      <div className="space-y-3 flex-1 min-w-0">
        {data.map((d) => {
          const meta = STATUS_META[d.status] || { label: d.status, color: '#6b7280' }
          const pct = total > 0 ? Math.round((d.count / total) * 100) : 0
          return (
            <div key={d.status} className="flex items-center justify-between gap-3 text-sm">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: meta.color }} />
                <span className="text-[#b6beca] truncate">{meta.label}</span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-[#6b7280] text-xs font-[family-name:var(--font-geist-mono)]">{pct}%</span>
                <span className="text-[#f3f4f6] font-[family-name:var(--font-geist-mono)] text-xs w-5 text-right">{d.count}</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

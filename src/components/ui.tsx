import { cn } from '@/lib/utils'
import { ButtonHTMLAttributes, InputHTMLAttributes, SelectHTMLAttributes, HTMLAttributes } from 'react'

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('bg-[#14171c] border border-[#262c36] rounded-2xl', className)} {...props} />
}

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('px-5 py-4 border-b border-[#262c36] flex items-center justify-between gap-4', className)} {...props} />
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn('text-sm font-semibold tracking-wide text-[#f3f4f6]', className)} {...props} />
}

export function CardBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('p-5', className)} {...props} />
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; size?: 'sm' | 'md' }
export function Button({ className, variant = 'primary', size = 'md', ...props }: ButtonProps) {
  const base = 'inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none rounded-lg'
  const sizes = { sm: 'px-3 py-1.5 text-xs', md: 'px-4 py-2.5 text-sm' }
  const variants = {
    primary: 'bg-[#c6f135] text-[#0b0d10] hover:bg-[#d7fb5a] shadow-[0_0_0_1px_rgba(198,241,53,0.4),0_8px_24px_rgba(198,241,53,0.15)]',
    secondary: 'bg-[#1e232c] text-[#f3f4f6] border border-[#333b47] hover:bg-[#262c36] hover:border-[#444d5a]',
    ghost: 'text-[#9ca3af] hover:text-[#f3f4f6] hover:bg-white/[0.05]',
    danger: 'bg-[#ef4444]/10 text-[#f87171] border border-[#ef4444]/30 hover:bg-[#ef4444]/20',
  }
  return <button className={cn(base, sizes[size], variants[variant], className)} {...props} />
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn('w-full bg-[#0f1216] border border-[#2a313c] rounded-lg px-3.5 py-2.5 text-sm text-[#f3f4f6] placeholder:text-[#6b7280] focus:outline-none focus:border-[#c6f135]/60 focus:ring-1 focus:ring-[#c6f135]/30 transition-colors', className)} {...props} />
}

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn('w-full bg-[#0f1216] border border-[#2a313c] rounded-lg px-3.5 py-2.5 text-sm text-[#f3f4f6] focus:outline-none focus:border-[#c6f135]/60 focus:ring-1 focus:ring-[#c6f135]/30 transition-colors', className)} {...props} />
}

export function Label({ className, ...props }: HTMLAttributes<HTMLLabelElement> & { htmlFor?: string }) {
  return <label className={cn('block text-xs font-medium text-[#b6beca] mb-1.5 tracking-wide', className)} {...props} />
}

export function Badge({ className, tone = 'default', ...props }: HTMLAttributes<HTMLSpanElement> & { tone?: 'default' | 'green' | 'yellow' | 'red' | 'blue' | 'muted' }) {
  const tones = {
    default: 'bg-white/[0.06] text-[#d1d5db] border-white/10',
    green: 'bg-[#c6f135]/10 text-[#c6f135] border-[#c6f135]/25',
    yellow: 'bg-amber-400/10 text-amber-300 border-amber-400/25',
    red: 'bg-red-400/10 text-red-300 border-red-400/25',
    blue: 'bg-sky-400/10 text-sky-300 border-sky-400/25',
    muted: 'bg-white/[0.04] text-[#9ca3af] border-white/10',
  }
  return <span className={cn('inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold border tracking-wide', tones[tone], className)} {...props} />
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="py-14 px-6 text-center border border-dashed border-[#2f3642] rounded-xl bg-[#101318]/50">
      <div className="mx-auto w-12 h-12 rounded-full bg-[#1a1f27] border border-[#2a313c] flex items-center justify-center text-[#6b7280] mb-4">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="9"/><path d="M9 9h.01M15 9h.01"/><path d="M8 15c1.333-1 2.667-1.5 4-1.5s2.667.5 4 1.5"/></svg>
      </div>
      <p className="text-sm font-medium text-[#e5e7eb]">{title}</p>
      {description && <p className="text-sm text-[#9ca3af] mt-1 max-w-sm mx-auto">{description}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  )
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-[#14171c] border border-[#2a313c] rounded-2xl shadow-2xl animate-fade-up max-h-[90vh] overflow-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#262c36] sticky top-0 bg-[#14171c] rounded-t-2xl z-10">
          <h2 className="text-base font-semibold text-[#f3f4f6] font-[family-name:var(--font-geist-mono)] tracking-tight">{title}</h2>
          <button onClick={onClose} className="p-2 text-[#9ca3af] hover:text-white hover:bg-white/5 rounded-lg transition-colors" aria-label="Cerrar">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

export function PageHeader({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between mb-8 animate-fade-up">
      <div className="pl-10 lg:pl-0">
        {eyebrow && <p className="text-[11px] font-semibold tracking-[0.25em] text-[#c6f135] uppercase mb-2 font-[family-name:var(--font-geist-mono)]">{eyebrow}</p>}
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#f5f5f5]" style={{ fontFamily: 'var(--font-geist-sans)' }}>{title}</h1>
        {description && <p className="mt-2 text-sm text-[#9ca3af] max-w-2xl">{description}</p>}
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  )
}

export function StatCard({ label, value, hint, icon, tone = 'lime' }: { label: string; value: string | number; hint?: string; icon: React.ReactNode; tone?: 'lime' | 'blue' | 'amber' | 'rose' }) {
  const tones = {
    lime: 'text-[#c6f135] bg-[#c6f135]/10 border-[#c6f135]/20',
    blue: 'text-sky-300 bg-sky-400/10 border-sky-400/20',
    amber: 'text-amber-300 bg-amber-400/10 border-amber-400/20',
    rose: 'text-rose-300 bg-rose-400/10 border-rose-400/20',
  }
  return (
    <Card className="p-5 relative overflow-hidden group hover:border-[#3a4352] transition-colors">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#8b949f] uppercase">{label}</p>
          <p className="mt-3 text-3xl font-semibold text-[#f5f5f5] tracking-tight font-[family-name:var(--font-geist-mono)]">{value}</p>
          {hint && <p className="mt-2 text-xs text-[#9ca3af]">{hint}</p>}
        </div>
        <div className={cn('w-11 h-11 rounded-xl border flex items-center justify-center flex-shrink-0', tones[tone])}>
          {icon}
        </div>
      </div>
      <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-white/[0.02] group-hover:bg-white/[0.035] transition-colors" />
    </Card>
  )
}

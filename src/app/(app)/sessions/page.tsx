'use client'

import { useEffect, useMemo, useState } from 'react'
import { PageHeader, Card, CardBody, Button, Input, Select, Label, Badge, Modal, EmptyState } from '@/components/ui'
import { IconPlus, IconEdit, IconTrash, IconCalendar, IconClock, IconCheck } from '@/components/icons'
import { formatDateTime } from '@/lib/utils'

type Member = { id: string; firstName: string; lastName: string }
type Trainer = { id: string; name: string }
type Session = {
  id: string; title: string; type: string; date: string; durationMin: number; status: string; notes: string | null;
  memberId: string; trainerId: string | null; member: Member; trainer: Trainer | null
}

const empty = { title: '', type: 'Fuerza', date: '', durationMin: '60', status: 'SCHEDULED', notes: '', memberId: '', trainerId: '' }
const statusLabel: Record<string, string> = { SCHEDULED: 'Programada', COMPLETED: 'Completada', CANCELLED: 'Cancelada' }
const statusTone: Record<string, 'blue' | 'green' | 'muted'> = { SCHEDULED: 'blue', COMPLETED: 'green', CANCELLED: 'muted' }

function toLocalInput(d: string) {
  const dt = new Date(d)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`
}

export default function SessionsPage() {
  const [sessions, setSessions] = useState<Session[]>([])
  const [members, setMembers] = useState<Member[]>([])
  const [trainers, setTrainers] = useState<Trainer[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('ALL')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Session | null>(null)
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = async () => {
    const [s, m, t] = await Promise.all([fetch('/api/sessions').then(r => r.json()), fetch('/api/members').then(r => r.json()), fetch('/api/trainers').then(r => r.json())])
    setSessions(s); setMembers(m); setTrainers(t); setLoading(false)
  }
  useEffect(() => { load() }, [])

  const filtered = useMemo(() => sessions.filter(s => filter === 'ALL' || s.status === filter), [sessions, filter])

  const openNew = () => { setEditing(null); setForm(empty); setError(''); setOpen(true) }
  const openEdit = (s: Session) => {
    setEditing(s)
    setForm({ title: s.title, type: s.type, date: toLocalInput(s.date), durationMin: String(s.durationMin), status: s.status, notes: s.notes || '', memberId: s.memberId, trainerId: s.trainerId || '' })
    setError(''); setOpen(true)
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true); setError('')
    const res = await fetch(editing ? `/api/sessions/${editing.id}` : '/api/sessions', { method: editing ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    const data = await res.json(); setSaving(false)
    if (!res.ok) { setError(data.error || 'Error'); return }
    setOpen(false); setNotice(editing ? 'Sesión actualizada' : 'Sesión programada'); setTimeout(() => setNotice(''), 2500); load()
  }

  const remove = async (s: Session) => {
    if (!confirm(`¿Eliminar la sesión "${s.title}"?`)) return
    await fetch(`/api/sessions/${s.id}`, { method: 'DELETE' }); setNotice('Sesión eliminada'); setTimeout(() => setNotice(''), 2500); load()
  }

  const quickStatus = async (s: Session, status: string) => {
    await fetch(`/api/sessions/${s.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) })
    load()
  }

  return (
    <div>
      <PageHeader eyebrow="Agenda" title="Sesiones" description="Programa y gestiona las sesiones de entrenamiento." action={<Button onClick={openNew}><IconPlus size={16} /> Nueva sesión</Button>} />
      {notice && <div className="mb-5 px-4 py-3 rounded-lg bg-[#c6f135]/10 border border-[#c6f135]/25 text-[#c6f135] text-sm flex items-center gap-2"><IconCheck size={16} />{notice}</div>}

      <Card className="mb-6">
        <CardBody className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div className="flex gap-2 flex-wrap">
            {(['ALL', 'SCHEDULED', 'COMPLETED', 'CANCELLED'] as const).map(s => (
              <button key={s} onClick={() => setFilter(s)} className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${filter === s ? 'bg-[#c6f135]/10 text-[#c6f135] border-[#c6f135]/30' : 'bg-transparent text-[#9ca3af] border-[#2a313c] hover:text-[#f3f4f6] hover:border-[#3a4352]'}`}>
                {s === 'ALL' ? 'Todas' : statusLabel[s]}
              </button>
            ))}
          </div>
          <span className="text-xs text-[#8b949f] font-[family-name:var(--font-geist-mono)]">{filtered.length} sesiones</span>
        </CardBody>
      </Card>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[900px]">
            <thead>
              <tr className="text-left text-[11px] tracking-[0.15em] uppercase text-[#8b949f] border-b border-[#262c36]">
                <th className="px-5 py-3.5 font-semibold">Sesión</th>
                <th className="px-5 py-3.5 font-semibold">Miembro</th>
                <th className="px-5 py-3.5 font-semibold">Entrenador</th>
                <th className="px-5 py-3.5 font-semibold">Fecha</th>
                <th className="px-5 py-3.5 font-semibold">Duración</th>
                <th className="px-5 py-3.5 font-semibold">Estado</th>
                <th className="px-5 py-3.5 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#262c36]">
              {loading ? (
                <tr><td colSpan={7} className="px-5 py-10 text-center text-[#8b949f]">Cargando sesiones...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="p-6"><EmptyState title="No hay sesiones" description={sessions.length === 0 ? 'Programa la primera sesión de entrenamiento.' : 'No hay sesiones con este filtro.'} action={sessions.length === 0 ? <Button onClick={openNew}><IconPlus size={16} />Crear sesión</Button> : undefined} /></td></tr>
              ) : filtered.map(s => (
                <tr key={s.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-[#1a1f27] border border-[#2a313c] flex items-center justify-center text-[#c6f135] flex-shrink-0"><IconCalendar size={16} /></div>
                      <div>
                        <p className="font-medium text-[#f3f4f6]">{s.title}</p>
                        <p className="text-[11px] text-[#8b949f]">{s.type}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-[#d1d5db]">{s.member.firstName} {s.member.lastName}</td>
                  <td className="px-5 py-4 text-[#d1d5db]">{s.trainer?.name || <span className="text-[#6b7280]">—</span>}</td>
                  <td className="px-5 py-4 text-[#9ca3af] font-[family-name:var(--font-geist-mono)] text-xs whitespace-nowrap">{formatDateTime(s.date)}</td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-1.5 text-[#b6beca] text-xs"><IconClock size={13} className="text-[#6b7280]" />{s.durationMin} min</span>
                  </td>
                  <td className="px-5 py-4"><Badge tone={statusTone[s.status] || 'muted'}>{statusLabel[s.status] || s.status}</Badge></td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1">
                      {s.status === 'SCHEDULED' && (
                        <button onClick={() => quickStatus(s, 'COMPLETED')} className="p-2 rounded-lg text-[#8b949f] hover:text-[#c6f135] hover:bg-[#c6f135]/10 transition-colors" title="Marcar completada"><IconCheck size={16} /></button>
                      )}
                      <button onClick={() => openEdit(s)} className="p-2 rounded-lg text-[#8b949f] hover:text-white hover:bg-white/5 transition-colors" title="Editar"><IconEdit size={16} /></button>
                      <button onClick={() => remove(s)} className="p-2 rounded-lg text-[#8b949f] hover:text-red-400 hover:bg-red-400/10 transition-colors" title="Eliminar"><IconTrash size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Editar sesión' : 'Nueva sesión'}>
        <form onSubmit={save} className="space-y-4">
          {error && <div className="px-3 py-2.5 rounded-lg bg-red-400/10 border border-red-400/25 text-red-300 text-sm">{error}</div>}
          <div><Label>Título *</Label><Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required placeholder="Ej: Fuerza tren superior" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Tipo *</Label>
              <Select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                {['Fuerza', 'HIIT', 'Cardio', 'Movilidad', 'Funcional', 'Personalizado'].map(t => <option key={t} value={t}>{t}</option>)}
              </Select>
            </div>
            <div><Label>Duración (min) *</Label><Input type="number" min="10" value={form.durationMin} onChange={e => setForm({ ...form, durationMin: e.target.value })} required /></div>
          </div>
          <div><Label>Fecha y hora *</Label><Input type="datetime-local" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Miembro *</Label>
              <Select value={form.memberId} onChange={e => setForm({ ...form, memberId: e.target.value })} required>
                <option value="">Seleccionar miembro</option>
                {members.map(m => <option key={m.id} value={m.id}>{m.firstName} {m.lastName}</option>)}
              </Select>
            </div>
            <div>
              <Label>Entrenador</Label>
              <Select value={form.trainerId} onChange={e => setForm({ ...form, trainerId: e.target.value })}>
                <option value="">Sin asignar</option>
                {trainers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </Select>
            </div>
          </div>
          <div>
            <Label>Estado</Label>
            <Select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
              <option value="SCHEDULED">Programada</option>
              <option value="COMPLETED">Completada</option>
              <option value="CANCELLED">Cancelada</option>
            </Select>
          </div>
          <div><Label>Notas</Label><Input value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Notas opcionales" /></div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Guardando...' : (editing ? 'Guardar cambios' : 'Crear sesión')}</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

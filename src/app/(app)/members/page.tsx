'use client'

import { useEffect, useMemo, useState } from 'react'
import { PageHeader, Card, CardBody, Button, Input, Select, Label, Badge, Modal, EmptyState } from '@/components/ui'
import { IconPlus, IconSearch, IconEdit, IconTrash, IconMail, IconPhone, IconCheck } from '@/components/icons'
import { formatDate, initials } from '@/lib/utils'

type Plan = { id: string; name: string }
type Trainer = { id: string; name: string }
type Member = {
  id: string; firstName: string; lastName: string; email: string; phone: string | null;
  goal: string | null; notes: string | null; status: string; joinDate: string;
  membershipPlanId: string | null; trainerId: string | null;
  membershipPlan: Plan | null; trainer: Trainer | null; _count: { checkIns: number }
}

const emptyForm = { firstName: '', lastName: '', email: '', phone: '', goal: '', notes: '', status: 'ACTIVE', membershipPlanId: '', trainerId: '' }
const statusLabel: Record<string, string> = { ACTIVE: 'Activo', PAUSED: 'Pausado', EXPIRED: 'Vencido', CANCELLED: 'Cancelado' }
const statusTone: Record<string, 'green' | 'yellow' | 'red' | 'muted'> = { ACTIVE: 'green', PAUSED: 'yellow', EXPIRED: 'red', CANCELLED: 'muted' }

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([])
  const [plans, setPlans] = useState<Plan[]>([])
  const [trainers, setTrainers] = useState<Trainer[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Member | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = async () => {
    const [m, p, t] = await Promise.all([
      fetch('/api/members').then(r => r.json()),
      fetch('/api/plans').then(r => r.json()),
      fetch('/api/trainers').then(r => r.json()),
    ])
    setMembers(m); setPlans(p); setTrainers(t); setLoading(false)
  }
  useEffect(() => { load() }, [])

  const filtered = useMemo(() => members.filter(m => {
    const q = query.toLowerCase()
    const matchQ = !q || `${m.firstName} ${m.lastName} ${m.email}`.toLowerCase().includes(q)
    const matchS = statusFilter === 'ALL' || m.status === statusFilter
    return matchQ && matchS
  }), [members, query, statusFilter])

  const openNew = () => { setEditing(null); setForm(emptyForm); setError(''); setOpen(true) }
  const openEdit = (m: Member) => {
    setEditing(m)
    setForm({ firstName: m.firstName, lastName: m.lastName, email: m.email, phone: m.phone || '', goal: m.goal || '', notes: m.notes || '', status: m.status, membershipPlanId: m.membershipPlanId || '', trainerId: m.trainerId || '' })
    setError(''); setOpen(true)
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true); setError('')
    const res = await fetch(editing ? `/api/members/${editing.id}` : '/api/members', {
      method: editing ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    const data = await res.json()
    setSaving(false)
    if (!res.ok) { setError(data.error || 'Error al guardar'); return }
    setOpen(false)
    setNotice(editing ? 'Miembro actualizado' : 'Miembro registrado')
    setTimeout(() => setNotice(''), 2500)
    load()
  }

  const remove = async (m: Member) => {
    if (!confirm(`¿Eliminar a ${m.firstName} ${m.lastName}? Esta acción no se puede deshacer.`)) return
    await fetch(`/api/members/${m.id}`, { method: 'DELETE' })
    setNotice('Miembro eliminado'); setTimeout(() => setNotice(''), 2500); load()
  }

  const checkIn = async (m: Member) => {
    await fetch('/api/checkins', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ memberId: m.id }) })
    setNotice(`Check-in registrado para ${m.firstName}`); setTimeout(() => setNotice(''), 2500); load()
  }

  return (
    <div>
      <PageHeader
        eyebrow="Gestión"
        title="Miembros"
        description="Administra los miembros del gimnasio, sus planes y entrenadores asignados."
        action={<Button onClick={openNew}><IconPlus size={16} /> Nuevo miembro</Button>}
      />

      {notice && <div className="mb-5 px-4 py-3 rounded-lg bg-[#c6f135]/10 border border-[#c6f135]/25 text-[#c6f135] text-sm flex items-center gap-2"><IconCheck size={16} />{notice}</div>}

      <Card className="mb-6">
        <CardBody className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6b7280]"><IconSearch size={16} /></span>
            <Input placeholder="Buscar por nombre o email..." value={query} onChange={e => setQuery(e.target.value)} className="pl-9" />
          </div>
          <Select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="sm:w-48">
            <option value="ALL">Todos los estados</option>
            <option value="ACTIVE">Activo</option>
            <option value="PAUSED">Pausado</option>
            <option value="EXPIRED">Vencido</option>
            <option value="CANCELLED">Cancelado</option>
          </Select>
        </CardBody>
      </Card>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[860px]">
            <thead>
              <tr className="text-left text-[11px] tracking-[0.15em] uppercase text-[#8b949f] border-b border-[#262c36]">
                <th className="px-5 py-3.5 font-semibold">Miembro</th>
                <th className="px-5 py-3.5 font-semibold">Contacto</th>
                <th className="px-5 py-3.5 font-semibold">Plan</th>
                <th className="px-5 py-3.5 font-semibold">Entrenador</th>
                <th className="px-5 py-3.5 font-semibold">Estado</th>
                <th className="px-5 py-3.5 font-semibold">Ingreso</th>
                <th className="px-5 py-3.5 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#262c36]">
              {loading ? (
                <tr><td colSpan={7} className="px-5 py-10 text-center text-[#8b949f]">Cargando miembros...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="p-6"><EmptyState title={members.length === 0 ? 'No hay miembros registrados' : 'Sin resultados'} description={members.length === 0 ? 'Agrega tu primer miembro para comenzar a gestionar el gimnasio.' : 'Prueba con otro término de búsqueda o filtro.'} action={members.length === 0 ? <Button onClick={openNew}><IconPlus size={16} />Agregar miembro</Button> : undefined} /></td></tr>
              ) : filtered.map(m => (
                <tr key={m.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#1f252e] border border-[#333b47] flex items-center justify-center text-[11px] font-semibold text-[#c6f135] font-[family-name:var(--font-geist-mono)] flex-shrink-0">
                        {initials(`${m.firstName} ${m.lastName}`)}
                      </div>
                      <div>
                        <p className="font-medium text-[#f3f4f6]">{m.firstName} {m.lastName}</p>
                        <p className="text-[11px] text-[#8b949f]">{m.goal || 'Sin objetivo definido'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="space-y-1 text-xs text-[#b6beca]">
                      <div className="flex items-center gap-2"><IconMail size={13} className="text-[#6b7280]" /><span className="truncate max-w-[180px]">{m.email}</span></div>
                      {m.phone && <div className="flex items-center gap-2"><IconPhone size={13} className="text-[#6b7280]" /><span>{m.phone}</span></div>}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-[#d1d5db]">{m.membershipPlan?.name || <span className="text-[#6b7280]">—</span>}</td>
                  <td className="px-5 py-4 text-[#d1d5db]">{m.trainer?.name || <span className="text-[#6b7280]">—</span>}</td>
                  <td className="px-5 py-4"><Badge tone={statusTone[m.status] || 'muted'}>{statusLabel[m.status] || m.status}</Badge></td>
                  <td className="px-5 py-4 text-[#9ca3af] font-[family-name:var(--font-geist-mono)] text-xs">{formatDate(m.joinDate)}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => checkIn(m)} className="p-2 rounded-lg text-[#8b949f] hover:text-[#c6f135] hover:bg-[#c6f135]/10 transition-colors" title="Registrar check-in"><IconCheck size={16} /></button>
                      <button onClick={() => openEdit(m)} className="p-2 rounded-lg text-[#8b949f] hover:text-white hover:bg-white/5 transition-colors" title="Editar"><IconEdit size={16} /></button>
                      <button onClick={() => remove(m)} className="p-2 rounded-lg text-[#8b949f] hover:text-red-400 hover:bg-red-400/10 transition-colors" title="Eliminar"><IconTrash size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && filtered.length > 0 && (
          <div className="px-5 py-3 border-t border-[#262c36] text-xs text-[#8b949f] flex justify-between">
            <span>Mostrando {filtered.length} de {members.length} miembros</span>
            <span className="font-[family-name:var(--font-geist-mono)]">{members.filter(m => m.status === 'ACTIVE').length} activos</span>
          </div>
        )}
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Editar miembro' : 'Nuevo miembro'}>
        <form onSubmit={save} className="space-y-4">
          {error && <div className="px-3 py-2.5 rounded-lg bg-red-400/10 border border-red-400/25 text-red-300 text-sm">{error}</div>}
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Nombre *</Label><Input value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} required /></div>
            <div><Label>Apellido *</Label><Input value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} required /></div>
          </div>
          <div><Label>Email *</Label><Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Teléfono</Label><Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+34 600..." /></div>
            <div>
              <Label>Estado</Label>
              <Select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                <option value="ACTIVE">Activo</option>
                <option value="PAUSED">Pausado</option>
                <option value="EXPIRED">Vencido</option>
                <option value="CANCELLED">Cancelado</option>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Plan de membresía</Label>
              <Select value={form.membershipPlanId} onChange={e => setForm({ ...form, membershipPlanId: e.target.value })}>
                <option value="">Sin plan</option>
                {plans.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </Select>
            </div>
            <div>
              <Label>Entrenador asignado</Label>
              <Select value={form.trainerId} onChange={e => setForm({ ...form, trainerId: e.target.value })}>
                <option value="">Sin asignar</option>
                {trainers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </Select>
            </div>
          </div>
          <div><Label>Objetivo</Label><Input value={form.goal} onChange={e => setForm({ ...form, goal: e.target.value })} placeholder="Ej: Ganar masa muscular" /></div>
          <div><Label>Notas</Label><Input value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Notas internas" /></div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Guardando...' : (editing ? 'Guardar cambios' : 'Crear miembro')}</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

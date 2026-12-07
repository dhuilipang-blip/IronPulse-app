'use client'

import { useEffect, useState } from 'react'
import { PageHeader, Card, CardBody, Button, Input, Label, Badge, Modal, EmptyState } from '@/components/ui'
import { IconPlus, IconEdit, IconTrash, IconMail, IconPhone, IconCheck } from '@/components/icons'
import { initials } from '@/lib/utils'

type Trainer = {
  id: string; name: string; email: string; phone: string | null; specialty: string; bio: string | null; active: boolean;
  _count: { members: number; sessions: number }
}
const empty = { name: '', email: '', phone: '', specialty: '', bio: '', active: true }

export default function TrainersPage() {
  const [trainers, setTrainers] = useState<Trainer[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Trainer | null>(null)
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = async () => { setTrainers(await fetch('/api/trainers').then(r => r.json())); setLoading(false) }
  useEffect(() => { load() }, [])

  const openNew = () => { setEditing(null); setForm(empty); setError(''); setOpen(true) }
  const openEdit = (t: Trainer) => { setEditing(t); setForm({ name: t.name, email: t.email, phone: t.phone || '', specialty: t.specialty, bio: t.bio || '', active: t.active }); setError(''); setOpen(true) }

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true); setError('')
    const res = await fetch(editing ? `/api/trainers/${editing.id}` : '/api/trainers', { method: editing ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    const data = await res.json(); setSaving(false)
    if (!res.ok) { setError(data.error || 'Error'); return }
    setOpen(false); setNotice(editing ? 'Entrenador actualizado' : 'Entrenador registrado'); setTimeout(() => setNotice(''), 2500); load()
  }
  const remove = async (t: Trainer) => {
    if (!confirm(`¿Eliminar a ${t.name}?`)) return
    await fetch(`/api/trainers/${t.id}`, { method: 'DELETE' }); setNotice('Entrenador eliminado'); setTimeout(() => setNotice(''), 2500); load()
  }

  return (
    <div>
      <PageHeader eyebrow="Equipo" title="Entrenadores" description="Gestiona el equipo de entrenadores y sus especialidades." action={<Button onClick={openNew}><IconPlus size={16} /> Nuevo entrenador</Button>} />
      {notice && <div className="mb-5 px-4 py-3 rounded-lg bg-[#c6f135]/10 border border-[#c6f135]/25 text-[#c6f135] text-sm flex items-center gap-2"><IconCheck size={16} />{notice}</div>}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">{[...Array(3)].map((_, i) => <div key={i} className="h-56 bg-white/5 rounded-2xl border border-[#262c36]" />)}</div>
      ) : trainers.length === 0 ? (
        <Card><CardBody><EmptyState title="No hay entrenadores" description="Registra a tu equipo para asignarlos a miembros y sesiones." action={<Button onClick={openNew}><IconPlus size={16} />Agregar entrenador</Button>} /></CardBody></Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {trainers.map((t) => (
            <Card key={t.id} className="group hover:border-[#3a4352] transition-colors overflow-hidden">
              <CardBody className="p-0">
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#1f2a1a] to-[#14171c] border border-[#c6f135]/20 flex items-center justify-center text-[#c6f135] font-semibold font-[family-name:var(--font-geist-mono)]">
                        {initials(t.name)}
                      </div>
                      <div>
                        <h3 className="text-base font-semibold text-[#f3f4f6]">{t.name}</h3>
                        <p className="text-xs text-[#c6f135] mt-0.5">{t.specialty}</p>
                      </div>
                    </div>
                    <Badge tone={t.active ? 'green' : 'muted'}>{t.active ? 'Activo' : 'Inactivo'}</Badge>
                  </div>
                  <p className="mt-4 text-sm text-[#9ca3af] leading-relaxed min-h-[40px]">{t.bio || 'Sin biografía.'}</p>
                  <div className="mt-4 space-y-2 text-xs text-[#b6beca]">
                    <div className="flex items-center gap-2"><IconMail size={13} className="text-[#6b7280]" />{t.email}</div>
                    {t.phone && <div className="flex items-center gap-2"><IconPhone size={13} className="text-[#6b7280]" />{t.phone}</div>}
                  </div>
                </div>
                <div className="px-5 py-3 border-t border-[#262c36] bg-[#101318]/60 flex items-center justify-between">
                  <div className="flex gap-4 text-xs text-[#8b949f]">
                    <span><span className="text-[#f3f4f6] font-medium font-[family-name:var(--font-geist-mono)]">{t._count.members}</span> miembros</span>
                    <span><span className="text-[#f3f4f6] font-medium font-[family-name:var(--font-geist-mono)]">{t._count.sessions}</span> sesiones</span>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(t)} className="p-2 rounded-lg text-[#8b949f] hover:text-white hover:bg-white/5" title="Editar"><IconEdit size={16} /></button>
                    <button onClick={() => remove(t)} className="p-2 rounded-lg text-[#8b949f] hover:text-red-400 hover:bg-red-400/10" title="Eliminar"><IconTrash size={16} /></button>
                  </div>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Editar entrenador' : 'Nuevo entrenador'}>
        <form onSubmit={save} className="space-y-4">
          {error && <div className="px-3 py-2.5 rounded-lg bg-red-400/10 border border-red-400/25 text-red-300 text-sm">{error}</div>}
          <div><Label>Nombre completo *</Label><Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Email *</Label><Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required /></div>
            <div><Label>Teléfono</Label><Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
          </div>
          <div><Label>Especialidad *</Label><Input value={form.specialty} onChange={e => setForm({ ...form, specialty: e.target.value })} placeholder="Ej: Fuerza & Powerlifting" required /></div>
          <div><Label>Biografía</Label><Input value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} placeholder="Experiencia y enfoque" /></div>
          <label className="flex items-center gap-2 text-sm text-[#d1d5db] cursor-pointer">
            <input type="checkbox" checked={form.active} onChange={e => setForm({ ...form, active: e.target.checked })} className="accent-[#c6f135]" />
            Entrenador activo
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Guardando...' : (editing ? 'Guardar cambios' : 'Crear entrenador')}</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

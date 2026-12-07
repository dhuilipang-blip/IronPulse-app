'use client'

import { useEffect, useState } from 'react'
import { PageHeader, Card, CardBody, Button, Input, Label, Badge, Modal, EmptyState } from '@/components/ui'
import { IconPlus, IconEdit, IconTrash, IconCheck } from '@/components/icons'
import { formatCurrency } from '@/lib/utils'

type Plan = { id: string; name: string; description: string | null; durationDays: number; price: number; features: string; active: boolean; _count: { members: number } }
const empty = { name: '', description: '', durationDays: '30', price: '', features: '', active: true }

function parseFeatures(raw: string): string[] {
  try { const p = JSON.parse(raw); return Array.isArray(p) ? p : [] } catch { return [] }
}

export default function PlansPage() {
  const [plans, setPlans] = useState<Plan[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Plan | null>(null)
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = async () => { setPlans(await fetch('/api/plans').then(r => r.json())); setLoading(false) }
  useEffect(() => { load() }, [])

  const openNew = () => { setEditing(null); setForm(empty); setError(''); setOpen(true) }
  const openEdit = (p: Plan) => { setEditing(p); setForm({ name: p.name, description: p.description || '', durationDays: String(p.durationDays), price: String(p.price), features: parseFeatures(p.features).join('\n'), active: p.active }); setError(''); setOpen(true) }

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true); setError('')
    const payload = { ...form, durationDays: Number(form.durationDays), price: Number(form.price), features: form.features.split('\n').map(s => s.trim()).filter(Boolean) }
    const res = await fetch(editing ? `/api/plans/${editing.id}` : '/api/plans', { method: editing ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    const data = await res.json(); setSaving(false)
    if (!res.ok) { setError(data.error || 'Error'); return }
    setOpen(false); setNotice(editing ? 'Plan actualizado' : 'Plan creado'); setTimeout(() => setNotice(''), 2500); load()
  }
  const remove = async (p: Plan) => {
    if (!confirm(`¿Eliminar el plan "${p.name}"?`)) return
    await fetch(`/api/plans/${p.id}`, { method: 'DELETE' }); setNotice('Plan eliminado'); setTimeout(() => setNotice(''), 2500); load()
  }

  return (
    <div>
      <PageHeader eyebrow="Membresías" title="Planes" description="Configura los planes de membresía, precios y beneficios." action={<Button onClick={openNew}><IconPlus size={16} /> Nuevo plan</Button>} />
      {notice && <div className="mb-5 px-4 py-3 rounded-lg bg-[#c6f135]/10 border border-[#c6f135]/25 text-[#c6f135] text-sm flex items-center gap-2"><IconCheck size={16} />{notice}</div>}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">{[...Array(3)].map((_, i) => <div key={i} className="h-72 bg-white/5 rounded-2xl border border-[#262c36]" />)}</div>
      ) : plans.length === 0 ? (
        <Card><CardBody><EmptyState title="No hay planes" description="Crea planes de membresía para asignarlos a tus miembros." action={<Button onClick={openNew}><IconPlus size={16} />Crear plan</Button>} /></CardBody></Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {plans.map((p, idx) => {
            const features = parseFeatures(p.features)
            const highlight = idx === 1
            return (
              <Card key={p.id} className={`relative overflow-hidden transition-all hover:-translate-y-0.5 ${highlight ? 'border-[#c6f135]/40 shadow-[0_0_0_1px_rgba(198,241,53,0.15),0_20px_60px_rgba(0,0,0,0.35)]' : 'hover:border-[#3a4352]'}`}>
                {highlight && <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#c6f135] via-[#d7fb5a] to-[#8fb320]" />}
                <CardBody className="p-6 flex flex-col h-full">
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-semibold text-[#f3f4f6] font-[family-name:var(--font-geist-mono)] tracking-tight">{p.name}</h3>
                        {highlight && <span className="text-[10px] uppercase tracking-[0.18em] px-2 py-0.5 rounded-full bg-[#c6f135] text-[#0b0d10] font-bold">Popular</span>}
                      </div>
                      <p className="text-sm text-[#9ca3af] mt-1">{p.description || 'Plan de membresía'}</p>
                    </div>
                    <Badge tone={p.active ? 'green' : 'muted'}>{p.active ? 'Activo' : 'Inactivo'}</Badge>
                  </div>

                  <div className="mb-6">
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-semibold text-[#f5f5f5] font-[family-name:var(--font-geist-mono)] tracking-tight">{formatCurrency(p.price)}</span>
                      <span className="text-sm text-[#8b949f]">/ {p.durationDays} días</span>
                    </div>
                  </div>

                  <div className="space-y-3 mb-6 flex-1">
                    {features.length === 0 ? <p className="text-sm text-[#6b7280]">Sin beneficios definidos.</p> : features.map((f, i) => (
                      <div key={i} className="flex items-start gap-3 text-sm text-[#d1d5db]">
                        <span className="mt-0.5 text-[#c6f135] flex-shrink-0"><IconCheck size={15} /></span>
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-[#262c36] flex items-center justify-between">
                    <span className="text-xs text-[#8b949f]"><span className="text-[#f3f4f6] font-[family-name:var(--font-geist-mono)] font-medium">{p._count.members}</span> miembros activos</span>
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(p)} className="p-2 rounded-lg text-[#8b949f] hover:text-white hover:bg-white/5" title="Editar"><IconEdit size={16} /></button>
                      <button onClick={() => remove(p)} className="p-2 rounded-lg text-[#8b949f] hover:text-red-400 hover:bg-red-400/10" title="Eliminar"><IconTrash size={16} /></button>
                    </div>
                  </div>
                </CardBody>
              </Card>
            )
          })}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Editar plan' : 'Nuevo plan'}>
        <form onSubmit={save} className="space-y-4">
          {error && <div className="px-3 py-2.5 rounded-lg bg-red-400/10 border border-red-400/25 text-red-300 text-sm">{error}</div>}
          <div><Label>Nombre del plan *</Label><Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required placeholder="Ej: Pro" /></div>
          <div><Label>Descripción</Label><Input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Breve descripción del plan" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Precio (EUR) *</Label><Input type="number" step="0.01" min="0" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required /></div>
            <div><Label>Duración (días) *</Label><Input type="number" min="1" value={form.durationDays} onChange={e => setForm({ ...form, durationDays: e.target.value })} required /></div>
          </div>
          <div>
            <Label>Beneficios (uno por línea)</Label>
            <textarea value={form.features} onChange={e => setForm({ ...form, features: e.target.value })} rows={5} placeholder={"Acceso a sala de pesas\nClases grupales\nAcceso 24/7"} className="w-full bg-[#0f1216] border border-[#2a313c] rounded-lg px-3.5 py-2.5 text-sm text-[#f3f4f6] placeholder:text-[#6b7280] focus:outline-none focus:border-[#c6f135]/60 focus:ring-1 focus:ring-[#c6f135]/30 transition-colors resize-y" />
          </div>
          <label className="flex items-center gap-2 text-sm text-[#d1d5db] cursor-pointer">
            <input type="checkbox" checked={form.active} onChange={e => setForm({ ...form, active: e.target.checked })} className="accent-[#c6f135]" />
            Plan activo
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Guardando...' : (editing ? 'Guardar cambios' : 'Crear plan')}</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

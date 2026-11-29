import { useCallback, useEffect, useState } from 'react'

import { AdminPageHeader } from '../../components/admin/AdminPageHeader'
import { AdminSearch } from '../../components/admin/AdminSearch'
import { AdminFilterChip } from '../../components/admin/AdminFilterChip'
import { AdminListItem } from '../../components/admin/AdminListItem'
import { ConfirmDialog } from '../../components/admin/ConfirmDialog'
import { AdminToast } from '../../components/admin/AdminToast'
import { EventForm } from '../../components/admin/events/EventForm'

import {
  createEvent,
  deleteEvent,
  getEvents,
  updateEvent,
} from '../../services/events'
import type {
  CampaignEvent,
  CampaignEventInput,
} from '../../types/campaignEvent'
import { formatDate } from '../../utils/formatDate'
import { isEventActive } from '../../utils/events'

type Editing = CampaignEvent | 'new' | null

export function AdminEvents() {
  const [events, setEvents] = useState<CampaignEvent[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [onlyActive, setOnlyActive] = useState(false)
  const [editing, setEditing] = useState<Editing>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [deleting, setDeleting] = useState<CampaignEvent | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    getEvents().then((data) => {
      setEvents(data)
      setIsLoading(false)
    })
  }, [])

  const hideToast = useCallback(() => setToast(null), [])

  async function handleSave(input: CampaignEventInput) {
    setIsSaving(true)

    if (editing === 'new') {
      const created = await createEvent(input)
      setEvents((prev) => [...prev, created])
      setToast('Evento adicionado')
    } else if (editing) {
      const updated = await updateEvent(editing.id, input)
      setEvents((prev) =>
        prev.map((event) => (event.id === updated.id ? updated : event)),
      )
      setToast('Alterações salvas')
    }

    setIsSaving(false)
    setEditing(null)
  }

  async function handleDelete() {
    if (!deleting) return

    await deleteEvent(deleting.id)
    setEvents((prev) => prev.filter((event) => event.id !== deleting.id))
    setDeleting(null)
    setToast('Evento excluído')
  }

  const activeCount = events.filter(isEventActive).length

  const searchText = search.trim().toLowerCase()
  const visibleEvents = events
    .filter((event) => {
      if (onlyActive && !isEventActive(event)) return false

      return event.name.pt.toLowerCase().includes(searchText)
    })
    .sort((a, b) => b.endDate.localeCompare(a.endDate))

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="Eventos"
        description="Rifas, pizzadas, bazares e outras ações. Os eventos ativos aparecem na página Como ajudar."
        onAdd={() => setEditing('new')}
      />

      <div className="flex flex-wrap items-center gap-3">
        <AdminSearch
          label="Buscar por nome"
          value={search}
          onChange={setSearch}
        />
        <AdminFilterChip
          label="Ativos"
          count={activeCount}
          isActive={onlyActive}
          onToggle={() => setOnlyActive((prev) => !prev)}
        />
      </div>

      {isLoading && <p className="text-body">Carregando...</p>}

      {!isLoading && events.length === 0 && (
        <p className="text-body">Nenhum evento cadastrado ainda.</p>
      )}

      {!isLoading && events.length > 0 && visibleEvents.length === 0 && (
        <p className="text-body">Nenhum evento encontrado.</p>
      )}

      {visibleEvents.length > 0 && (
        <ul className="flex flex-col gap-3">
          {visibleEvents.map((event) => {
            const isActive = isEventActive(event)

            return (
              <AdminListItem
                key={event.id}
                title={event.name.pt}
                details={`${isActive ? 'Fica no site até' : 'Terminou em'} ${formatDate(event.endDate)} · ${event.contactType === 'whatsapp' ? 'Pelo WhatsApp' : 'Por link'}`}
                status={{
                  label: isActive ? 'No site' : 'Encerrado',
                  isPositive: isActive,
                }}
                onEdit={() => setEditing(event)}
                onDelete={() => setDeleting(event)}
              />
            )
          })}
        </ul>
      )}

      {editing && (
        <EventForm
          event={editing === 'new' ? undefined : editing}
          isSaving={isSaving}
          onSave={handleSave}
          onClose={() => setEditing(null)}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Excluir evento?"
          message={`"${deleting.name.pt}" vai sair do site. Isso não pode ser desfeito.`}
          onConfirm={handleDelete}
          onClose={() => setDeleting(null)}
        />
      )}

      {toast && <AdminToast message={toast} onHide={hideToast} />}
    </div>
  )
}

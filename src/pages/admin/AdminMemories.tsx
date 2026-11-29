import { useCallback, useEffect, useState } from 'react'

import { AdminPageHeader } from '../../components/admin/AdminPageHeader'
import { AdminSearch } from '../../components/admin/AdminSearch'
import { AdminFilterChip } from '../../components/admin/AdminFilterChip'
import { AdminListItem } from '../../components/admin/AdminListItem'
import { ConfirmDialog } from '../../components/admin/ConfirmDialog'
import { AdminToast } from '../../components/admin/AdminToast'
import { MemoryForm } from '../../components/admin/memories/MemoryForm'

import {
  createMemory,
  deleteMemory,
  getMemories,
  updateMemory,
} from '../../services/memories'
import type {
  CampaignMemory,
  CampaignMemoryInput,
} from '../../types/campaignMemory'
import { sortMemories } from '../../utils/sortMemories'

type Editing = CampaignMemory | 'new' | null

export function AdminMemories() {
  const [memories, setMemories] = useState<CampaignMemory[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedYear, setSelectedYear] = useState<number | null>(null)
  const [editing, setEditing] = useState<Editing>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [deleting, setDeleting] = useState<CampaignMemory | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    getMemories().then((data) => {
      setMemories(data)
      setIsLoading(false)
    })
  }, [])

  const hideToast = useCallback(() => setToast(null), [])

  async function handleSave(input: CampaignMemoryInput) {
    setIsSaving(true)

    if (editing === 'new') {
      const created = await createMemory(input)
      setMemories((prev) => [...prev, created])
      setToast('Memória adicionada')
    } else if (editing) {
      const updated = await updateMemory(editing.id, input)
      setMemories((prev) =>
        prev.map((memory) => (memory.id === updated.id ? updated : memory)),
      )
      setToast('Alterações salvas')
    }

    setIsSaving(false)
    setEditing(null)
  }

  async function handleDelete() {
    if (!deleting) return

    await deleteMemory(deleting.id)
    setMemories((prev) => prev.filter((memory) => memory.id !== deleting.id))
    setDeleting(null)
    setToast('Memória excluída')
  }

  const years = [...new Set(memories.map((memory) => memory.year))].sort(
    (a, b) => b - a,
  )

  const activeYear =
    selectedYear !== null && years.includes(selectedYear) ? selectedYear : null

  const searchText = search.trim().toLowerCase()
  const visibleMemories = sortMemories(memories).filter((memory) => {
    if (activeYear !== null && memory.year !== activeYear) return false

    const text = `${memory.alt.pt} ${memory.description?.pt ?? ''}`
    return text.toLowerCase().includes(searchText)
  })

  function toggleYear(year: number) {
    setSelectedYear(activeYear === year ? null : year)
  }

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="Memórias"
        description="Fotos do carrossel Memórias da Campanha, na página A campanha."
        onAdd={() => setEditing('new')}
      />

      <div className="flex flex-wrap items-center gap-3">
        <AdminSearch
          label="Buscar pela descrição"
          value={search}
          onChange={setSearch}
        />
        {years.map((year) => (
          <AdminFilterChip
            key={year}
            label={String(year)}
            count={memories.filter((memory) => memory.year === year).length}
            isActive={activeYear === year}
            onToggle={() => toggleYear(year)}
          />
        ))}
      </div>

      {isLoading && <p className="text-body">Carregando...</p>}

      {!isLoading && memories.length === 0 && (
        <p className="text-body">Nenhuma memória cadastrada ainda.</p>
      )}

      {!isLoading && memories.length > 0 && visibleMemories.length === 0 && (
        <p className="text-body">Nenhuma memória encontrada.</p>
      )}

      {visibleMemories.length > 0 && (
        <ul className="flex flex-col gap-3">
          {visibleMemories.map((memory) => (
            <AdminListItem
              key={memory.id}
              title={String(memory.year)}
              details={memory.alt.pt}
              image={memory.image}
              onEdit={() => setEditing(memory)}
              onDelete={() => setDeleting(memory)}
            />
          ))}
        </ul>
      )}

      {editing && (
        <MemoryForm
          memory={editing === 'new' ? undefined : editing}
          isSaving={isSaving}
          onSave={handleSave}
          onClose={() => setEditing(null)}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Excluir memória?"
          message={`A foto "${deleting.alt.pt}" vai sair do site. Isso não pode ser desfeito.`}
          onConfirm={handleDelete}
          onClose={() => setDeleting(null)}
        />
      )}

      {toast && <AdminToast message={toast} onHide={hideToast} />}
    </div>
  )
}

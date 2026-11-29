import { useState } from 'react'

import { AdminDrawer } from '../AdminDrawer'
import { TextField } from '../form/TextField'
import { BilingualField } from '../form/BilingualField'
import { ImageField } from '../form/ImageField'

import { MAX_YEAR, MIN_YEAR } from '../../../constants/years'
import type {
  CampaignMemory,
  CampaignMemoryInput,
} from '../../../types/campaignMemory'
import type { TranslatedText } from '../../../types/translatedText'

type MemoryFormProps = {
  memory?: CampaignMemory
  isSaving: boolean
  onSave: (input: CampaignMemoryInput) => void
  onClose: () => void
}

type FormValues = {
  image: string
  year: string
  alt: TranslatedText
  description: TranslatedText
}

function toFormValues(memory?: CampaignMemory): FormValues {
  return {
    image: memory?.image ?? '',
    year: memory ? String(memory.year) : String(MAX_YEAR),
    alt: memory?.alt ?? { pt: '', en: '' },
    description: memory?.description ?? { pt: '', en: '' },
  }
}

function trimText(text: TranslatedText): TranslatedText {
  return { pt: text.pt.trim(), en: text.en.trim() }
}

export function MemoryForm({
  memory,
  isSaving,
  onSave,
  onClose,
}: MemoryFormProps) {
  const [values, setValues] = useState<FormValues>(toFormValues(memory))
  const [error, setError] = useState<string | null>(null)

  function updateField<Key extends keyof FormValues>(
    key: Key,
    value: FormValues[Key],
  ) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  function handleSubmit() {
    if (!values.image) {
      setError('Escolha uma foto antes de salvar.')
      return
    }

    const description = trimText(values.description)

    onSave({
      image: values.image,
      year: Number(values.year),
      alt: trimText(values.alt),
      description: description.pt ? description : undefined,
    })
  }

  return (
    <AdminDrawer
      title={memory ? 'Editar memória' : 'Adicionar memória'}
      isSaving={isSaving}
      error={error}
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      <ImageField
        label="Foto"
        value={values.image}
        onChange={(value) => {
          updateField('image', value)
          setError(null)
        }}
        help="A foto aparece no carrossel Memórias da Campanha, na página A campanha."
        required
      />
      <TextField
        label="Ano"
        type="number"
        value={values.year}
        onChange={(value) => updateField('year', value)}
        min={MIN_YEAR}
        max={MAX_YEAR}
        required
      />
      <BilingualField
        label="Descrição da foto"
        value={values.alt}
        onChange={(value) => updateField('alt', value)}
        required
        help='Conte o que aparece na foto. Ela é lida por quem usa leitor de tela. Ex.: "Equipe reunida na entrega das doações de 2025".'
      />
      <BilingualField
        label="Texto (opcional)"
        value={values.description}
        onChange={(value) => updateField('description', value)}
        multiline
        help="A frase que aparece embaixo do ano, no carrossel."
      />
    </AdminDrawer>
  )
}

import { useState } from 'react'

import { AdminDrawer } from '../AdminDrawer'
import { TextField } from '../form/TextField'
import { BilingualField } from '../form/BilingualField'
import { SelectField } from '../form/SelectField'

import type {
  CampaignEvent,
  CampaignEventInput,
  EventContactType,
} from '../../../types/campaignEvent'
import type { TranslatedText } from '../../../types/translatedText'
import { formatPhone, onlyPhoneDigits } from '../../../utils/formatPhone'

type EventFormProps = {
  event?: CampaignEvent
  isSaving: boolean
  onSave: (input: CampaignEventInput) => void
  onClose: () => void
}

const emptyEvent: CampaignEventInput = {
  name: { pt: '', en: '' },
  description: { pt: '', en: '' },
  contactType: 'link',
  url: '',
  whatsapp: '',
  endDate: '',
}

const contactOptions = [
  { value: 'link', label: 'Por um link (formulário, site etc.)' },
  { value: 'whatsapp', label: 'Pelo WhatsApp' },
]

function trimText(text: TranslatedText): TranslatedText {
  return { pt: text.pt.trim(), en: text.en.trim() }
}

export function EventForm({
  event,
  isSaving,
  onSave,
  onClose,
}: EventFormProps) {
  const [values, setValues] = useState<CampaignEventInput>(event ?? emptyEvent)
  const isWhatsapp = values.contactType === 'whatsapp'

  function updateField<Key extends keyof CampaignEventInput>(
    key: Key,
    value: CampaignEventInput[Key],
  ) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  function handleSubmit() {
    onSave({
      name: trimText(values.name),
      description: trimText(values.description),
      contactType: values.contactType,
      url: isWhatsapp ? '' : values.url.trim(),
      whatsapp: isWhatsapp ? values.whatsapp : '',
      endDate: values.endDate,
    })
  }

  return (
    <AdminDrawer
      title={event ? 'Editar evento' : 'Adicionar evento'}
      isSaving={isSaving}
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      <BilingualField
        label="Nome"
        value={values.name}
        onChange={(value) => updateField('name', value)}
        required
      />
      <BilingualField
        label="Frase curta"
        value={values.description}
        onChange={(value) => updateField('description', value)}
        required
        multiline
      />
      <SelectField
        label="Como participar"
        value={values.contactType}
        options={contactOptions}
        onChange={(value) =>
          updateField('contactType', value as EventContactType)
        }
      />
      {isWhatsapp ? (
        <TextField
          label="WhatsApp do evento"
          type="tel"
          pattern="\(\d{2}\) \d{4,5}-\d{4}"
          value={formatPhone(values.whatsapp)}
          onChange={(value) => updateField('whatsapp', onlyPhoneDigits(value))}
          required
          help="Com DDD. Ex.: (16) 99999-0000. O botão abre uma conversa com esse número e uma mensagem pronta com o nome do evento."
        />
      ) : (
        <TextField
          label="Link do evento"
          type="url"
          value={values.url}
          onChange={(value) => updateField('url', value)}
          required
          help="Começando com https://. É para onde o cartão leva, por exemplo o formulário de inscrição ou a página para fazer o pedido."
        />
      )}
      <TextField
        label="Fica no site até"
        type="date"
        value={values.endDate}
        onChange={(value) => updateField('endDate', value)}
        required
        help="Depois desse dia, o evento sai do site sozinho."
      />
    </AdminDrawer>
  )
}

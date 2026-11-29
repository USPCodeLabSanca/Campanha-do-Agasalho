import type { TranslatedText } from './translatedText'

export type EventContactType = 'link' | 'whatsapp'

export type CampaignEvent = {
  id: string
  name: TranslatedText
  description: TranslatedText
  contactType: EventContactType
  url: string
  whatsapp: string
  endDate: string
}

export type CampaignEventInput = Omit<CampaignEvent, 'id'>

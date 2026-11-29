import type { TranslatedText } from './translatedText'

export type CampaignMemory = {
  id: string
  image: string
  year: number
  alt: TranslatedText
  description?: TranslatedText
}

export type CampaignMemoryInput = Omit<CampaignMemory, 'id'>

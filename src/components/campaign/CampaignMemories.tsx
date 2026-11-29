import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Carousel, type CarouselCard } from '../Carousel'

import { getMemories } from '../../services/memories'
import type { CampaignMemory } from '../../types/campaignMemory'
import { getTranslatedText } from '../../utils/getTranslatedText'
import { sortMemories } from '../../utils/sortMemories'

export function CampaignMemories() {
  const { t, i18n } = useTranslation()
  const [memories, setMemories] = useState<CampaignMemory[]>([])
  const language = i18n.resolvedLanguage

  useEffect(() => {
    getMemories().then((data) => setMemories(sortMemories(data)))
  }, [])

  if (memories.length === 0) return null

  const cards: CarouselCard[] = memories.map((memory) => ({
    image: memory.image,
    alt: getTranslatedText(memory.alt, language),
    title: String(memory.year),
    description: memory.description
      ? getTranslatedText(memory.description, language)
      : undefined,
  }))

  return (
    <section
      className="section-spacing"
      aria-labelledby="campaign-memories-title"
    >
      <div className="page-container">
        <h2 id="campaign-memories-title" className="text-h2">
          {t('campaign.carousel.title')}
        </h2>
        <p className="mt-2 text-body-lg">
          {t('campaign.carousel.description')}
        </p>
        <Carousel label={t('campaign.carousel.title')} cards={cards} />
      </div>
    </section>
  )
}

import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { HelpOptionCard } from './HelpOptionCard'

import { useContacts } from '../../hooks/useContacts'
import { getEvents } from '../../services/events'
import type { CampaignEvent } from '../../types/campaignEvent'
import { getActiveEvents } from '../../utils/events'
import { formatDate } from '../../utils/formatDate'
import { getTranslatedText } from '../../utils/getTranslatedText'
import { getWhatsappUrl } from '../../utils/getWhatsappUrl'

export function HowToHelpOptions() {
  const { t, i18n } = useTranslation()
  const contacts = useContacts()
  const [events, setEvents] = useState<CampaignEvent[]>([])

  useEffect(() => {
    getEvents().then((data) => setEvents(getActiveEvents(data)))
  }, [])

  function getEventLink(event: CampaignEvent) {
    if (event.contactType === 'whatsapp') {
      const name = getTranslatedText(event.name, i18n.resolvedLanguage)
      const message = t('howToHelp.options.events.whatsappMessage', { name })
      return getWhatsappUrl(event.whatsapp, message)
    }

    return event.url
  }

  const options = [
    { key: 'donate', to: '/pontos-coleta' },
    { key: 'shop', to: '/lojinha' },
    { key: 'events', to: contacts?.instagram },
    {
      key: 'partner',
      to: contacts?.email ? `mailto:${contacts.email}` : undefined,
    },
    { key: 'volunteer', to: '/participe' },
  ] as const

  return (
    <section className="section-spacing" aria-labelledby="help-options-title">
      <div className="page-container">
        <h2 id="help-options-title" className="text-h2">
          {t('howToHelp.options.title')}
        </h2>
        <ul
          className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          role="list"
        >
          {options.map((option) =>
            option.key === 'events' && events.length > 0 ? (
              events.map((event) => (
                <HelpOptionCard
                  key={event.id}
                  title={getTranslatedText(event.name, i18n.resolvedLanguage)}
                  description={getTranslatedText(
                    event.description,
                    i18n.resolvedLanguage,
                  )}
                  date={t('howToHelp.options.events.until', {
                    date: formatDate(event.endDate, i18n.resolvedLanguage),
                  })}
                  linkLabel={
                    event.contactType === 'whatsapp'
                      ? t('howToHelp.options.events.joinWhatsapp')
                      : t('howToHelp.options.events.join')
                  }
                  to={getEventLink(event)}
                />
              ))
            ) : (
              <HelpOptionCard
                key={option.key}
                title={t(`howToHelp.options.${option.key}.title`)}
                description={t(`howToHelp.options.${option.key}.description`)}
                linkLabel={t(`howToHelp.options.${option.key}.link`)}
                to={option.to}
              />
            ),
          )}
        </ul>
      </div>
    </section>
  )
}

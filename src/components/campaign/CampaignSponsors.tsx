import { useTranslation } from 'react-i18next'

import campanhaLogo from '../../assets/images/logo.svg'

export interface sponsor {
  id: string
  name: string
  image: string
}

const BASE_SPONSOR: Omit<sponsor, 'id'> = {
  name: 'Campanha do Agasalho',
  image: campanhaLogo,
}

const MOCK_SPONSORS: sponsor[] = Array.from({ length: 10 }, (_, index) => ({
  ...BASE_SPONSOR,
  id: String(index + 1),
}))

export function CampaignSponsors() {
  const { t } = useTranslation()
  const sponsors = MOCK_SPONSORS

  if (sponsors.length === 0) return null

  return (
    <section
      className="scroll-mt-20 bg-blue-2 section-spacing"
      aria-labelledby="campaign-sponsors-title"
    >
      <div className="page-container flex flex-col items-center">
        <h2
          id="campaign-sponsors-title"
          className="text-h2 text-white underline decoration-orange-1 decoration-4 underline-offset-8 [text-decoration-skip-ink:none]"
        >
          {t('campaign.sponsors.title')}
        </h2>
        <ul className="mt-10 flex flex-row flex-wrap items-center justify-center gap-10 border-b border-blue-4 pb-8">
          {sponsors.map((sponsor) => (
            <li key={sponsor.id}>
              <img
                src={sponsor.image}
                alt={sponsor.name}
                className="h-10 w-auto object-contain md:h-20"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

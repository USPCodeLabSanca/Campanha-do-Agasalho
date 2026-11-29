import type { CampaignEvent, CampaignEventInput } from '../types/campaignEvent'

let mockEvents: CampaignEvent[] = [
  {
    id: '1',
    name: { pt: 'Pizzada solidária', en: 'Charity pizza night' },
    description: {
      pt: 'Peça a sua pizza e ajude a campanha. Entrega em São Carlos.',
      en: 'Order your pizza and help the drive. Delivery in São Carlos.',
    },
    contactType: 'link',
    url: 'https://forms.gle/exemplo',
    whatsapp: '',
    endDate: '2026-12-20',
  },
  {
    id: '2',
    name: { pt: 'Rifa de Natal', en: 'Christmas raffle' },
    description: {
      pt: 'Prêmios de parceiros locais. Toda a renda volta para a campanha.',
      en: 'Prizes from local partners. All proceeds go back to the drive.',
    },
    contactType: 'whatsapp',
    url: '',
    whatsapp: '16900000000',
    endDate: '2026-12-24',
  },
  {
    id: '3',
    name: { pt: 'Bazar de inverno', en: 'Winter bazaar' },
    description: {
      pt: 'Roupas em bom estado a preços simbólicos.',
      en: 'Clothes in good condition at symbolic prices.',
    },
    contactType: 'link',
    url: 'https://www.instagram.com/instagasalho',
    whatsapp: '',
    endDate: '2026-07-15',
  },
]

export async function getEvents(): Promise<CampaignEvent[]> {
  return mockEvents
}

export async function createEvent(
  input: CampaignEventInput,
): Promise<CampaignEvent> {
  const event = { id: crypto.randomUUID(), ...input }
  mockEvents = [...mockEvents, event]
  return event
}

export async function updateEvent(
  id: string,
  input: CampaignEventInput,
): Promise<CampaignEvent> {
  const event = { id, ...input }
  mockEvents = mockEvents.map((item) => (item.id === id ? event : item))
  return event
}

export async function deleteEvent(id: string): Promise<void> {
  mockEvents = mockEvents.filter((item) => item.id !== id)
}

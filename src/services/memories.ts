import type {
  CampaignMemory,
  CampaignMemoryInput,
} from '../types/campaignMemory'

import teamPhoto from '../assets/images/team.webp'
import floqIdea from '../assets/images/floq_idea.svg'

let mockMemories: CampaignMemory[] = [
  {
    id: '1',
    image: teamPhoto,
    year: 2026,
    alt: {
      pt: 'Equipe da Campanha do Agasalho reunida',
      en: 'Campanha do Agasalho team together',
    },
    description: {
      pt: 'A equipe toda reunida no fim da arrecadação.',
      en: 'The whole team together at the end of the drive.',
    },
  },
  {
    id: '2',
    image: floqIdea,
    year: 2026,
    alt: {
      pt: 'Floquinho, mascote da campanha',
      en: 'Floquinho, the campaign mascot',
    },
  },
  {
    id: '3',
    image: teamPhoto,
    year: 2025,
    alt: {
      pt: 'Equipe da Campanha do Agasalho reunida',
      en: 'Campanha do Agasalho team together',
    },
    description: {
      pt: 'Entrega das doações para as entidades parceiras.',
      en: 'Delivering the donations to our partner organizations.',
    },
  },
]

export async function getMemories(): Promise<CampaignMemory[]> {
  return mockMemories
}

export async function createMemory(
  input: CampaignMemoryInput,
): Promise<CampaignMemory> {
  const memory = { id: crypto.randomUUID(), ...input }
  mockMemories = [...mockMemories, memory]
  return memory
}

export async function updateMemory(
  id: string,
  input: CampaignMemoryInput,
): Promise<CampaignMemory> {
  const memory = { id, ...input }
  mockMemories = mockMemories.map((item) => (item.id === id ? memory : item))
  return memory
}

export async function deleteMemory(id: string): Promise<void> {
  mockMemories = mockMemories.filter((item) => item.id !== id)
}

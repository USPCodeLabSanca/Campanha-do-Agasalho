import type { CampaignMemory } from '../types/campaignMemory'

export function sortMemories(memories: CampaignMemory[]) {
  return [...memories].sort((a, b) => b.year - a.year)
}

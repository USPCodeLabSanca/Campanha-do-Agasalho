import type { CampaignEvent } from '../types/campaignEvent'

function getToday() {
  return new Date().toLocaleDateString('en-CA')
}

export function isEventActive(event: CampaignEvent) {
  return event.endDate >= getToday()
}

export function getActiveEvents(events: CampaignEvent[]) {
  return events
    .filter(isEventActive)
    .sort((a, b) => a.endDate.localeCompare(b.endDate))
}

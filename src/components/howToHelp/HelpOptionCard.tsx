import { CalendarBlankIcon } from '@phosphor-icons/react'

import { TextLink } from '../TextLink'

type HelpOptionCardProps = {
  title: string
  description: string
  linkLabel: string
  to?: string
  date?: string
}

export function HelpOptionCard({
  title,
  description,
  linkLabel,
  to,
  date,
}: HelpOptionCardProps) {
  return (
    <li className="flex flex-col card border-green-1/40 p-6">
      <h3 className="text-h4">{title}</h3>
      {date && (
        <p className="mt-2 inline-flex items-center gap-1.5 self-start rounded-full bg-green-3 px-3 py-1 text-small font-bold">
          <CalendarBlankIcon
            size={16}
            aria-hidden="true"
            className="shrink-0"
          />
          {date}
        </p>
      )}
      <p className="mt-2 text-body">{description}</p>
      {to && (
        <div className="mt-auto pt-6">
          <TextLink to={to}>{linkLabel}</TextLink>
        </div>
      )}
    </li>
  )
}

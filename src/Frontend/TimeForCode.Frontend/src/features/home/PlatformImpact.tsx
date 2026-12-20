import { use } from 'react'
import { PanelList } from '@/components/PanelList'
import { Section } from '@/components/Section'
import { messages } from '@/messages/en'
import { formatCount } from '@/utils/numbers'
import type { PlatformTotals } from './platformTotals'
import { Stat } from './Stat'

interface PlatformImpactProps {
  readonly totals: Promise<PlatformTotals | undefined>
}

/** The totals of the platform; nothing at all when there are none to show. */
export const PlatformImpact = ({ totals }: PlatformImpactProps) => {
  const loaded = use(totals)
  if (!loaded) return null
  const { title, hours, organizations } = messages.home.impact

  return (
    <Section title={title}>
      <PanelList label={title}>
        <Stat value={formatCount(loaded.hoursLogged)} label={hours(loaded.hoursLogged)} />
        <Stat value={formatCount(loaded.organizations)} label={organizations(loaded.organizations)} />
      </PanelList>
    </Section>
  )
}

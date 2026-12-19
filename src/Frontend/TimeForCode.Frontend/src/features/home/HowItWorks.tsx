import { PanelList } from '@/components/PanelList'
import { Section } from '@/components/Section'
import { messages } from '@/messages/en'
import { Step } from './Step'

/** The steps from finding a project to seeing the result. */
export function HowItWorks() {
  const { title, steps } = messages.home.howItWorks

  return (
    <Section title={title}>
      <PanelList label={title} ordered>
        {steps.map((step) => (
          <Step key={step.name} {...step} />
        ))}
      </PanelList>
    </Section>
  )
}

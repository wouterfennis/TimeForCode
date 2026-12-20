import { MenuLink } from '@/components/MenuLink'
import { messages } from '@/messages/en'

/** The main pages; shown in the header on wide screens and in the menu on phones. New main pages are added here. */
export const PrimaryLinks = () => {
  return <MenuLink to="/projects">{messages.projects.title}</MenuLink>
}

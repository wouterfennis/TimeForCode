import { Avatar } from '@/components/Avatar'
import { Button } from '@/components/Button'
import { Dropdown } from '@/components/Dropdown'
import { ChevronDownIcon } from '@/components/icons/ChevronDownIcon'
import { useDisclosure } from '@/hooks/useDisclosure'
import { messages } from '@/messages/en'
import type { SessionInfo } from './session'
import styles from './AccountMenu.module.css'

/** The id that ties the account button to its menu. */
const menuId = 'account-menu'

interface AccountMenuProps {
  readonly session: SessionInfo
  readonly signOutFailed: boolean
  readonly onSignOut: () => void
}

/** The signed-in user in the header: a button with their initial that opens a menu with their name and the sign-out. */
export const AccountMenu = ({
  session,
  signOutFailed,
  onSignOut,
}: AccountMenuProps) => {
  const { open, toggle, buttonRef, rootRef } = useDisclosure()
  const name = session.login ?? session.userId

  return (
    <div ref={rootRef}>
      <Button variant="quiet" ref={buttonRef} aria-expanded={open} aria-controls={menuId} onClick={toggle}>
        <Avatar name={name} />
        <span className="visually-hidden">{messages.session.account}</span>
        <ChevronDownIcon />
      </Button>
      <Dropdown id={menuId} open={open} className={styles.menu}>
        <p className={styles.name}>{messages.session.signedInAs(name)}</p>
        {session.isNewUser && <output>{messages.session.welcome}</output>}
        <Button variant="quiet" onClick={onSignOut}>
          {messages.session.signOut}
        </Button>
        {signOutFailed && <p role="alert">{messages.session.signOutFailed}</p>}
      </Dropdown>
    </div>
  )
}

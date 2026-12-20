import { displayName } from '@/features/auth/session'
import { useSession } from '@/features/auth/sessionContext'
import { messages } from '@/messages/en'
import styles from './Greeting.module.css'

/** Greets the signed-in user. Its line is always there, so nothing moves when the session arrives. */
export const Greeting = () => {
  const { state } = useSession()

  return <div className={styles.greeting}>{state.status === 'signed-in' && <p>{messages.home.greeting(displayName(state.session))}</p>}</div>
}

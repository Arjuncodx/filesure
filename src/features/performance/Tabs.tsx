import { NavLink } from 'react-router'
import kit from '../../shared/ui/kit.module.css'
import styles from './Tabs.module.css'

/** The two views of Financial Performance. */
export function Tabs() {
  return (
    <nav className={styles.tabs} aria-label="Financial performance">
      <div className={kit.switch}>
        <NavLink to="/performance" end>
          Year by year
        </NavLink>
        <NavLink to="/performance/compare">Compare two years</NavLink>
      </div>
    </nav>
  )
}

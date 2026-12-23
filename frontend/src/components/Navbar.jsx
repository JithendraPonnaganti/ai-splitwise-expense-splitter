import { NavLink, Link } from 'react-router-dom'
import { FiMoon, FiSun, FiLogOut } from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

const link = ({ isActive }) =>
  `rounded-lg px-3 py-1.5 text-sm font-medium ${isActive ? 'bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-100' : 'text-gray-600 dark:text-gray-300'}`

export default function Navbar() {
  const { user, logout } = useAuth()
  const { dark, toggle } = useTheme()
  return (
    <nav className="sticky top-0 z-10 border-b border-gray-200 bg-white/90 backdrop-blur dark:border-slate-700 dark:bg-slate-900/90">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-3">
        <Link to="/dashboard" className="font-extrabold text-primary-600">SplitWise</Link>
        <div className="flex gap-1">
          <NavLink to="/dashboard" className={link}>Dashboard</NavLink>
          <NavLink to="/groups" className={link}>Groups</NavLink>
          <NavLink to="/history" className={link}>History</NavLink>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={toggle} aria-label="Toggle dark mode" className="p-2">{dark ? <FiSun /> : <FiMoon />}</button>
          <span className="hidden text-sm sm:inline">{user?.name}</span>
          <button onClick={logout} aria-label="Log out" className="p-2 text-red-500"><FiLogOut /></button>
        </div>
      </div>
    </nav>
  )
}

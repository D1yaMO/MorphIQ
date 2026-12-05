import { LayoutDashboard, CreditCard, BarChart3, Activity } from 'lucide-react'
import { registry } from '../engines/componentRegistry.js'

const items = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Transactions', icon: CreditCard },
  { label: 'Sales', icon: BarChart3 },
  { label: 'Monitoring', icon: Activity },
]

export default function Sidebar({ active, onSelect, plan }) {
  return (
    <aside className="sidebar">
         <div className="logo"><img src="/logo.png" alt="MorphIQ" width="150" /></div>
      <nav>
        {items.map(({ label, icon: Icon }) => (
          <button key={label} className={label === active ? 'nav-item active' : 'nav-item'} onClick={() => onSelect(label)}>
            <Icon size={18} /> {label}
          </button>
        ))}
      </nav>
      {plan && (
        <nav aria-label="In this workspace">
          <p className="nav-title">In this workspace</p>
          {plan.components.map((id) => (
            <button key={id} className="nav-item" onClick={() => document.getElementById(`widget-${id}`)?.scrollIntoView({ behavior: document.documentElement.classList.contains('calm') ? 'auto' : 'smooth' })}>
              {registry[id].title}
            </button>
          ))}
        </nav>
      )}
    </aside>
  )
}
import { BarChart3, Calculator, History, Target } from 'lucide-react';

const tabs = [
  ['calculator', 'Calculator', Calculator],
  ['history', 'History', History],
  ['analytics', 'Analytics', BarChart3],
  ['planner', 'Goal Planner', Target],
];

export default function NavigationTabs({ active, onChange }) {
  return (
    <nav className="tabs no-print" aria-label="Application sections" role="tablist">
      {tabs.map(([id, label, Icon]) => (
        <button
          key={id}
          className={`tab ${active === id ? 'active' : ''}`}
          onClick={() => onChange(id)}
          role="tab"
          aria-selected={active === id}
          id={`${id}-tab`}
          aria-controls={`${id}-panel`}
        >
          <Icon size={17} /> {label}
        </button>
      ))}
    </nav>
  );
}

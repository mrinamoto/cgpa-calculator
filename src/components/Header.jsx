import { Moon, Settings, Sun } from 'lucide-react';

export default function Header({ theme, onToggleTheme, onOpenSettings }) {
  return (
    <header className="app-header no-print">
      <div className="brand-block">
        <div className="eyebrow">Academic Performance Workspace</div>
        <h1>CGPA Calculator</h1>
        <p className="creator">Created by <strong>Ann Noor Muhammad Mrinmoy</strong></p>
        <p className="subtitle">Track your GPA, understand your academic progress, and plan your next semester.</p>
      </div>
      <div className="header-actions">
        <button className="icon-button" onClick={onToggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
          {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
        </button>
        <button className="button secondary" onClick={onOpenSettings}><Settings size={18} /> Settings</button>
      </div>
    </header>
  );
}

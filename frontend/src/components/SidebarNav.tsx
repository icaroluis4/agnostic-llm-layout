import type { AppMode } from '../services/api';
import './SidebarNav.css';

export type ViewType = 'home' | 'settings';

interface SidebarNavProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  mode?: AppMode;
  homeLabel?: string;
  homeIcon?: string;
}

export function SidebarNav({ currentView, onViewChange, mode = 'dev', homeLabel = 'Home', homeIcon = '🏠' }: SidebarNavProps) {
  const isProdMode = mode === 'prod';

  return (
    <nav className="sidebar-nav">
      <button
        className={`sidebar-nav__item ${currentView === 'home' ? 'sidebar-nav__item--active' : ''}`}
        onClick={() => onViewChange('home')}
      >
        <span className="sidebar-nav__icon">{homeIcon}</span>
        {homeLabel}
      </button>
      {!isProdMode && (
        <button
          className={`sidebar-nav__item ${currentView === 'settings' ? 'sidebar-nav__item--active' : ''}`}
          onClick={() => onViewChange('settings')}
        >
          <span className="sidebar-nav__icon">⚙️</span>
          Settings
        </button>
      )}
    </nav>
  );
}

import { useState } from 'react';
import type { LayoutSettings } from '../settings/types';
import './Sidebar.css';

interface SidebarProps {
  layout: LayoutSettings;
  children?: React.ReactNode;
}

export function Sidebar({ layout, children }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(true);

  if (!layout.sidebarEnabled) {
    return null;
  }

  // Sidebar fixa
  if (layout.sidebarFixed) {
    return (
      <aside className="sidebar sidebar--fixed">
        {children}
      </aside>
    );
  }

  // Sidebar deslizante
  return (
    <>
      <button 
        className="sidebar-toggle"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? 'Fechar menu' : 'Abrir menu'}
      >
        {isOpen ? '✕' : '☰'}
      </button>
      
      <div 
        className={`sidebar-overlay ${!isOpen ? 'sidebar-overlay--hidden' : ''}`}
        onClick={() => setIsOpen(false)}
      />
      
      <aside className={`sidebar sidebar--sliding ${!isOpen ? 'sidebar--hidden' : ''}`}>
        {children}
      </aside>
    </>
  );
}

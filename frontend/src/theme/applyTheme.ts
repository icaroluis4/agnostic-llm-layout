import type { Settings } from '../settings/types';

// Aplica as configurações de tema e layout como CSS Variables
export function applyTheme(settings: Settings): void {
  const root = document.documentElement;
  
  // Tema
  root.style.setProperty('--color-primary', settings.theme.primaryColor);
  root.style.setProperty('--color-background', settings.theme.backgroundColor);
  root.style.setProperty('--color-text', settings.theme.textColor);
  root.style.setProperty('--color-header-bg', settings.theme.headerBackgroundColor);
  root.style.setProperty('--color-sidebar-bg', settings.theme.sidebarBackgroundColor);
  
  // Layout
  root.style.setProperty('--sidebar-width', `${settings.layout.sidebarWidth}px`);
  root.style.setProperty('--main-max-width', `${settings.layout.mainMaxWidth}px`);

  // Footer
  root.style.setProperty('--color-footer-bg', settings.footer.backgroundColor);
  root.style.setProperty('--color-footer-text', settings.footer.textColor);
}

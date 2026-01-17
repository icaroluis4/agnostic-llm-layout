import type { Settings } from '../settings/types';
import { Header } from './Header';
import { Footer } from './Footer';
import { Sidebar } from './Sidebar';
import { MainContent } from './MainContent';
import './Layout.css';

interface LayoutProps {
  settings: Settings;
  sidebarContent?: React.ReactNode;
  children?: React.ReactNode;
}

export function Layout({ settings, sidebarContent, children }: LayoutProps) {
  const bodyClass = !settings.layout.sidebarFixed && settings.layout.sidebarEnabled
    ? 'app-body app-body--with-sliding-sidebar'
    : 'app-body';

  return (
    <div className="app-layout">
      <Header branding={settings.branding} />
      
      <div className={bodyClass}>
        <Sidebar layout={settings.layout}>
          {sidebarContent}
        </Sidebar>
        
        <MainContent>
          {children}
        </MainContent>
      </div>

      <Footer footer={settings.footer} />
    </div>
  );
}

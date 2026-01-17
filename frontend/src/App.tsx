import { useState, useEffect, useCallback } from 'react';
import { Layout, MockChat } from './layout';
import { SidebarNav, SettingsPage } from './components';
import type { ViewType } from './components';
import { defaultSettings } from './settings/types';
import type { Settings } from './settings/types';
import type { AppMode } from './services/api';
import { fetchSettings } from './services/api';
import { applyTheme } from './theme/applyTheme';
import './theme/global.css';

function App() {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [currentView, setCurrentView] = useState<ViewType>('home');
  const [mode, setMode] = useState<AppMode>('dev');
  const [isInitialized, setIsInitialized] = useState(false);

  // Carrega settings da API ao iniciar
  const loadSettings = useCallback(async () => {
    try {
      const response = await fetchSettings();
      // Mescla com defaults para garantir que todas as propriedades existam
      const loadedSettings: Settings = {
        layout: { ...defaultSettings.layout, ...response.settings.layout as object },
        branding: { ...defaultSettings.branding, ...response.settings.branding as object },
        theme: { ...defaultSettings.theme, ...response.settings.theme as object },
        chat: { ...defaultSettings.chat, ...response.settings.chat as object },
        footer: { ...defaultSettings.footer, ...response.settings.footer as object },
      };
      setSettings(loadedSettings);
      setMode(response.mode);
    } catch (error) {
      console.warn('Não foi possível carregar settings da API, usando defaults:', error);
    } finally {
      setIsInitialized(true);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  // Aplica o tema sempre que settings mudar
  useEffect(() => {
    applyTheme(settings);
  }, [settings]);

  // Redireciona para home quando entra em modo prod e está em settings
  useEffect(() => {
    if (mode === 'prod' && currentView === 'settings') {
      setCurrentView('home');
    }
  }, [mode, currentView]);

  // Renderiza o conteúdo principal baseado na view atual
  const renderMainContent = () => {
    switch (currentView) {
      case 'settings':
        return (
          <SettingsPage 
            settings={settings} 
            onChange={setSettings}
            mode={mode}
            onModeChange={setMode}
            onSettingsSaved={loadSettings}
          />
        );
      case 'home':
      default:
        return <MockChat chat={settings.chat} />;
    }
  };

  // Mostra loading enquanto carrega settings iniciais
  if (!isInitialized) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        height: '100vh',
        backgroundColor: '#f8fafc'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '4px solid #e2e8f0',
            borderTopColor: '#6366f1',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 16px'
          }}></div>
          <p style={{ color: '#64748b' }}>Carregando configurações...</p>
        </div>
      </div>
    );
  }

  return (
    <Layout 
      settings={settings}
      sidebarContent={
        <SidebarNav 
          currentView={currentView} 
          onViewChange={setCurrentView}
          mode={mode}
          homeLabel={settings.branding.homeLabel}
          homeIcon={settings.branding.homeIcon}
        />
      }
    >
      {renderMainContent()}
    </Layout>
  );
}

export default App;

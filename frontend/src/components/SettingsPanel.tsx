import { useRef, useState } from 'react';
import type { Settings, ChatSettings, FooterSettings, BrandingSettings } from '../settings/types';
import { ChatSettingsPanel } from './ChatSettingsPanel';
import { ColorInput } from './ColorInput';
import './SettingsPanel.css';

// Limite de tamanho do logo em bytes (300KB)
const MAX_LOGO_SIZE = 300 * 1024;

interface SettingsPanelProps {
  settings: Settings;
  onChange: (settings: Settings) => void;
}

export function SettingsPanel({ settings, onChange }: SettingsPanelProps) {
  const logoInputRef = useRef<HTMLInputElement>(null);
  const [logoLoading, setLogoLoading] = useState(false);
  const [logoInfo, setLogoInfo] = useState<string | null>(null);

  // Helpers para atualizar settings de forma imutável
  const updateLayout = (key: keyof Settings['layout'], value: boolean | number) => {
    onChange({
      ...settings,
      layout: { ...settings.layout, [key]: value },
    });
  };

  const updateBranding = <K extends keyof BrandingSettings>(key: K, value: BrandingSettings[K]) => {
    onChange({
      ...settings,
      branding: { ...settings.branding, [key]: value },
    });
  };

  const updateTheme = (key: keyof Settings['theme'], value: string) => {
    onChange({
      ...settings,
      theme: { ...settings.theme, [key]: value },
    });
  };

  const updateChat = (chat: ChatSettings) => {
    onChange({ ...settings, chat });
  };

  const updateFooter = <K extends keyof FooterSettings>(key: K, value: FooterSettings[K]) => {
    onChange({
      ...settings,
      footer: { ...settings.footer, [key]: value },
    });
  };

  // Handler para upload de logo
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Verifica tamanho
    if (file.size > MAX_LOGO_SIZE) {
      alert(`Imagem muito grande. Máximo: ${MAX_LOGO_SIZE / 1024}KB. Sua imagem: ${(file.size / 1024).toFixed(1)}KB`);
      return;
    }

    // Verifica tipo
    if (!file.type.startsWith('image/')) {
      alert('Arquivo deve ser uma imagem');
      return;
    }

    setLogoLoading(true);
    setLogoInfo(null);

    // Converte para base64
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      // Atualiza ambos de uma vez para evitar problemas de sincronização
      onChange({
        ...settings,
        branding: { 
          ...settings.branding, 
          logoData: base64,
          logoUrl: '' // Limpa URL quando usa upload
        },
      });
      setLogoLoading(false);
      setLogoInfo(`✅ ${file.name} (${(file.size / 1024).toFixed(1)}KB) - Clique em "Salvar" para persistir`);
    };
    reader.onerror = () => {
      setLogoLoading(false);
      setLogoInfo('❌ Erro ao carregar imagem');
    };
    reader.readAsDataURL(file);

    // Limpa input para permitir reupload do mesmo arquivo
    e.target.value = '';
  };

  // Remove logo
  const handleRemoveLogo = () => {
    onChange({
      ...settings,
      branding: { 
        ...settings.branding, 
        logoData: '',
        logoUrl: ''
      },
    });
    setLogoInfo(null);
  };

  return (
    <div className="settings-panel">
      {/* Seção Layout */}
      <section className="settings-section">
        <h3 className="settings-section__title">Layout</h3>

        <div className="settings-field settings-field--checkbox">
          <input
            type="checkbox"
            id="sidebarEnabled"
            className="settings-field__checkbox"
            checked={settings.layout.sidebarEnabled}
            onChange={(e) => updateLayout('sidebarEnabled', e.target.checked)}
          />
          <label htmlFor="sidebarEnabled" className="settings-field__label">
            Sidebar ativada
          </label>
        </div>

        <div className="settings-field settings-field--checkbox">
          <input
            type="checkbox"
            id="sidebarFixed"
            className="settings-field__checkbox"
            checked={settings.layout.sidebarFixed}
            onChange={(e) => updateLayout('sidebarFixed', e.target.checked)}
            disabled={!settings.layout.sidebarEnabled}
          />
          <label htmlFor="sidebarFixed" className="settings-field__label">
            Sidebar fixa (desmarcado = deslizante)
          </label>
        </div>

        <div className="settings-field">
          <label htmlFor="sidebarWidth" className="settings-field__label">
            Largura da sidebar: {settings.layout.sidebarWidth}px
          </label>
          <input
            type="range"
            id="sidebarWidth"
            className="settings-field__range"
            min="200"
            max="400"
            step="20"
            value={settings.layout.sidebarWidth}
            onChange={(e) => updateLayout('sidebarWidth', Number(e.target.value))}
            disabled={!settings.layout.sidebarEnabled}
          />
        </div>

        <div className="settings-field">
          <label htmlFor="mainMaxWidth" className="settings-field__label">
            Largura máx. conteúdo: {settings.layout.mainMaxWidth}px
          </label>
          <input
            type="range"
            id="mainMaxWidth"
            className="settings-field__range"
            min="600"
            max="1200"
            step="50"
            value={settings.layout.mainMaxWidth}
            onChange={(e) => updateLayout('mainMaxWidth', Number(e.target.value))}
          />
        </div>
      </section>

      {/* Seção Branding */}
      <section className="settings-section">
        <h3 className="settings-section__title">Branding</h3>

        <div className="settings-field">
          <label htmlFor="title" className="settings-field__label">
            Título
          </label>
          <input
            type="text"
            id="title"
            className="settings-field__input"
            value={settings.branding.title}
            onChange={(e) => updateBranding('title', e.target.value)}
            placeholder="Nome da demo"
          />
        </div>

        <div className="settings-field">
          <label htmlFor="homeLabel" className="settings-field__label">
            Label do Menu Home
          </label>
          <input
            type="text"
            id="homeLabel"
            className="settings-field__input"
            value={settings.branding.homeLabel}
            onChange={(e) => updateBranding('homeLabel', e.target.value)}
            placeholder="Home"
          />
        </div>

        <div className="settings-field">
          <label htmlFor="homeIcon" className="settings-field__label">
            Ícone do Menu Home
          </label>
          <input
            type="text"
            id="homeIcon"
            className="settings-field__input settings-field__input--icon"
            value={settings.branding.homeIcon}
            onChange={(e) => updateBranding('homeIcon', e.target.value)}
            placeholder="🏠"
            maxLength={2}
          />
          <span className="settings-field__hint">Use um emoji (ex: 🏠 💬 📱 🎯)</span>
        </div>

        <div className="settings-field">
          <label htmlFor="headerAlign" className="settings-field__label">
            Alinhamento do Header
          </label>
          <select
            id="headerAlign"
            className="settings-field__select"
            value={settings.branding.headerAlign}
            onChange={(e) => updateBranding('headerAlign', e.target.value as 'left' | 'center' | 'right')}
          >
            <option value="left">Esquerda</option>
            <option value="center">Centro</option>
            <option value="right">Direita</option>
          </select>
        </div>

        <div className="settings-field">
          <span className="settings-field__label">Logo</span>
          <div className="settings-field__logo-controls">
            {/* Preview do logo */}
            {(settings.branding.logoData || settings.branding.logoUrl) && (
              <div className="settings-field__logo-preview">
                <img 
                  src={settings.branding.logoData || settings.branding.logoUrl} 
                  alt="Preview" 
                  style={{ transform: `scale(${settings.branding.logoScale || 1})` }}
                />
              </div>
            )}
            
            {/* Loading indicator */}
            {logoLoading && (
              <div className="settings-field__logo-loading">
                <span className="settings-field__spinner"></span>
                Carregando imagem...
              </div>
            )}
            
            {/* Info do arquivo */}
            {logoInfo && (
              <div className="settings-field__logo-info">
                {logoInfo}
              </div>
            )}
            
            <div className="settings-field__logo-buttons">
              <button
                type="button"
                className="settings-field__btn"
                onClick={() => logoInputRef.current?.click()}
                disabled={logoLoading}
              >
                {logoLoading ? '⏳ Carregando...' : '📁 Upload (max 300KB)'}
              </button>
              {(settings.branding.logoData || settings.branding.logoUrl) && (
                <button
                  type="button"
                  className="settings-field__btn settings-field__btn--danger"
                  onClick={handleRemoveLogo}
                  disabled={logoLoading}
                >
                  🗑️ Remover
                </button>
              )}
            </div>
            <input
              ref={logoInputRef}
              type="file"
              accept="image/*"
              className="settings-field__file-input"
              onChange={handleLogoUpload}
            />
          </div>
        </div>

        <div className="settings-field">
          <label htmlFor="logoUrl" className="settings-field__label">
            Ou URL do Logo
          </label>
          <input
            type="text"
            id="logoUrl"
            className="settings-field__input"
            value={settings.branding.logoUrl}
            onChange={(e) => {
              const newUrl = e.target.value;
              // Atualiza de uma vez: URL nova e limpa logoData se tiver URL
              onChange({
                ...settings,
                branding: { 
                  ...settings.branding, 
                  logoUrl: newUrl,
                  logoData: newUrl ? '' : settings.branding.logoData
                },
              });
            }}
            placeholder="https://exemplo.com/logo.png"
          />
        </div>

        <div className="settings-field">
          <label htmlFor="logoScale" className="settings-field__label">
            Escala do Logo: {(settings.branding.logoScale || 1).toFixed(1)}x
          </label>
          <input
            type="range"
            id="logoScale"
            className="settings-field__range"
            min="0.5"
            max="2"
            step="0.1"
            value={settings.branding.logoScale || 1}
            onChange={(e) => updateBranding('logoScale', Number(e.target.value))}
            disabled={!settings.branding.logoData && !settings.branding.logoUrl}
          />
          <div className="settings-field__scale-labels">
            <span>0.5x</span>
            <span>1.0x</span>
            <span>2.0x</span>
          </div>
        </div>

        {/* Info do tamanho do base64 salvo */}
        {settings.branding.logoData && (
          <div className="settings-field__logo-size-info">
            📊 Tamanho em memória: {(settings.branding.logoData.length / 1024).toFixed(1)}KB
          </div>
        )}
      </section>

      {/* Seção Tema */}
      <section className="settings-section">
        <h3 className="settings-section__title">Tema</h3>

        <div className="settings-field">
          <label htmlFor="primaryColor" className="settings-field__label">
            Cor primária
          </label>
          <ColorInput
            id="primaryColor"
            value={settings.theme.primaryColor}
            onChange={(value) => updateTheme('primaryColor', value)}
          />
        </div>

        <div className="settings-field">
          <label htmlFor="backgroundColor" className="settings-field__label">
            Cor de fundo
          </label>
          <ColorInput
            id="backgroundColor"
            value={settings.theme.backgroundColor}
            onChange={(value) => updateTheme('backgroundColor', value)}
          />
        </div>

        <div className="settings-field">
          <label htmlFor="textColor" className="settings-field__label">
            Cor do texto
          </label>
          <ColorInput
            id="textColor"
            value={settings.theme.textColor}
            onChange={(value) => updateTheme('textColor', value)}
          />
        </div>

        <div className="settings-field">
          <label htmlFor="headerBackgroundColor" className="settings-field__label">
            Cor de fundo do Header
          </label>
          <ColorInput
            id="headerBackgroundColor"
            value={settings.theme.headerBackgroundColor}
            onChange={(value) => updateTheme('headerBackgroundColor', value)}
          />
        </div>

        <div className="settings-field">
          <label htmlFor="sidebarBackgroundColor" className="settings-field__label">
            Cor de fundo da Sidebar
          </label>
          <ColorInput
            id="sidebarBackgroundColor"
            value={settings.theme.sidebarBackgroundColor}
            onChange={(value) => updateTheme('sidebarBackgroundColor', value)}
          />
        </div>
      </section>

      {/* Seção Chat */}
      <section className="settings-section">
        <h3 className="settings-section__title">Chat / Conteúdo</h3>
        <ChatSettingsPanel chat={settings.chat} onChange={updateChat} />
      </section>

      {/* Seção Footer */}
      <section className="settings-section">
        <h3 className="settings-section__title">Footer</h3>

        <div className="settings-field settings-field--checkbox">
          <input
            type="checkbox"
            id="footerEnabled"
            className="settings-field__checkbox"
            checked={settings.footer.enabled}
            onChange={(e) => updateFooter('enabled', e.target.checked)}
          />
          <label htmlFor="footerEnabled" className="settings-field__label">
            Footer ativado
          </label>
        </div>

        <div className="settings-field">
          <label htmlFor="footerText" className="settings-field__label">
            Texto do Footer
          </label>
          <input
            type="text"
            id="footerText"
            className="settings-field__input"
            value={settings.footer.text}
            onChange={(e) => updateFooter('text', e.target.value)}
            placeholder="© 2025 Sua Empresa"
            disabled={!settings.footer.enabled}
          />
        </div>

        <div className="settings-field">
          <label htmlFor="footerTextAlign" className="settings-field__label">
            Alinhamento do texto
          </label>
          <select
            id="footerTextAlign"
            className="settings-field__select"
            value={settings.footer.textAlign}
            onChange={(e) => updateFooter('textAlign', e.target.value as 'left' | 'center' | 'right')}
            disabled={!settings.footer.enabled}
          >
            <option value="left">Esquerda</option>
            <option value="center">Centro</option>
            <option value="right">Direita</option>
          </select>
        </div>

        <div className="settings-field">
          <label htmlFor="footerBackgroundColor" className="settings-field__label">
            Cor de fundo
          </label>
          <ColorInput
            id="footerBackgroundColor"
            value={settings.footer.backgroundColor}
            onChange={(value) => updateFooter('backgroundColor', value)}
            disabled={!settings.footer.enabled}
          />
        </div>

        <div className="settings-field">
          <label htmlFor="footerTextColor" className="settings-field__label">
            Cor do texto
          </label>
          <ColorInput
            id="footerTextColor"
            value={settings.footer.textColor}
            onChange={(value) => updateFooter('textColor', value)}
            disabled={!settings.footer.enabled}
          />
        </div>
      </section>
    </div>
  );
}

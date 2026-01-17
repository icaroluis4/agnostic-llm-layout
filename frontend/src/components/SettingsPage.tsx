import { useState, useRef, useEffect } from 'react';
import type { Settings } from '../settings/types';
import type { AppMode } from '../services/api';
import { saveSettings, changeMode, exportCSV, importCSV } from '../services/api';
import { SettingsPanel } from './SettingsPanel';
import './SettingsPage.css';

interface SettingsPageProps {
  settings: Settings;
  onChange: (settings: Settings) => void;
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
  onSettingsSaved?: () => void;
}

type FeedbackType = 'success' | 'error' | 'loading' | null;

export function SettingsPage({ settings, onChange, mode, onModeChange, onSettingsSaved }: SettingsPageProps) {
  const [feedback, setFeedback] = useState<{ type: FeedbackType; message: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-hide feedback after 3 seconds
  useEffect(() => {
    if (feedback && feedback.type !== 'loading') {
      const timer = setTimeout(() => setFeedback(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [feedback]);

  const showFeedback = (type: FeedbackType, message: string) => {
    setFeedback({ type, message });
  };

  // Salvar configurações
  const handleSave = async () => {
    setIsLoading(true);
    showFeedback('loading', 'Salvando configurações...');
    
    try {
      await saveSettings(settings as unknown as Record<string, unknown>);
      showFeedback('success', 'Configurações salvas com sucesso!');
      onSettingsSaved?.();
    } catch (error) {
      showFeedback('error', error instanceof Error ? error.message : 'Erro ao salvar');
    } finally {
      setIsLoading(false);
    }
  };

  // Exportar CSV
  const handleExport = async () => {
    setIsLoading(true);
    showFeedback('loading', 'Exportando CSV...');
    
    try {
      const blob = await exportCSV();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'settings.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showFeedback('success', 'CSV exportado com sucesso!');
    } catch (error) {
      showFeedback('error', error instanceof Error ? error.message : 'Erro ao exportar');
    } finally {
      setIsLoading(false);
    }
  };

  // Importar CSV
  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    showFeedback('loading', 'Importando CSV...');
    
    try {
      const result = await importCSV(file, true);
      showFeedback('success', `Importado: ${result.sections_imported.join(', ')}`);
      // Recarregar settings após importação
      onSettingsSaved?.();
    } catch (error) {
      showFeedback('error', error instanceof Error ? error.message : 'Erro ao importar');
    } finally {
      setIsLoading(false);
      // Limpa o input para permitir reimportação do mesmo arquivo
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Mudar modo
  const handleModeToggle = async () => {
    const newMode = mode === 'dev' ? 'prod' : 'dev';
    const modeLabel = newMode === 'prod' ? 'produção' : 'desenvolvimento';
    
    setIsLoading(true);
    showFeedback('loading', `Mudando para modo ${modeLabel}...`);
    
    try {
      const result = await changeMode(newMode);
      onModeChange(result.mode);
      showFeedback('success', result.message);
    } catch (error) {
      showFeedback('error', error instanceof Error ? error.message : 'Erro ao mudar modo');
    } finally {
      setIsLoading(false);
    }
  };

  const isProdMode = mode === 'prod';

  return (
    <div className="settings-page">
      <header className="settings-page__header">
        <div className="settings-page__header-row">
          <div className="settings-page__header-text">
            <h2 className="settings-page__title">Configurações</h2>
            <p className="settings-page__description">
              Personalize a aparência e o comportamento da sua demo
            </p>
          </div>
          
          {/* Mode Badge */}
          <div className={`settings-page__mode-badge settings-page__mode-badge--${mode}`}>
            <span className="settings-page__mode-badge__dot"></span>
            Modo {mode === 'dev' ? 'Desenvolvimento' : 'Produção'}
          </div>
        </div>
      </header>

      {/* Action Bar */}
      <div className="settings-page__actions">
        <button
          className="settings-page__btn settings-page__btn--primary"
          onClick={handleSave}
          disabled={isLoading || isProdMode}
          title={isProdMode ? 'Bloqueado em modo produção' : 'Salvar configurações'}
        >
          {isLoading ? <span className="settings-page__spinner"></span> : '💾'}
          Salvar
        </button>

        <div className="settings-page__actions-divider"></div>

        <button
          className="settings-page__btn settings-page__btn--secondary"
          onClick={handleExport}
          disabled={isLoading}
          title="Exportar configurações como CSV"
        >
          📤 Exportar CSV
        </button>

        <button
          className="settings-page__btn settings-page__btn--secondary"
          onClick={handleImportClick}
          disabled={isLoading || isProdMode}
          title={isProdMode ? 'Bloqueado em modo produção' : 'Importar configurações de CSV'}
        >
          📥 Importar CSV
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          className="settings-page__file-input"
          onChange={handleFileChange}
        />

        <div className="settings-page__actions-divider"></div>

        <button
          className={`settings-page__btn ${mode === 'dev' ? 'settings-page__btn--warning' : 'settings-page__btn--success'}`}
          onClick={handleModeToggle}
          disabled={isLoading}
          title={mode === 'dev' ? 'Ativar modo produção' : 'Voltar para modo desenvolvimento'}
        >
          {mode === 'dev' ? '🔒 Ativar Produção' : '🔓 Ativar Dev'}
        </button>
      </div>
      
      <SettingsPanel settings={settings} onChange={onChange} />

      {/* Feedback Toast */}
      {feedback && (
        <div className={`settings-page__feedback settings-page__feedback--${feedback.type}`}>
          {feedback.type === 'loading' && <span className="settings-page__spinner"></span>}
          {feedback.message}
        </div>
      )}
    </div>
  );
}

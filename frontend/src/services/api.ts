/**
 * Serviço de comunicação com a API Backend
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export type AppMode = 'dev' | 'prod';

export interface SettingsResponse {
  settings: Record<string, unknown>;
  mode: AppMode;
}

export interface ModeResponse {
  mode: AppMode;
  message: string;
}

/**
 * Busca todas as configurações e o modo atual
 */
export async function fetchSettings(): Promise<SettingsResponse> {
  const response = await fetch(`${API_BASE_URL}/api/settings`);
  if (!response.ok) {
    throw new Error(`Erro ao buscar configurações: ${response.status}`);
  }
  return response.json();
}

/**
 * Salva todas as configurações
 */
export async function saveSettings(settings: Record<string, unknown>): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/settings`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settings),
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail || `Erro ao salvar: ${response.status}`);
  }
}

/**
 * Busca o modo atual
 */
export async function fetchMode(): Promise<ModeResponse> {
  const response = await fetch(`${API_BASE_URL}/api/mode`);
  if (!response.ok) {
    throw new Error(`Erro ao buscar modo: ${response.status}`);
  }
  return response.json();
}

/**
 * Altera o modo (dev/prod)
 */
export async function changeMode(mode: AppMode): Promise<ModeResponse> {
  const response = await fetch(`${API_BASE_URL}/api/mode`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode }),
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail || `Erro ao mudar modo: ${response.status}`);
  }
  return response.json();
}

/**
 * Exporta configurações como CSV (retorna blob para download)
 */
export async function exportCSV(): Promise<Blob> {
  const response = await fetch(`${API_BASE_URL}/api/settings/export/csv`);
  if (!response.ok) {
    throw new Error(`Erro ao exportar: ${response.status}`);
  }
  return response.blob();
}

/**
 * Importa configurações de um arquivo CSV
 */
export async function importCSV(file: File, merge: boolean = true): Promise<{ sections_imported: string[] }> {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await fetch(`${API_BASE_URL}/api/settings/import/csv?merge=${merge}`, {
    method: 'POST',
    body: formData,
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail || `Erro ao importar: ${response.status}`);
  }
  return response.json();
}

// Tipos para as configurações da Demo UI

export interface LayoutSettings {
  sidebarEnabled: boolean;
  sidebarFixed: boolean; // true = fixa, false = deslizante
  sidebarWidth: number; // em pixels
  mainMaxWidth: number; // largura máxima da área principal em pixels
}

export interface BrandingSettings {
  logoUrl: string;
  logoData: string; // Base64 da imagem (alternativa ao logoUrl)
  logoScale: number; // Escala do logo (0.5 a 2.0)
  title: string;
  homeLabel: string; // Label do menu Home
  homeIcon: string; // Ícone/emoji do menu Home
  headerAlign: 'left' | 'center' | 'right';
}

export interface ThemeSettings {
  primaryColor: string;
  backgroundColor: string;
  textColor: string;
  headerBackgroundColor: string;
  sidebarBackgroundColor: string;
}

// Mensagem individual do chat
export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'assistant';
}

// Providers de LLM suportados
export type LLMProvider = 'aws' | 'azure' | 'gcp' | 'custom';

// Configurações do Chat/Mock
export interface ChatSettings {
  messages: ChatMessage[];
  inputPlaceholder: string;
  sendButtonText: string;
  sendButtonWidth: number; // em pixels
  chatBackgroundColor: string;
  userMessageColor: string;
  assistantMessageColor: string;
  userMessageTextColor: string;
  assistantMessageTextColor: string;
  // Modo simulação
  simulationMode: boolean;
  minResponseTime: number; // segundos
  maxResponseTime: number; // segundos
  // Modo API
  apiEnabled: boolean;
  apiProvider: LLMProvider;
  customApiEndpoint: string; // Usado quando provider = 'custom'
}

// Configurações do Footer
export interface FooterSettings {
  enabled: boolean;
  text: string;
  textAlign: 'left' | 'center' | 'right';
  backgroundColor: string;
  textColor: string;
}

// Modo do app
export type AppMode = 'dev' | 'prod';

export interface Settings {
  layout: LayoutSettings;
  branding: BrandingSettings;
  theme: ThemeSettings;
  chat: ChatSettings;
  footer: FooterSettings;
}

// Gera ID único simples
export const generateId = () => Math.random().toString(36).substring(2, 9);

// Configurações padrão
export const defaultSettings: Settings = {
  layout: {
    sidebarEnabled: true,
    sidebarFixed: true,
    sidebarWidth: 280,
    mainMaxWidth: 800,
  },
  branding: {
    logoUrl: '',
    logoData: '',
    logoScale: 1,
    title: 'Demo UI',
    homeLabel: 'Home',
    homeIcon: '🏠',
    headerAlign: 'left',
  },
  theme: {
    primaryColor: '#6366f1',
    backgroundColor: '#f8fafc',
    textColor: '#1e293b',
    headerBackgroundColor: '#ffffff',
    sidebarBackgroundColor: '#ffffff',
  },
  chat: {
    messages: [
      { id: generateId(), text: 'Olá! Como posso usar esta demo?', sender: 'user' },
      { id: generateId(), text: 'Esta é uma interface de demonstração configurável. Use o menu Settings para personalizar tudo!', sender: 'assistant' },
      { id: generateId(), text: 'Posso mudar as cores?', sender: 'user' },
      { id: generateId(), text: 'Sim! Na seção "Tema" você pode alterar todas as cores. As mudanças aparecem instantaneamente.', sender: 'assistant' },
    ],
    inputPlaceholder: 'Digite uma mensagem...',
    sendButtonText: 'Enviar',
    sendButtonWidth: 100,
    chatBackgroundColor: '#ffffff',
    userMessageColor: '#6366f1',
    assistantMessageColor: '#f1f5f9',
    userMessageTextColor: '#ffffff',
    assistantMessageTextColor: '#1e293b',
    simulationMode: false,
    minResponseTime: 1,
    maxResponseTime: 3,
    apiEnabled: false,
    apiProvider: 'aws',
    customApiEndpoint: '',
  },
  footer: {
    enabled: true,
    text: '© 2025 Demo UI - Todos os direitos reservados',
    textAlign: 'center',
    backgroundColor: '#1e293b',
    textColor: '#94a3b8',
  },
};

# Demo UI

Template de interface configurável com preview em tempo real para demos, protótipos e showcases.

## 🚀 Início Rápido

```bash
# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm run dev
```

Acesse `http://localhost:5173` no navegador.

## 🎯 Como Usar

Use o **painel de configurações** na sidebar para personalizar:

### Layout
- Ativar/desativar sidebar
- Sidebar fixa ou deslizante
- Largura da sidebar (200-400px)
- Largura máxima do conteúdo (600-1200px)

### Branding
- Título da demo
- URL do logo

### Tema
- Cor primária
- Cor de fundo
- Cor do texto

Todas as alterações são aplicadas **instantaneamente**.

## 📁 Estrutura

```
src/
├── layout/          # Componentes de layout (Header, Sidebar, MainContent)
├── components/      # Componentes UI (SettingsPanel)
├── settings/        # Tipos e configurações padrão
├── theme/           # CSS Variables e função de aplicar tema
└── App.tsx          # Componente principal
```

## 🔧 Customização

Para modificar os valores padrão, edite `src/settings/types.ts`:

```ts
export const defaultSettings: Settings = {
  layout: {
    sidebarEnabled: true,
    sidebarFixed: true,
    sidebarWidth: 280,
    mainMaxWidth: 800,
  },
  branding: {
    logoUrl: '',
    title: 'Demo UI',
  },
  theme: {
    primaryColor: '#6366f1',
    backgroundColor: '#f8fafc',
    textColor: '#1e293b',
  },
};
```

## 📦 Build

```bash
npm run build
```

Os arquivos serão gerados em `dist/`.
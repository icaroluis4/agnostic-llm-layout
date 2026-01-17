# STEPS.md - Contexto do Projeto Demo UI

## 📋 Visão Geral

Este é um **template de Demo UI configurável** com preview em tempo real, criado para protótipos e showcases. O objetivo é ter uma interface simples e personalizável sem overengineering.

**Stack:** React + TypeScript + Vite  
**Filosofia:** Simplicidade total - sem Redux, sem frameworks CSS, apenas useState/useEffect e CSS Variables.

---

## 🏗️ Estrutura do Projeto

```
demo-ui/
├── src/
│   ├── layout/
│   │   ├── Header.tsx          # Cabeçalho com logo/título
│   │   ├── Sidebar.tsx         # Barra lateral (fixa ou deslizante)
│   │   ├── MainContent.tsx     # Área principal + MockChat component
│   │   ├── Layout.tsx          # Composição dos layouts
│   │   └── *.css               # Estilos de cada componente
│   │
│   ├── components/
│   │   ├── SettingsPanel.tsx   # Painel de configurações gerais
│   │   ├── SettingsPage.tsx    # Página completa de settings
│   │   ├── SidebarNav.tsx      # Navegação da sidebar
│   │   └── ChatSettingsPanel.tsx # Config do chat (mensagens, cores, API)
│   │
│   ├── settings/
│   │   └── types.ts            # ⭐ TIPOS E DEFAULTS CENTRALIZADOS
│   │
│   ├── theme/
│   │   ├── applyTheme.ts       # Aplica CSS variables dinamicamente
│   │   └── global.css          # Definições de CSS variables
│   │
│   └── App.tsx                 # Entry point com roteamento de views
```

---

## ⚙️ Configurações Disponíveis (src/settings/types.ts)

### Settings Gerais
- `headerTitle`, `headerLogo` - Título e logo do header
- `headerBgColor` - Cor de fundo do header
- `sidebarMode` - 'fixed' | 'sliding'
- `sidebarBgColor` - Cor de fundo da sidebar
- `primaryColor`, `secondaryColor` - Cores do tema

### ChatSettings (Configurações do Chat)
```typescript
interface ChatSettings {
  // Mensagens editáveis
  messages: ChatMessage[];        // Array de {id, text, sender: 'user'|'assistant'}
  
  // Cores e aparência
  userBubbleColor: string;
  assistantBubbleColor: string;
  userTextColor: string;
  assistantTextColor: string;
  sendButtonSize: 'small' | 'medium' | 'large';
  
  // Modo Simulação (respostas sequenciais offline)
  simulationMode: boolean;
  minResponseTime: number;        // segundos
  maxResponseTime: number;
  
  // ⭐ Modo API (conecta a endpoint real)
  apiMode: boolean;
  apiEndpoint: string;
  awsAccessKeyId: string;
  awsSecretAccessKey: string;
  awsDefaultRegion: string;
}
```

---

## 🔌 Modo API - Como o Frontend Envia Requests

Quando `apiMode: true`, o chat envia POST para `apiEndpoint`:

```typescript
// Request enviado pelo frontend (MainContent.tsx > sendToApi)
fetch(chat.apiEndpoint, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-AWS-Access-Key-Id': chat.awsAccessKeyId,
    'X-AWS-Secret-Access-Key': chat.awsSecretAccessKey,
    'X-AWS-Region': chat.awsDefaultRegion,
  },
  body: JSON.stringify({
    message: userText,
    awsCredentials: {
      accessKeyId: chat.awsAccessKeyId,
      secretAccessKey: chat.awsSecretAccessKey,
      region: chat.awsDefaultRegion,
    },
  }),
});

// Response esperada (qualquer um destes formatos):
{ message: string }   // preferido
{ response: string }  // alternativo
{ text: string }      // alternativo
```

---

## 🚀 Próximo Passo: API FastAPI

### O que precisa ser criado:

1. **Endpoint POST** que receba:
   ```json
   {
     "message": "texto do usuário",
     "awsCredentials": {
       "accessKeyId": "...",
       "secretAccessKey": "...",
       "region": "..."
     }
   }
   ```

2. **Headers recebidos:**
   - `X-AWS-Access-Key-Id`
   - `X-AWS-Secret-Access-Key`
   - `X-AWS-Region`

3. **Response esperada:**
   ```json
   { "message": "resposta do assistente" }
   ```

4. **CORS:** Habilitar para `http://localhost:5173` (Vite dev server)

### Estrutura sugerida para API:

```
api/
├── main.py           # FastAPI app com endpoint /chat
├── requirements.txt  # fastapi, uvicorn, boto3
└── .env              # (opcional) defaults de AWS
```

### Exemplo mínimo FastAPI:

```python
from fastapi import FastAPI, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["POST"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str
    awsCredentials: dict | None = None

@app.post("/chat")
async def chat(
    request: ChatRequest,
    x_aws_access_key_id: str = Header(None),
    x_aws_secret_access_key: str = Header(None),
    x_aws_region: str = Header(None),
):
    # Usar credenciais para chamar AWS Bedrock, Lambda, etc.
    # Por enquanto, echo:
    return {"message": f"Recebi: {request.message}"}
```

---

## 📝 Comandos Úteis

```bash
# Frontend (pasta demo-ui/)
npm run dev          # Inicia em http://localhost:5173

# Backend (pasta api/ - a criar)
pip install fastapi uvicorn boto3
uvicorn main:app --reload --port 8000
```

---

## ✅ Status Atual

| Feature | Status |
|---------|--------|
| Layout (Header/Sidebar/Main) | ✅ Completo |
| Sistema de Temas (CSS Vars) | ✅ Completo |
| Navegação Home/Settings | ✅ Completo |
| Chat Customizável | ✅ Completo |
| Modo Simulação | ✅ Completo |
| Modo API (Frontend) | ✅ Completo |
| **API FastAPI (Backend)** | ⏳ **Próximo** |

---

## 🎯 Objetivo Final

Demo UI que conecta a um backend FastAPI que usa **AWS Bedrock** (ou outro serviço) para gerar respostas de IA, com credenciais configuráveis na interface.

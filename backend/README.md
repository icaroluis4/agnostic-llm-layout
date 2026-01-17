# Demo UI - API Backend

Backend FastAPI para o Demo UI configurável com suporte a AWS Bedrock.

## 📦 Instalação

```bash
# Criar ambiente virtual (recomendado)
python -m venv venv

# Ativar ambiente virtual
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Instalar dependências
pip install -r requirements.txt
```

## 🚀 Executar

```bash
# Desenvolvimento (com hot reload)
uvicorn main:app --reload --port 8000

# Ou diretamente
python main.py
```

A API estará disponível em `http://localhost:8000`

## 📚 Documentação

- **Swagger UI:** http://localhost:8000/docs
- **ReDoc:** http://localhost:8000/redoc

## 🔌 Endpoints

### GET /health
Health check da API.

**Response:**
```json
{
  "status": "ok",
  "message": "API está funcionando corretamente"
}
```

### POST /chat
Envia mensagem para AWS Bedrock (Claude) e retorna resposta.

**Headers (opcionais):**
- `X-AWS-Access-Key-Id`: AWS Access Key
- `X-AWS-Secret-Access-Key`: AWS Secret Key
- `X-AWS-Region`: Região AWS (default: us-east-1)

**Body:**
```json
{
  "message": "Olá, como você está?",
  "awsCredentials": {
    "accessKeyId": "AKIA...",
    "secretAccessKey": "...",
    "region": "us-east-1"
  }
}
```

**Response:**
```json
{
  "message": "Resposta do assistente..."
}
```

## ⚙️ Configuração AWS

Para usar o AWS Bedrock, você precisa:

1. **Conta AWS** com acesso ao Bedrock
2. **Habilitar modelo** Claude 3 Sonnet no console Bedrock
3. **Credenciais IAM** com permissão `bedrock:InvokeModel`

### Política IAM mínima:
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "bedrock:InvokeModel"
      ],
      "Resource": "*"
    }
  ]
}
```

## 🔗 Integração com Frontend

No frontend (Demo UI), configure:
- **API Mode:** Ativado
- **API Endpoint:** `http://localhost:8000/chat`
- Preencha as credenciais AWS

## 📁 Estrutura

```
api/
├── main.py           # Aplicação FastAPI
├── requirements.txt  # Dependências Python
├── .env.example      # Exemplo de variáveis de ambiente
└── README.md         # Esta documentação
```

"""
Demo UI - Backend API
FastAPI backend para o Demo UI configurável.
Suporta AWS Bedrock, Azure OpenAI e Google Vertex AI.
"""

import os
from fastapi import FastAPI, Header, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel
from typing import Optional
from contextlib import asynccontextmanager

# Módulos internos
from database import (
    get_all_settings,
    get_section_settings,
    upsert_section_settings,
    upsert_all_settings,
    get_app_mode,
    set_app_mode,
)
from csv_handler import (
    export_settings_to_csv,
    import_settings_from_csv,
    auto_import_on_startup,
)
from llm_providers import get_provider, get_all_providers_status


# ============================================================
# STARTUP
# ============================================================

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifecycle do app - executa no startup e shutdown."""
    # Startup
    print("🚀 Iniciando API...")
    
    # Auto-importa CSV se configurado
    if os.getenv("AUTO_IMPORT_CSV", "false").lower() == "true":
        csv_path = os.getenv("CSV_PATH", "config/settings.csv")
        if auto_import_on_startup(csv_path):
            print(f"✅ Configurações importadas de {csv_path}")
        else:
            print(f"⚠️ Arquivo CSV não encontrado: {csv_path}")
    
    # Define modo inicial baseado em env var
    initial_mode = os.getenv("APP_MODE", "dev")
    if initial_mode in ("dev", "prod"):
        set_app_mode(initial_mode)
        print(f"📌 Modo inicial: {initial_mode}")
    
    yield
    
    # Shutdown
    print("👋 Encerrando API...")


app = FastAPI(
    title="Demo UI API",
    description="Backend para o Demo UI configurável com suporte a múltiplos LLM providers",
    version="2.0.0",
    lifespan=lifespan,
)

# CORS - permite requests do frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://localhost:80",
        "http://localhost",
        "*",  # Em produção, especificar domínios exatos
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# MODELS
# ============================================================

class ChatRequest(BaseModel):
    """Request do chat."""
    message: str
    provider: Optional[str] = None  # aws, azure, gcp, custom
    customEndpoint: Optional[str] = None


class ChatResponse(BaseModel):
    """Response do chat."""
    message: str


class SettingsResponse(BaseModel):
    """Response com todas as settings."""
    settings: dict
    mode: str


class ModeRequest(BaseModel):
    """Request para mudar modo."""
    mode: str


class ModeResponse(BaseModel):
    """Response do modo."""
    mode: str
    message: str


class HealthResponse(BaseModel):
    """Response do health check."""
    status: str
    message: str
    mode: str


class ProvidersStatusResponse(BaseModel):
    """Status dos providers de LLM."""
    providers: dict


# ============================================================
# ROUTES - Health
# ============================================================

@app.get("/health", response_model=HealthResponse, tags=["Health"])
async def health_check():
    """Health Check - Verifica se a API está funcionando."""
    return HealthResponse(
        status="ok",
        message="API está funcionando corretamente",
        mode=get_app_mode(),
    )


# ============================================================
# ROUTES - Settings
# ============================================================

@app.get("/api/settings", response_model=SettingsResponse, tags=["Settings"])
async def get_settings():
    """Retorna todas as configurações e o modo atual."""
    return SettingsResponse(
        settings=get_all_settings(),
        mode=get_app_mode(),
    )


@app.get("/api/settings/{section}", tags=["Settings"])
async def get_settings_section(section: str):
    """Retorna configurações de uma seção específica."""
    settings = get_section_settings(section)
    if settings is None:
        raise HTTPException(404, f"Seção '{section}' não encontrada")
    return {"section": section, "config": settings}


@app.put("/api/settings/{section}", tags=["Settings"])
async def update_settings_section(section: str, config: dict):
    """Atualiza configurações de uma seção."""
    # Em modo prod, bloqueia alterações
    if get_app_mode() == "prod":
        raise HTTPException(403, "Alterações bloqueadas em modo produção")
    
    upsert_section_settings(section, config)
    return {"section": section, "config": config, "message": "Atualizado com sucesso"}


@app.put("/api/settings", tags=["Settings"])
async def update_all_settings(settings: dict):
    """Atualiza todas as configurações de uma vez."""
    if get_app_mode() == "prod":
        raise HTTPException(403, "Alterações bloqueadas em modo produção")
    
    upsert_all_settings(settings)
    return {"message": "Configurações atualizadas com sucesso"}


# ============================================================
# ROUTES - CSV Import/Export
# ============================================================

@app.get("/api/settings/export/csv", tags=["Import/Export"])
async def export_csv():
    """Exporta configurações como CSV (sem credenciais)."""
    csv_content = export_settings_to_csv()
    return Response(
        content=csv_content,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=settings.csv"},
    )


@app.post("/api/settings/import/csv", tags=["Import/Export"])
async def import_csv(
    file: UploadFile = File(...),
    merge: bool = True,
):
    """
    Importa configurações de um arquivo CSV.
    
    - merge=True: Mescla com configurações existentes
    - merge=False: Substitui todas as configurações
    """
    if get_app_mode() == "prod":
        raise HTTPException(403, "Importação bloqueada em modo produção")
    
    if not file.filename.endswith(".csv"):
        raise HTTPException(400, "Arquivo deve ser .csv")
    
    try:
        content = await file.read()
        csv_content = content.decode("utf-8")
        imported = import_settings_from_csv(csv_content, merge=merge)
        return {
            "message": "Importado com sucesso",
            "sections_imported": list(imported.keys()),
            "merge": merge,
        }
    except ValueError as e:
        raise HTTPException(400, str(e))
    except Exception as e:
        raise HTTPException(500, f"Erro ao importar: {str(e)}")


# ============================================================
# ROUTES - Mode (Dev/Prod)
# ============================================================

@app.get("/api/mode", response_model=ModeResponse, tags=["Mode"])
async def get_mode():
    """Retorna o modo atual (dev ou prod)."""
    mode = get_app_mode()
    return ModeResponse(mode=mode, message=f"Modo atual: {mode}")


@app.post("/api/mode", response_model=ModeResponse, tags=["Mode"])
async def change_mode(request: ModeRequest):
    """
    Altera o modo do app (dev/prod).
    
    Segurança: Em produção com containers, restringir acesso
    a esta rota via firewall/rede (apenas IPs autorizados).
    """
    if request.mode not in ("dev", "prod"):
        raise HTTPException(400, "Modo deve ser 'dev' ou 'prod'")
    
    current_mode = get_app_mode()
    
    # Já está no modo solicitado
    if current_mode == request.mode:
        return ModeResponse(mode=current_mode, message=f"Já está em modo {current_mode}")
    
    # Troca o modo
    set_app_mode(request.mode)
    msg = "Modo produção ativado" if request.mode == "prod" else "Modo desenvolvimento ativado"
    return ModeResponse(mode=request.mode, message=msg)


# ============================================================
# ROUTES - LLM Providers
# ============================================================

@app.get("/api/providers", response_model=ProvidersStatusResponse, tags=["LLM Providers"])
async def get_providers_status():
    """Retorna status de configuração dos providers (sem expor credenciais)."""
    return ProvidersStatusResponse(providers=get_all_providers_status())


@app.post("/chat", response_model=ChatResponse, tags=["Chat"])
async def chat(request: ChatRequest):
    """
    Endpoint de Chat - Envia mensagem para o LLM configurado.
    
    O provider pode ser especificado no request ou usa o default das settings.
    Credenciais são obtidas de variáveis de ambiente.
    """
    # Determina qual provider usar
    provider_type = request.provider
    
    if not provider_type:
        # Tenta pegar das settings
        chat_settings = get_section_settings("chat")
        if chat_settings:
            provider_type = chat_settings.get("apiProvider", "aws")
        else:
            provider_type = "aws"
    
    try:
        provider = get_provider(provider_type, request.customEndpoint)
        
        if not provider.is_configured():
            raise HTTPException(
                400,
                f"Provider '{provider_type}' não está configurado. "
                "Verifique as variáveis de ambiente."
            )
        
        response_text = await provider.chat(request.message)
        return ChatResponse(message=response_text)
        
    except ValueError as e:
        raise HTTPException(400, str(e))
    except Exception as e:
        raise HTTPException(500, f"Erro ao processar chat: {str(e)}")


# ============================================================
# MAIN
# ============================================================

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

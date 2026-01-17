"""
LLM Providers - Integrações com AWS Bedrock, Azure OpenAI e Google Vertex AI.

As credenciais são obtidas EXCLUSIVAMENTE de variáveis de ambiente:
- AWS: AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION
- Azure: AZURE_OPENAI_API_KEY, AZURE_OPENAI_ENDPOINT, AZURE_OPENAI_DEPLOYMENT
- GCP: GOOGLE_APPLICATION_CREDENTIALS (path para service account JSON), GCP_PROJECT_ID, GCP_LOCATION
"""

import os
import json
from typing import Optional
from abc import ABC, abstractmethod
from enum import Enum


class LLMProvider(str, Enum):
    """Provedores de LLM suportados."""
    AWS = "aws"
    AZURE = "azure"
    GCP = "gcp"
    CUSTOM = "custom"


class BaseLLMProvider(ABC):
    """Interface base para provedores de LLM."""
    
    @abstractmethod
    def is_configured(self) -> bool:
        """Verifica se o provider está configurado corretamente."""
        pass
    
    @abstractmethod
    async def chat(self, message: str) -> str:
        """Envia mensagem e retorna resposta."""
        pass
    
    @abstractmethod
    def get_config_status(self) -> dict:
        """Retorna status da configuração (sem expor credenciais)."""
        pass


# ============================================================
# AWS Bedrock (Claude)
# ============================================================

class AWSBedrockProvider(BaseLLMProvider):
    """Provider para AWS Bedrock com Claude."""
    
    def __init__(self):
        self.access_key = os.getenv("AWS_ACCESS_KEY_ID")
        self.secret_key = os.getenv("AWS_SECRET_ACCESS_KEY")
        self.region = os.getenv("AWS_REGION", "us-east-1")
        self.model_id = os.getenv("AWS_BEDROCK_MODEL", "anthropic.claude-3-sonnet-20240229-v1:0")
        self._client = None
    
    def is_configured(self) -> bool:
        return bool(self.access_key and self.secret_key)
    
    def get_config_status(self) -> dict:
        return {
            "provider": "aws",
            "configured": self.is_configured(),
            "region": self.region,
            "model": self.model_id,
            "has_access_key": bool(self.access_key),
            "has_secret_key": bool(self.secret_key),
        }
    
    def _get_client(self):
        """Lazy initialization do cliente Bedrock."""
        if self._client is None:
            import boto3
            self._client = boto3.client(
                service_name="bedrock-runtime",
                region_name=self.region,
                aws_access_key_id=self.access_key,
                aws_secret_access_key=self.secret_key,
            )
        return self._client
    
    async def chat(self, message: str) -> str:
        if not self.is_configured():
            raise ValueError("AWS Bedrock não configurado. Verifique as variáveis de ambiente.")
        
        client = self._get_client()
        
        payload = {
            "anthropic_version": "bedrock-2023-05-31",
            "max_tokens": 1024,
            "messages": [{"role": "user", "content": message}]
        }
        
        response = client.invoke_model(
            modelId=self.model_id,
            contentType="application/json",
            accept="application/json",
            body=json.dumps(payload)
        )
        
        response_body = json.loads(response["body"].read())
        return response_body["content"][0]["text"]


# ============================================================
# Azure OpenAI
# ============================================================

class AzureOpenAIProvider(BaseLLMProvider):
    """Provider para Azure OpenAI Service."""
    
    def __init__(self):
        self.api_key = os.getenv("AZURE_OPENAI_API_KEY")
        self.endpoint = os.getenv("AZURE_OPENAI_ENDPOINT")
        self.deployment = os.getenv("AZURE_OPENAI_DEPLOYMENT", "gpt-4")
        self.api_version = os.getenv("AZURE_OPENAI_API_VERSION", "2024-02-15-preview")
        self._client = None
    
    def is_configured(self) -> bool:
        return bool(self.api_key and self.endpoint)
    
    def get_config_status(self) -> dict:
        return {
            "provider": "azure",
            "configured": self.is_configured(),
            "endpoint": self.endpoint[:30] + "..." if self.endpoint else None,
            "deployment": self.deployment,
            "has_api_key": bool(self.api_key),
        }
    
    def _get_client(self):
        """Lazy initialization do cliente Azure OpenAI."""
        if self._client is None:
            from openai import AzureOpenAI
            self._client = AzureOpenAI(
                api_key=self.api_key,
                api_version=self.api_version,
                azure_endpoint=self.endpoint,
            )
        return self._client
    
    async def chat(self, message: str) -> str:
        if not self.is_configured():
            raise ValueError("Azure OpenAI não configurado. Verifique as variáveis de ambiente.")
        
        client = self._get_client()
        
        response = client.chat.completions.create(
            model=self.deployment,
            messages=[{"role": "user", "content": message}],
            max_tokens=1024,
        )
        
        return response.choices[0].message.content


# ============================================================
# Google Vertex AI
# ============================================================

class GoogleVertexAIProvider(BaseLLMProvider):
    """Provider para Google Cloud Vertex AI."""
    
    def __init__(self):
        self.project_id = os.getenv("GCP_PROJECT_ID")
        self.location = os.getenv("GCP_LOCATION", "us-central1")
        self.model = os.getenv("GCP_VERTEX_MODEL", "gemini-1.5-pro")
        # GOOGLE_APPLICATION_CREDENTIALS é lido automaticamente pelo SDK
        self.credentials_path = os.getenv("GOOGLE_APPLICATION_CREDENTIALS")
        self._model = None
    
    def is_configured(self) -> bool:
        return bool(self.project_id and self.credentials_path)
    
    def get_config_status(self) -> dict:
        return {
            "provider": "gcp",
            "configured": self.is_configured(),
            "project_id": self.project_id,
            "location": self.location,
            "model": self.model,
            "has_credentials": bool(self.credentials_path),
        }
    
    def _get_model(self):
        """Lazy initialization do modelo Vertex AI."""
        if self._model is None:
            import vertexai
            from vertexai.generative_models import GenerativeModel
            
            vertexai.init(project=self.project_id, location=self.location)
            self._model = GenerativeModel(self.model)
        
        return self._model
    
    async def chat(self, message: str) -> str:
        if not self.is_configured():
            raise ValueError("Google Vertex AI não configurado. Verifique as variáveis de ambiente.")
        
        model = self._get_model()
        response = model.generate_content(message)
        
        return response.text


# ============================================================
# Custom Provider (URL externa)
# ============================================================

class CustomProvider(BaseLLMProvider):
    """Provider para API customizada via URL."""
    
    def __init__(self, endpoint: Optional[str] = None):
        self.endpoint = endpoint or os.getenv("CUSTOM_LLM_ENDPOINT")
        self.api_key = os.getenv("CUSTOM_LLM_API_KEY")  # Opcional
    
    def is_configured(self) -> bool:
        return bool(self.endpoint)
    
    def get_config_status(self) -> dict:
        return {
            "provider": "custom",
            "configured": self.is_configured(),
            "endpoint": self.endpoint,
            "has_api_key": bool(self.api_key),
        }
    
    async def chat(self, message: str) -> str:
        if not self.is_configured():
            raise ValueError("Custom endpoint não configurado.")
        
        import httpx
        
        headers = {"Content-Type": "application/json"}
        if self.api_key:
            headers["Authorization"] = f"Bearer {self.api_key}"
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                self.endpoint,
                json={"message": message},
                headers=headers,
                timeout=60.0,
            )
            response.raise_for_status()
            data = response.json()
            
            # Tenta extrair mensagem de formatos comuns
            return (
                data.get("message") or 
                data.get("response") or 
                data.get("text") or 
                data.get("content") or
                json.dumps(data)
            )


# ============================================================
# Factory
# ============================================================

def get_provider(provider_type: str, custom_endpoint: Optional[str] = None) -> BaseLLMProvider:
    """
    Factory para obter o provider correto.
    
    Args:
        provider_type: "aws", "azure", "gcp" ou "custom"
        custom_endpoint: URL para provider custom (opcional)
    
    Returns:
        Instância do provider
    """
    providers = {
        LLMProvider.AWS: AWSBedrockProvider,
        LLMProvider.AZURE: AzureOpenAIProvider,
        LLMProvider.GCP: GoogleVertexAIProvider,
        LLMProvider.CUSTOM: lambda: CustomProvider(custom_endpoint),
    }
    
    try:
        provider_enum = LLMProvider(provider_type.lower())
    except ValueError:
        raise ValueError(f"Provider não suportado: {provider_type}")
    
    factory = providers[provider_enum]
    return factory() if callable(factory) else factory


def get_all_providers_status() -> dict:
    """Retorna status de configuração de todos os providers."""
    return {
        "aws": AWSBedrockProvider().get_config_status(),
        "azure": AzureOpenAIProvider().get_config_status(),
        "gcp": GoogleVertexAIProvider().get_config_status(),
        "custom": CustomProvider().get_config_status(),
    }

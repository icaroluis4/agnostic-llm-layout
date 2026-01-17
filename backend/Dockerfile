# Build stage
FROM python:3.11-slim as builder

WORKDIR /app

# Instala dependências de build
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Copia e instala dependências
COPY requirements.txt .
RUN pip install --no-cache-dir --user -r requirements.txt

# Production stage
FROM python:3.11-slim

WORKDIR /app

# Cria usuário não-root
RUN useradd --create-home --shell /bin/bash app

# Copia dependências do builder
COPY --from=builder /root/.local /home/app/.local

# Copia código da aplicação
COPY --chown=app:app . .

# Cria diretórios necessários
RUN mkdir -p /app/data /app/config && chown -R app:app /app

# Muda para usuário não-root
USER app

# Adiciona .local/bin ao PATH
ENV PATH=/home/app/.local/bin:$PATH

# Variáveis de ambiente padrão
ENV PYTHONUNBUFFERED=1
ENV DB_PATH=/app/data/demo.db
ENV CSV_PATH=/app/config/settings.csv
ENV APP_MODE=dev
ENV AUTO_IMPORT_CSV=false

# Expõe porta
EXPOSE 8000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8000/health')" || exit 1

# Comando de inicialização
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]

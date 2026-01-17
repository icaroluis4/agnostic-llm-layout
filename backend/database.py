"""
Database module - SQLite para persistência de configurações.
"""

import sqlite3
import json
import os
from typing import Optional
from contextlib import contextmanager
from datetime import datetime

# Caminho do banco de dados
DB_PATH = os.getenv("DB_PATH", "data/demo.db")


def get_db_path() -> str:
    """Retorna o caminho do banco de dados, criando diretório se necessário."""
    db_dir = os.path.dirname(DB_PATH)
    if db_dir and not os.path.exists(db_dir):
        os.makedirs(db_dir)
    return DB_PATH


@contextmanager
def get_connection():
    """Context manager para conexão com o banco."""
    conn = sqlite3.connect(get_db_path())
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()


def init_db():
    """Inicializa o banco de dados com as tabelas necessárias."""
    with get_connection() as conn:
        cursor = conn.cursor()
        
        # Tabela de configurações por seção
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS settings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                section TEXT UNIQUE NOT NULL,
                config_json TEXT NOT NULL,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        # Tabela de configuração do app (modo dev/prod)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS app_config (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                mode TEXT DEFAULT 'dev' CHECK (mode IN ('dev', 'prod')),
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        # Insere config padrão se não existir
        cursor.execute("""
            INSERT OR IGNORE INTO app_config (id, mode) VALUES (1, 'dev')
        """)
        
        conn.commit()


# ============================================================
# CRUD - Settings
# ============================================================

def get_all_settings() -> dict:
    """Retorna todas as configurações como um dicionário."""
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT section, config_json FROM settings")
        rows = cursor.fetchall()
        
        result = {}
        for row in rows:
            result[row["section"]] = json.loads(row["config_json"])
        
        return result


def get_section_settings(section: str) -> Optional[dict]:
    """Retorna configurações de uma seção específica."""
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute(
            "SELECT config_json FROM settings WHERE section = ?",
            (section,)
        )
        row = cursor.fetchone()
        
        if row:
            return json.loads(row["config_json"])
        return None


def upsert_section_settings(section: str, config: dict) -> None:
    """Insere ou atualiza configurações de uma seção."""
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            INSERT INTO settings (section, config_json, updated_at)
            VALUES (?, ?, ?)
            ON CONFLICT(section) DO UPDATE SET
                config_json = excluded.config_json,
                updated_at = excluded.updated_at
        """, (section, json.dumps(config), datetime.now().isoformat()))
        conn.commit()


def upsert_all_settings(settings: dict) -> None:
    """Atualiza todas as seções de configuração."""
    for section, config in settings.items():
        upsert_section_settings(section, config)


def delete_section_settings(section: str) -> bool:
    """Remove configurações de uma seção."""
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("DELETE FROM settings WHERE section = ?", (section,))
        conn.commit()
        return cursor.rowcount > 0


def clear_all_settings() -> None:
    """Remove todas as configurações."""
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("DELETE FROM settings")
        conn.commit()


# ============================================================
# App Mode (dev/prod)
# ============================================================

def get_app_mode() -> str:
    """Retorna o modo atual do app ('dev' ou 'prod')."""
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT mode FROM app_config WHERE id = 1")
        row = cursor.fetchone()
        
        if row:
            return row["mode"]
        return "dev"


def set_app_mode(mode: str) -> None:
    """Define o modo do app ('dev' ou 'prod')."""
    if mode not in ("dev", "prod"):
        raise ValueError("Mode must be 'dev' or 'prod'")
    
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            UPDATE app_config 
            SET mode = ?, updated_at = ?
            WHERE id = 1
        """, (mode, datetime.now().isoformat()))
        conn.commit()


# ============================================================
# Inicialização
# ============================================================

# Cria as tabelas ao importar o módulo
init_db()

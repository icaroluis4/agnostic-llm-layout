"""
CSV Handler - Import/Export de configurações em formato JSON-in-CSV.

Formato do CSV:
section,config_json
layout,"{""sidebarEnabled"":true,...}"
theme,"{""primaryColor"":""#6366f1"",...}"
"""

import csv
import json
import io
import os
from typing import Optional

from database import get_all_settings, upsert_all_settings, clear_all_settings


# Campos de credenciais que NUNCA devem ser exportados
CREDENTIAL_FIELDS = {
    "awsAccessKeyId",
    "awsSecretAccessKey",
    "azureApiKey",
    "gcpApiKey",
    "gcpServiceAccountJson",
}


def sanitize_config_for_export(config: dict) -> dict:
    """
    Remove campos sensíveis (credenciais) do config para export.
    """
    sanitized = {}
    for key, value in config.items():
        if key in CREDENTIAL_FIELDS:
            # Substitui por string vazia ou placeholder
            sanitized[key] = ""
        elif isinstance(value, dict):
            # Recursivamente sanitiza dicts aninhados
            sanitized[key] = sanitize_config_for_export(value)
        elif isinstance(value, list):
            # Para listas, sanitiza cada item se for dict
            sanitized[key] = [
                sanitize_config_for_export(item) if isinstance(item, dict) else item
                for item in value
            ]
        else:
            sanitized[key] = value
    return sanitized


def export_settings_to_csv() -> str:
    """
    Exporta todas as configurações para uma string CSV.
    Credenciais são removidas automaticamente.
    
    Returns:
        String contendo o CSV
    """
    settings = get_all_settings()
    
    output = io.StringIO()
    writer = csv.writer(output, quoting=csv.QUOTE_ALL)
    
    # Header
    writer.writerow(["section", "config_json"])
    
    # Dados (ordenados por seção para consistência)
    for section in sorted(settings.keys()):
        config = settings[section]
        # Remove credenciais antes de exportar
        sanitized_config = sanitize_config_for_export(config)
        config_json = json.dumps(sanitized_config, ensure_ascii=False)
        writer.writerow([section, config_json])
    
    return output.getvalue()


def import_settings_from_csv(csv_content: str, merge: bool = True) -> dict:
    """
    Importa configurações de uma string CSV.
    
    Args:
        csv_content: Conteúdo do arquivo CSV
        merge: Se True, mescla com configurações existentes.
               Se False, substitui completamente.
    
    Returns:
        Dict com as configurações importadas
    
    Raises:
        ValueError: Se o CSV for inválido
    """
    reader = csv.DictReader(io.StringIO(csv_content))
    
    # Valida headers
    if reader.fieldnames != ["section", "config_json"]:
        raise ValueError(
            f"CSV inválido. Headers esperados: ['section', 'config_json']. "
            f"Recebido: {reader.fieldnames}"
        )
    
    imported_settings = {}
    
    for row_num, row in enumerate(reader, start=2):
        section = row.get("section", "").strip()
        config_json = row.get("config_json", "")
        
        if not section:
            raise ValueError(f"Linha {row_num}: seção vazia")
        
        try:
            config = json.loads(config_json)
        except json.JSONDecodeError as e:
            raise ValueError(f"Linha {row_num}: JSON inválido - {e}")
        
        imported_settings[section] = config
    
    if not merge:
        # Substitui tudo
        clear_all_settings()
    
    # Salva no banco
    upsert_all_settings(imported_settings)
    
    return imported_settings


def export_settings_to_file(filepath: str) -> None:
    """
    Exporta configurações para um arquivo CSV.
    """
    csv_content = export_settings_to_csv()
    
    # Cria diretório se não existir
    dir_path = os.path.dirname(filepath)
    if dir_path and not os.path.exists(dir_path):
        os.makedirs(dir_path)
    
    with open(filepath, "w", encoding="utf-8", newline="") as f:
        f.write(csv_content)


def import_settings_from_file(filepath: str, merge: bool = True) -> dict:
    """
    Importa configurações de um arquivo CSV.
    """
    if not os.path.exists(filepath):
        raise FileNotFoundError(f"Arquivo não encontrado: {filepath}")
    
    with open(filepath, "r", encoding="utf-8") as f:
        csv_content = f.read()
    
    return import_settings_from_csv(csv_content, merge=merge)


def auto_import_on_startup(csv_path: Optional[str] = None) -> bool:
    """
    Importa CSV automaticamente no startup se existir.
    Usado em containers para carregar configurações.
    
    Returns:
        True se importou, False se arquivo não existe
    """
    if csv_path is None:
        csv_path = os.getenv("CSV_PATH", "config/settings.csv")
    
    if os.path.exists(csv_path):
        import_settings_from_file(csv_path, merge=False)
        return True
    
    return False

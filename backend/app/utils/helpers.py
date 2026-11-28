import re
import numpy as np
import pandas as pd
from typing import Any, List, Dict

NULL_MARKERS = ["null", "none", "nan", "n/a", "na", "missing", "unknown", "?", "-", ""]

def is_null_value(val: Any) -> bool:
    if val is None or pd.isna(val):
        return True
    if isinstance(val, str):
        if val.strip().lower() in NULL_MARKERS:
            return True
    return False

def clean_currency_str(val: Any) -> float:
    if is_null_value(val):
        return np.nan
    if isinstance(val, (int, float)):
        return float(val)
    val_str = str(val).strip()
    cleaned = re.sub(r"[^\d.-]", "", val_str)
    try:
        return float(cleaned)
    except Exception:
        return np.nan

def parse_flexible_date(series: pd.Series) -> pd.Series:
    return pd.to_datetime(series, errors='coerce', format='mixed')

def sanitize_json_dict(d: Any) -> Any:
    if isinstance(d, dict):
        return {k: sanitize_json_dict(v) for k, v in d.items()}
    elif isinstance(d, list):
        return [sanitize_json_dict(v) for v in d]
    elif isinstance(d, (float, np.floating)):
        if np.isnan(d) or np.isinf(d):
            return None
        return float(d)
    elif isinstance(d, (int, np.integer)):
        return int(d)
    elif pd.isna(d):
        return None
    return d

import re
import numpy as np
import pandas as pd
from typing import Dict, Any, Tuple
from ..utils.helpers import clean_currency_str, parse_flexible_date

def transform_column(df: pd.DataFrame, column: str, action: str, params: Dict[str, Any] = None) -> Tuple[pd.DataFrame, int, str]:
    new_df = df.copy()
    params = params or {}
    
    if column not in new_df.columns:
        return new_df, 0, f"Column '{column}' not found"
        
    s = new_df[column]
    affected_count = len(s)
    
    if action == "parse_date":
        new_df[column] = parse_flexible_date(s).dt.strftime("%Y-%m-%d")
        desc = f"Standardized date format (YYYY-MM-DD) for column '{column}'"
        
    elif action == "clean_currency":
        new_df[column] = s.apply(clean_currency_str)
        desc = f"Parsed currency symbols into clean floating-point numbers for column '{column}'"
        
    elif action == "trim_whitespace":
        new_df[column] = s.astype(str).str.strip()
        desc = f"Trimmed leading and trailing whitespace for column '{column}'"
        
    elif action == "lowercase":
        new_df[column] = s.astype(str).str.lower().str.strip()
        desc = f"Converted column '{column}' to lowercase"
        
    elif action == "uppercase":
        new_df[column] = s.astype(str).str.upper().str.strip()
        desc = f"Converted column '{column}' to uppercase"
        
    elif action == "titlecase":
        new_df[column] = s.astype(str).str.title().str.strip()
        desc = f"Converted column '{column}' to Title Case"
        
    elif action == "scale_minmax":
        num_s = pd.to_numeric(s, errors='coerce')
        min_v = num_s.min()
        max_v = num_s.max()
        if max_v > min_v:
            new_df[f"{column}_scaled"] = ((num_s - min_v) / (max_v - min_v)).round(4)
            desc = f"Created Min-Max scaled feature '{column}_scaled' [0, 1]"
        else:
            return new_df, 0, f"Column '{column}' has zero variance, cannot scale"
            
    elif action == "scale_zscore":
        num_s = pd.to_numeric(s, errors='coerce')
        std_v = num_s.std()
        mean_v = num_s.mean()
        if std_v > 0:
            new_df[f"{column}_std"] = ((num_s - mean_v) / std_v).round(4)
            desc = f"Created Standard Z-score feature '{column}_std' (mean=0, std=1)"
        else:
            return new_df, 0, f"Column '{column}' standard deviation is zero"
            
    elif action == "one_hot":
        top_k = params.get("top_k", 5)
        top_cats = s.value_counts().head(top_k).index.tolist()
        for cat in top_cats:
            clean_name = re.sub(r'\W+', '_', str(cat)).strip('_')
            new_df[f"{column}_{clean_name}"] = (s == cat).astype(int)
        desc = f"Generated one-hot encoded dummy columns for top {len(top_cats)} categories of '{column}'"
        
    elif action == "rename_column":
        new_name = params.get("new_name", f"{column}_renamed")
        new_df = new_df.rename(columns={column: new_name})
        desc = f"Renamed column '{column}' to '{new_name}'"
        
    else:
        return new_df, 0, f"Unsupported transformation action: {action}"
        
    return new_df, affected_count, desc

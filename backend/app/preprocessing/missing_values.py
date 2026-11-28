import numpy as np
import pandas as pd
from typing import Dict, Any, Tuple
from ..utils.helpers import is_null_value, sanitize_json_dict

def analyze_missing_values(df: pd.DataFrame) -> Dict[str, Any]:
    total_rows = len(df)
    cols_data = []
    
    total_missing_cells = 0
    for col in df.columns:
        null_mask = df[col].apply(is_null_value)
        cnt = int(null_mask.sum())
        total_missing_cells += cnt
        pct = round((cnt / total_rows * 100) if total_rows > 0 else 0, 2)
        cols_data.append({
            "column": col,
            "missing_count": cnt,
            "missing_percentage": pct,
            "dtype": str(df[col].dtype)
        })
        
    cols_data.sort(key=lambda x: x["missing_count"], reverse=True)
    
    # Missing value matrix / heatmap downsampled for fast frontend rendering (50 rows x columns)
    sample_size = min(60, total_rows)
    sample_df = df.head(sample_size)
    matrix_cells = []
    for r_idx, (_, row) in enumerate(sample_df.iterrows()):
        row_cells = []
        for col in df.columns:
            row_cells.append(1 if is_null_value(row[col]) else 0)
        matrix_cells.append(row_cells)
        
    return sanitize_json_dict({
        "total_cells": df.size,
        "total_missing_cells": total_missing_cells,
        "overall_missing_percentage": round((total_missing_cells / df.size * 100) if df.size > 0 else 0, 2),
        "columns": cols_data,
        "matrix_sample": {
            "columns": list(df.columns),
            "sample_rows": sample_size,
            "matrix": matrix_cells
        }
    })

def handle_missing_values(df: pd.DataFrame, column: str, method: str, params: Dict[str, Any] = None) -> Tuple[pd.DataFrame, int, str]:
    new_df = df.copy()
    params = params or {}
    
    if column not in new_df.columns:
        return new_df, 0, f"Column '{column}' not found"
        
    null_mask = new_df[column].apply(is_null_value)
    affected_rows = int(null_mask.sum())
    
    if affected_rows == 0:
        return new_df, 0, f"No missing values found in column '{column}'"
        
    if method == "drop_rows":
        new_df = new_df[~null_mask].reset_index(drop=True)
        desc = f"Dropped {affected_rows} rows containing missing values in '{column}'"
        
    elif method == "drop_column":
        new_df = new_df.drop(columns=[column])
        desc = f"Dropped column '{column}' with {affected_rows} missing values"
        
    elif method == "mean":
        num_s = pd.to_numeric(new_df[column], errors='coerce')
        fill_val = round(float(num_s.mean()), 2)
        new_df.loc[null_mask, column] = fill_val
        desc = f"Imputed {affected_rows} missing values in '{column}' with mean ({fill_val})"
        
    elif method == "median":
        num_s = pd.to_numeric(new_df[column], errors='coerce')
        fill_val = round(float(num_s.median()), 2)
        new_df.loc[null_mask, column] = fill_val
        desc = f"Imputed {affected_rows} missing values in '{column}' with median ({fill_val})"
        
    elif method == "mode":
        valid_s = new_df.loc[~null_mask, column]
        fill_val = valid_s.mode().iloc[0] if not valid_s.empty else "Unknown"
        new_df.loc[null_mask, column] = fill_val
        desc = f"Imputed {affected_rows} missing values in '{column}' with mode ('{fill_val}')"
        
    elif method == "constant":
        fill_val = params.get("value", "Unknown")
        new_df.loc[null_mask, column] = fill_val
        desc = f"Imputed {affected_rows} missing values in '{column}' with constant ('{fill_val}')"
        
    elif method == "ffill":
        new_df[column] = new_df[column].replace(to_replace=[None, np.nan, "NULL", "N/A", ""], method=None).ffill().bfill()
        desc = f"Forward-filled {affected_rows} missing values in '{column}'"
        
    elif method == "bfill":
        new_df[column] = new_df[column].replace(to_replace=[None, np.nan, "NULL", "N/A", ""], method=None).bfill().ffill()
        desc = f"Backward-filled {affected_rows} missing values in '{column}'"
        
    elif method == "group_mean":
        group_col = params.get("group_by", "product_category")
        if group_col in new_df.columns:
            new_df[column] = pd.to_numeric(new_df[column], errors='coerce')
            new_df[column] = new_df.groupby(group_col)[column].transform(lambda x: x.fillna(x.mean()))
            desc = f"Group-mean imputed missing values in '{column}' grouped by '{group_col}'"
        else:
            return new_df, 0, f"Group column '{group_col}' not found"
    else:
        return new_df, 0, f"Unsupported missing value method: {method}"
        
    return new_df, affected_rows, desc

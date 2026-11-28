import numpy as np
import pandas as pd
from typing import Dict, Any, List
from scipy import stats
from ..utils.helpers import sanitize_json_dict, is_null_value

def profile_dataset(df: pd.DataFrame) -> Dict[str, Any]:
    total_rows = len(df)
    total_cols = len(df.columns)
    
    column_profiles = []
    
    for col in df.columns:
        s = df[col]
        null_mask = s.apply(is_null_value)
        null_count = int(null_mask.sum())
        null_pct = round((null_count / total_rows * 100) if total_rows > 0 else 0, 2)
        valid_s = s[~null_mask]
        unique_count = int(valid_s.nunique())
        
        # Inferred type
        inferred = "categorical"
        numeric_series = pd.to_numeric(valid_s, errors='coerce')
        valid_numeric = numeric_series.dropna()
        
        if len(valid_numeric) > len(valid_s) * 0.7 and len(valid_numeric) > 0:
            inferred = "numeric"
        elif "date" in col.lower() or "time" in col.lower():
            inferred = "datetime"
            
        profile = {
            "name": col,
            "dtype": str(s.dtype),
            "inferred_type": inferred,
            "total_count": total_rows,
            "null_count": null_count,
            "null_percentage": null_pct,
            "unique_count": unique_count,
            "sample_values": [str(x) for x in valid_s.head(5).tolist()]
        }
        
        if inferred == "numeric" and len(valid_numeric) > 0:
            profile["min_val"] = round(float(valid_numeric.min()), 2)
            profile["max_val"] = round(float(valid_numeric.max()), 2)
            profile["mean_val"] = round(float(valid_numeric.mean()), 2)
            profile["median_val"] = round(float(valid_numeric.median()), 2)
            profile["std_val"] = round(float(valid_numeric.std()), 2) if len(valid_numeric) > 1 else 0.0
            profile["variance_val"] = round(float(valid_numeric.var()), 2) if len(valid_numeric) > 1 else 0.0
            profile["q25"] = round(float(np.percentile(valid_numeric, 25)), 2)
            profile["q75"] = round(float(np.percentile(valid_numeric, 75)), 2)
            try:
                profile["skewness"] = round(float(stats.skew(valid_numeric)), 3)
                profile["kurtosis"] = round(float(stats.kurtosis(valid_numeric)), 3)
            except Exception:
                profile["skewness"] = 0.0
                profile["kurtosis"] = 0.0
                
            # Mode
            try:
                mode_res = stats.mode(valid_numeric, keepdims=False)
                profile["mode_val"] = round(float(mode_res.mode), 2)
            except Exception:
                profile["mode_val"] = None
        else:
            # Top categories
            val_counts = valid_s.astype(str).value_counts().head(8)
            profile["top_categories"] = [
                {"category": k, "count": int(v), "percentage": round(v / len(valid_s) * 100, 1) if len(valid_s) > 0 else 0}
                for k, v in val_counts.items()
            ]
            
        column_profiles.append(profile)
        
    return sanitize_json_dict({
        "row_count": total_rows,
        "column_count": total_cols,
        "total_cells": total_rows * total_cols,
        "columns": column_profiles
    })

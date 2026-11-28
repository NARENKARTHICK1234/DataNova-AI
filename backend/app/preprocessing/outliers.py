import numpy as np
import pandas as pd
from typing import Dict, Any, Tuple, List
from sklearn.ensemble import IsolationForest
from ..utils.helpers import sanitize_json_dict

def detect_outliers_column(df: pd.DataFrame, column: str, method: str = "iqr", 
                           iqr_multiplier: float = 1.5, z_threshold: float = 3.0, 
                           contamination: float = 0.03) -> Dict[str, Any]:
    if column not in df.columns:
        return {"error": f"Column '{column}' not found"}
        
    s = pd.to_numeric(df[column], errors='coerce').dropna()
    if len(s) == 0:
        return {"error": f"Column '{column}' has no valid numeric data"}
        
    values = s.values
    outlier_mask = np.zeros(len(s), dtype=bool)
    lower_bound = None
    upper_bound = None
    
    if method == "iqr":
        q25 = float(np.percentile(values, 25))
        q75 = float(np.percentile(values, 75))
        iqr = q75 - q25
        lower_bound = round(q25 - (iqr_multiplier * iqr), 2)
        upper_bound = round(q75 + (iqr_multiplier * iqr), 2)
        outlier_mask = (values < lower_bound) | (values > upper_bound)
        
    elif method == "zscore":
        mean = float(np.mean(values))
        std = float(np.std(values))
        if std == 0:
            outlier_mask = np.zeros(len(s), dtype=bool)
            lower_bound = mean
            upper_bound = mean
        else:
            z_scores = (values - mean) / std
            outlier_mask = np.abs(z_scores) > z_threshold
            lower_bound = round(mean - (z_threshold * std), 2)
            upper_bound = round(mean + (z_threshold * std), 2)
            
    elif method == "isolation_forest":
        iso = IsolationForest(contamination=min(0.2, max(0.005, contamination)), random_state=42)
        preds = iso.fit_predict(values.reshape(-1, 1))
        outlier_mask = preds == -1
        lower_bound = round(float(np.min(values[~outlier_mask])) if np.any(~outlier_mask) else 0.0, 2)
        upper_bound = round(float(np.max(values[~outlier_mask])) if np.any(~outlier_mask) else 0.0, 2)
        
    outlier_count = int(np.sum(outlier_mask))
    total_count = len(values)
    
    # Histogram distribution for visual inspection
    hist_counts, bin_edges = np.histogram(values, bins=15)
    bins_data = []
    for i in range(len(hist_counts)):
        b_min = round(float(bin_edges[i]), 1)
        b_max = round(float(bin_edges[i+1]), 1)
        bins_data.append({
            "bin": f"{b_min}-{b_max}",
            "count": int(hist_counts[i]),
            "is_outlier_bin": bool((b_max < (lower_bound or -1e9)) or (b_min > (upper_bound or 1e9)))
        })
        
    outlier_samples = [round(float(x), 2) for x in values[outlier_mask][:20]]
    
    return sanitize_json_dict({
        "column": column,
        "method": method,
        "total_records": total_count,
        "outlier_count": outlier_count,
        "outlier_percentage": round(outlier_count / total_count * 100, 2) if total_count > 0 else 0,
        "lower_bound": lower_bound,
        "upper_bound": upper_bound,
        "distribution_bins": bins_data,
        "sample_outliers": outlier_samples
    })

def handle_outliers(df: pd.DataFrame, column: str, action: str, 
                    method: str = "iqr", iqr_multiplier: float = 1.5, 
                    z_threshold: float = 3.0) -> Tuple[pd.DataFrame, int, str]:
    new_df = df.copy()
    if column not in new_df.columns:
        return new_df, 0, f"Column '{column}' not found"
        
    num_s = pd.to_numeric(new_df[column], errors='coerce')
    valid_mask = num_s.notna()
    values = num_s[valid_mask].values
    
    if len(values) == 0:
        return new_df, 0, f"No valid numbers in column '{column}'"
        
    if method == "iqr":
        q25 = np.percentile(values, 25)
        q75 = np.percentile(values, 75)
        iqr = q75 - q25
        low_bound = q25 - (iqr_multiplier * iqr)
        up_bound = q75 + (iqr_multiplier * iqr)
    else: # zscore
        mean = np.mean(values)
        std = np.std(values)
        low_bound = mean - (z_threshold * std) if std > 0 else mean
        up_bound = mean + (z_threshold * std) if std > 0 else mean
        
    is_outlier = (num_s < low_bound) | (num_s > up_bound)
    affected = int(is_outlier.sum())
    
    if action == "cap": # Winsorization / Capping
        new_df.loc[num_s < low_bound, column] = round(low_bound, 2)
        new_df.loc[num_s > up_bound, column] = round(up_bound, 2)
        desc = f"Capped {affected} outliers in '{column}' to range [{round(low_bound, 2)}, {round(up_bound, 2)}]"
    elif action == "remove":
        new_df = new_df[~is_outlier].reset_index(drop=True)
        desc = f"Removed {affected} outlier rows from '{column}'"
    elif action == "flag":
        new_df[f"{column}_is_outlier"] = is_outlier.astype(int)
        desc = f"Added flag column '{column}_is_outlier' marking {affected} outliers"
    else:
        return new_df, 0, f"Unsupported outlier action: {action}"
        
    return new_df, affected, desc

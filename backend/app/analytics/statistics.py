import numpy as np
import pandas as pd
from typing import Dict, Any, List
from scipy import stats
from ..utils.helpers import sanitize_json_dict

def calculate_detailed_statistics(df: pd.DataFrame) -> Dict[str, Any]:
    numeric_df = df.select_dtypes(include=[np.number])
    # Also coerce any columns that might have numeric contents
    for col in df.columns:
        if col not in numeric_df.columns:
            coerced = pd.to_numeric(df[col], errors='coerce')
            if coerced.notna().sum() > len(df) * 0.7:
                numeric_df[col] = coerced

    summary_stats = []
    for col in numeric_df.columns:
        s = numeric_df[col].dropna()
        if len(s) == 0:
            continue
        vals = s.values
        q25 = float(np.percentile(vals, 25))
        q50 = float(np.median(vals))
        q75 = float(np.percentile(vals, 75))
        iqr = q75 - q25
        
        summary_stats.append({
            "column": col,
            "count": int(len(vals)),
            "mean": round(float(np.mean(vals)), 2),
            "std": round(float(np.std(vals)), 2),
            "variance": round(float(np.var(vals)), 2),
            "min": round(float(np.min(vals)), 2),
            "q25": round(q25, 2),
            "median": round(q50, 2),
            "q75": round(q75, 2),
            "max": round(float(np.max(vals)), 2),
            "iqr": round(float(iqr), 2),
            "skewness": round(float(stats.skew(vals)), 3),
            "kurtosis": round(float(stats.kurtosis(vals)), 3)
        })
        
    # Correlation Matrix (Pearson & Spearman)
    corr_matrix = []
    spearman_matrix = []
    cols_included = list(numeric_df.columns[:10]) # Limit to top 10 numeric columns for clarity
    
    if len(cols_included) > 1:
        clean_num = numeric_df[cols_included].dropna()
        if len(clean_num) > 5:
            p_corr = clean_num.corr(method='pearson').round(3)
            s_corr = clean_num.corr(method='spearman').round(3)
            
            for c1 in cols_included:
                row_p = {"column": c1}
                row_s = {"column": c1}
                for c2 in cols_included:
                    row_p[c2] = float(p_corr.loc[c1, c2]) if not pd.isna(p_corr.loc[c1, c2]) else 0.0
                    row_s[c2] = float(s_corr.loc[c1, c2]) if not pd.isna(s_corr.loc[c1, c2]) else 0.0
                corr_matrix.append(row_p)
                spearman_matrix.append(row_s)
                
    return sanitize_json_dict({
        "summary_table": summary_stats,
        "numeric_columns": cols_included,
        "pearson_correlation": corr_matrix,
        "spearman_correlation": spearman_matrix
    })

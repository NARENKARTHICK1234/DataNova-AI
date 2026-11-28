import pandas as pd
import numpy as np
from typing import Dict, Any, Tuple, List
from ..utils.helpers import sanitize_json_dict

def analyze_duplicates(df: pd.DataFrame, subset_cols: List[str] = None) -> Dict[str, Any]:
    total_rows = len(df)
    subset = subset_cols if subset_cols and len(subset_cols) > 0 else None
    
    exact_dupe_mask = df.duplicated(subset=subset, keep=False)
    total_dupes = int(df.duplicated(subset=subset, keep='first').sum())
    dupe_groups_count = int(exact_dupe_mask.sum())
    
    # Extract duplicate group samples
    dupe_samples = []
    if dupe_groups_count > 0:
        dupe_df = df[exact_dupe_mask].sort_values(by=subset if subset else list(df.columns[:3]))
        # Take up to 20 representative rows
        sample_rows = dupe_df.head(20).to_dict(orient='records')
        dupe_samples = [sanitize_json_dict(r) for r in sample_rows]
        
    return sanitize_json_dict({
        "total_records": total_rows,
        "duplicate_count": total_dupes,
        "duplicate_percentage": round((total_dupes / total_rows * 100) if total_rows > 0 else 0, 2),
        "duplicate_group_records": dupe_groups_count,
        "columns_checked": subset or "ALL",
        "sample_duplicates": dupe_samples
    })

def remove_duplicates(df: pd.DataFrame, keep: str = "first", subset_cols: List[str] = None) -> Tuple[pd.DataFrame, int, str]:
    new_df = df.copy()
    subset = subset_cols if subset_cols and len(subset_cols) > 0 else None
    
    initial_count = len(new_df)
    new_df = new_df.drop_duplicates(subset=subset, keep=keep).reset_index(drop=True)
    removed_count = initial_count - len(new_df)
    
    desc = f"Removed {removed_count} duplicate rows (keep='{keep}', subset={subset or 'ALL'})"
    return new_df, removed_count, desc

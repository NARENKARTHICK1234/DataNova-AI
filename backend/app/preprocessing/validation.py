import pandas as pd
from typing import Dict, Any, List
from ..utils.helpers import sanitize_json_dict

def validate_dataframe(df: pd.DataFrame) -> Dict[str, Any]:
    issues = []
    
    # 1. Duplicate columns
    if len(df.columns) != len(set(df.columns)):
        issues.append({
            "type": "Duplicate Column Names",
            "severity": "CRITICAL",
            "message": "Dataset contains duplicate column names"
        })
        
    # 2. Entirely empty columns
    for col in df.columns:
        if df[col].isna().all():
            issues.append({
                "type": "All-Null Column",
                "severity": "HIGH",
                "message": f"Column '{col}' is completely empty"
            })
            
    # 3. Constant value columns
    for col in df.columns:
        if df[col].nunique() == 1:
            issues.append({
                "type": "Constant Column",
                "severity": "MEDIUM",
                "message": f"Column '{col}' has only 1 distinct value (zero variance)"
            })
            
    return sanitize_json_dict({
        "valid": len([i for i in issues if i["severity"] == "CRITICAL"]) == 0,
        "issue_count": len(issues),
        "issues": issues
    })

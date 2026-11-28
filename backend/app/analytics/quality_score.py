import numpy as np
import pandas as pd
from typing import Dict, Any
from ..utils.helpers import sanitize_json_dict, is_null_value

def calculate_data_quality_score(df: pd.DataFrame, custom_weights: Dict[str, float] = None) -> Dict[str, Any]:
    weights = custom_weights or {
        "completeness": 0.35,
        "uniqueness": 0.25,
        "validity": 0.25,
        "consistency": 0.15
    }
    
    total_cells = df.size
    total_rows = len(df)
    
    if total_rows == 0 or total_cells == 0:
        return {
            "overall_score": 0.0,
            "completeness_score": 0.0,
            "uniqueness_score": 0.0,
            "validity_score": 0.0,
            "consistency_score": 0.0,
            "total_records": 0,
            "clean_records": 0,
            "issues_detected": 0,
            "weights": weights,
            "details": {}
        }
        
    # 1. Completeness Score: Non-null applicable cells / Total cells
    null_cells = 0
    for col in df.columns:
        null_cells += df[col].apply(is_null_value).sum()
    completeness_score = max(0.0, min(100.0, ((total_cells - null_cells) / total_cells) * 100))
    
    # 2. Uniqueness Score: (Total rows - Duplicate rows) / Total rows
    duplicate_rows = df.duplicated().sum()
    uniqueness_score = max(0.0, min(100.0, ((total_rows - duplicate_rows) / total_rows) * 100))
    
    # 3. Validity Score: Checking standard constraints where applicable
    validity_checks = 0
    validity_fails = 0
    
    # Check numeric rating in [1, 5]
    if "customer_rating" in df.columns:
        ratings = pd.to_numeric(df["customer_rating"], errors='coerce')
        valid_ratings = ratings.dropna()
        validity_checks += len(valid_ratings)
        validity_fails += ((valid_ratings < 1.0) | (valid_ratings > 5.0)).sum()
        
    # Check customer age in [18, 100]
    if "customer_age" in df.columns:
        ages = pd.to_numeric(df["customer_age"], errors='coerce')
        valid_ages = ages.dropna()
        validity_checks += len(valid_ages)
        validity_fails += ((valid_ages < 18) | (valid_ages > 100)).sum()
        
    # Check discount in [0, 100]
    if "discount_percentage" in df.columns:
        discounts = pd.to_numeric(df["discount_percentage"], errors='coerce')
        valid_disc = discounts.dropna()
        validity_checks += len(valid_disc)
        validity_fails += ((valid_disc < 0.0) | (valid_disc > 100.0)).sum()
        
    # Check quantity > 0
    if "quantity" in df.columns:
        qtys = pd.to_numeric(df["quantity"], errors='coerce')
        valid_qtys = qtys.dropna()
        validity_checks += len(valid_qtys)
        validity_fails += (valid_qtys <= 0).sum()
        
    # Check delivery days >= 0 and <= 60
    if "delivery_days" in df.columns:
        deliv = pd.to_numeric(df["delivery_days"], errors='coerce')
        valid_deliv = deliv.dropna()
        validity_checks += len(valid_deliv)
        validity_fails += ((valid_deliv < 0) | (valid_deliv > 60)).sum()
        
    if validity_checks > 0:
        validity_score = max(0.0, min(100.0, ((validity_checks - validity_fails) / validity_checks) * 100))
    else:
        validity_score = 95.0 # Default if no domain constraints applicable
        
    # 4. Consistency Score: Whitespaces, casing, format consistency
    consistency_checks = 0
    consistency_fails = 0
    
    for col in df.select_dtypes(include=['object']).columns:
        s = df[col].dropna().astype(str)
        consistency_checks += len(s)
        # Check leading/trailing whitespace
        whitespace_count = s.str.match(r"^\s+|\s+$").sum()
        consistency_fails += whitespace_count
        
    if consistency_checks > 0:
        consistency_score = max(0.0, min(100.0, ((consistency_checks - consistency_fails) / consistency_checks) * 100))
    else:
        consistency_score = 100.0
        
    overall_score = (
        completeness_score * weights["completeness"] +
        uniqueness_score * weights["uniqueness"] +
        validity_score * weights["validity"] +
        consistency_score * weights["consistency"]
    )
    
    total_issues = int(null_cells + duplicate_rows + validity_fails + consistency_fails)
    clean_records_est = max(0, total_rows - int(duplicate_rows + (null_cells // max(1, len(df.columns)))))
    
    return sanitize_json_dict({
        "overall_score": round(overall_score, 1),
        "completeness_score": round(completeness_score, 1),
        "uniqueness_score": round(uniqueness_score, 1),
        "validity_score": round(validity_score, 1),
        "consistency_score": round(consistency_score, 1),
        "total_records": total_rows,
        "clean_records": clean_records_est,
        "issues_detected": total_issues,
        "weights": weights,
        "details": {
            "null_cells": int(null_cells),
            "duplicate_rows": int(duplicate_rows),
            "validity_fails": int(validity_fails),
            "consistency_fails": int(consistency_fails)
        }
    })

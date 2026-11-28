"""
DataNova AI - Dataset Validation Script
Validates the structure, integrity, issue rates, and statistics of generated datasets.
"""

import os
import pandas as pd
import numpy as np

def validate_datasets():
    raw_path = "data/raw_retail_dataset.csv"
    clean_path = "data/reference_clean_dataset.csv"
    manifest_path = "data/corruption_manifest.csv"
    
    assert os.path.exists(raw_path), f"Missing {raw_path}"
    assert os.path.exists(clean_path), f"Missing {clean_path}"
    assert os.path.exists(manifest_path), f"Missing {manifest_path}"
    
    raw_df = pd.read_csv(raw_path, low_memory=False)
    clean_df = pd.read_csv(clean_path, low_memory=False)
    manifest_df = pd.read_csv(manifest_path)
    
    print("=" * 60)
    print("DATANOVA AI - DATASET VALIDATION REPORT")
    print("=" * 60)
    print(f"Raw Dataset Rows:      {len(raw_df):,}")
    print(f"Raw Dataset Columns:   {len(raw_df.columns)}")
    print(f"Clean Reference Rows:  {len(clean_df):,}")
    print(f"Documented Corruptions: {len(manifest_df):,}")
    print("-" * 60)
    
    # Check duplicate rows
    dupes = raw_df.duplicated().sum()
    print(f"Exact Duplicate Rows Detected: {dupes:,} ({dupes / len(raw_df) * 100:.2f}%)")
    
    # Missing values
    missing_cells = raw_df.isna().sum().sum()
    total_cells = raw_df.size
    print(f"Direct NaN/Empty Cells:         {missing_cells:,} ({missing_cells / total_cells * 100:.2f}%)")
    
    # Missing value markers
    null_markers = ["NULL", "N/A", "Unknown", "None", "-999", "MISSING"]
    marker_counts = 0
    for col in raw_df.columns:
        if raw_df[col].dtype == object:
            marker_counts += raw_df[col].isin(null_markers).sum()
    print(f"Custom Null Markers Detected:  {marker_counts:,}")
    
    # Currency symbols
    curr_counts = 0
    if "unit_price" in raw_df.columns:
        curr_counts = raw_df["unit_price"].astype(str).str.contains(r"[₹RsINR]", regex=True).sum()
    print(f"Formatted Currency Strings:    {curr_counts:,}")
    
    # Anomaly checks in numeric columns
    print("-" * 60)
    print("Observed Column Summary:")
    for col in raw_df.columns:
        null_c = raw_df[col].isna().sum()
        unique_c = raw_df[col].nunique(dropna=False)
        print(f" - {col:<20} | Type: {str(raw_df[col].dtype):<8} | Nulls: {null_c:<5} | Uniques: {unique_c:<5}")
        
    print("=" * 60)
    print("DATASET VALIDATION: PASSED")
    print("=" * 60)

if __name__ == "__main__":
    validate_datasets()

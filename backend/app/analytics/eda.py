import numpy as np
import pandas as pd
from typing import Dict, Any, List
from ..utils.helpers import sanitize_json_dict

def generate_eda_payload(df: pd.DataFrame) -> Dict[str, Any]:
    # 1. Numerical distributions (downsampled for Recharts / Plotly)
    num_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    cat_cols = df.select_dtypes(include=['object', 'category']).columns.tolist()
    
    distributions = {}
    for col in num_cols[:6]: # Top 6 numeric columns
        s = df[col].dropna()
        if len(s) > 10:
            counts, bin_edges = np.histogram(s, bins=12)
            bins_list = []
            for i in range(len(counts)):
                bins_list.append({
                    "range": f"{round(bin_edges[i], 1)} - {round(bin_edges[i+1], 1)}",
                    "count": int(counts[i])
                })
            distributions[col] = bins_list
            
    # 2. Categorical breakdowns
    categoricals = {}
    for col in cat_cols[:6]:
        vc = df[col].dropna().value_counts().head(8)
        categoricals[col] = [{"name": str(k), "value": int(v)} for k, v in vc.items()]
        
    # 3. Bivariate Relationships (e.g. Sales by Category, Rating by Category)
    bivariate = []
    if "product_category" in df.columns and "sales_amount" in df.columns:
        temp = df.copy()
        temp["sales_amount"] = pd.to_numeric(temp["sales_amount"], errors='coerce')
        grouped = temp.groupby("product_category")["sales_amount"].agg(["mean", "sum", "count"]).reset_index()
        for _, row in grouped.iterrows():
            bivariate.append({
                "category": str(row["product_category"]),
                "avg_sales": round(float(row["mean"]), 2) if not pd.isna(row["mean"]) else 0,
                "total_sales": round(float(row["sum"]), 2) if not pd.isna(row["sum"]) else 0,
                "order_count": int(row["count"])
            })
            
    # 4. Time series trend (if date column exists)
    time_series = []
    date_col = next((c for c in df.columns if "date" in c.lower()), None)
    if date_col and "sales_amount" in df.columns:
        temp = df.copy()
        temp["parsed_dt"] = pd.to_datetime(temp[date_col], errors='coerce')
        temp["sales_amt"] = pd.to_numeric(temp["sales_amount"], errors='coerce')
        valid_ts = temp.dropna(subset=["parsed_dt", "sales_amt"])
        if len(valid_ts) > 0:
            monthly = valid_ts.set_index("parsed_dt").resample("ME")["sales_amt"].agg(["sum", "count"]).reset_index()
            for _, r in monthly.iterrows():
                time_series.append({
                    "month": r["parsed_dt"].strftime("%Y-%m"),
                    "revenue": round(float(r["sum"]), 2),
                    "orders": int(r["count"])
                })
                
    # 5. Scatter sample (e.g. Quantity vs Sales Amount)
    scatter_sample = []
    if "quantity" in df.columns and "sales_amount" in df.columns:
        temp = df[["quantity", "sales_amount"]].dropna().copy()
        temp["quantity"] = pd.to_numeric(temp["quantity"], errors='coerce')
        temp["sales_amount"] = pd.to_numeric(temp["sales_amount"], errors='coerce')
        sample = temp.dropna().head(100)
        for _, r in sample.iterrows():
            scatter_sample.append({
                "x": float(r["quantity"]),
                "y": float(r["sales_amount"])
            })

    return sanitize_json_dict({
        "numeric_columns": num_cols,
        "categorical_columns": cat_cols,
        "distributions": distributions,
        "categoricals": categoricals,
        "bivariate_category_sales": bivariate,
        "time_series_revenue": time_series,
        "scatter_sample": scatter_sample
    })

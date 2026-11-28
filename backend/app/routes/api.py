import io
import os
import pandas as pd
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, HTTPException, UploadFile, File, Form, Query, Response
from fastapi.responses import StreamingResponse

from ..services.dataset_store import store
from ..schemas.dataset_schemas import (
    CleanOperationRequest, OutlierDetectionRequest, TransformRequest
)
from ..analytics.profiling import profile_dataset
from ..analytics.quality_score import calculate_data_quality_score
from ..analytics.statistics import calculate_detailed_statistics
from ..analytics.eda import generate_eda_payload
from ..insights.storytelling import generate_smart_insights
from ..preprocessing.missing_values import analyze_missing_values, handle_missing_values
from ..preprocessing.duplicates import analyze_duplicates, remove_duplicates
from ..preprocessing.outliers import detect_outliers_column, handle_outliers
from ..preprocessing.transformations import transform_column
from ..visualization.matplotlib_charts import (
    generate_missing_heatmap_png, generate_correlation_heatmap_png,
    generate_distribution_hist_png, generate_box_plot_png
)
from ..reports.pdf_generator import build_pdf_report
from ..utils.helpers import sanitize_json_dict

router = APIRouter(prefix="/api")

@router.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "DataNova AI",
        "version": "2.0.0",
        "company": "THIRANX",
        "internship_task": "Task 1 - Data Cleaning & Visualization"
    }

@router.get("/overview")
def get_global_overview():
    datasets = store.list_datasets()
    total_datasets = len(datasets)
    active_dataset = datasets[0] if total_datasets > 0 else None
    
    stats_payload = {
        "total_datasets": total_datasets,
        "active_dataset": active_dataset,
        "datasets": datasets
    }
    
    if active_dataset:
        ds = store.get_dataset(active_dataset["dataset_id"])
        if ds:
            raw_qs = calculate_data_quality_score(ds.original_df)
            curr_qs = calculate_data_quality_score(ds.current_df)
            stats_payload["quality"] = {
                "raw_score": raw_qs["overall_score"],
                "current_score": curr_qs["overall_score"],
                "completeness": curr_qs["completeness_score"],
                "uniqueness": curr_qs["uniqueness_score"],
                "validity": curr_qs["validity_score"],
                "consistency": curr_qs["consistency_score"],
                "total_records": len(ds.current_df),
                "total_columns": len(ds.current_df.columns),
                "cleaning_operations": len(ds.history_log)
            }
    return stats_payload

# Dataset Management Routes
@router.get("/datasets")
def list_datasets():
    return store.list_datasets()

@router.post("/datasets/upload")
async def upload_dataset(file: UploadFile = File(...)):
    filename = file.filename
    content = await file.read()
    
    try:
        if filename.endswith(".csv"):
            df = pd.read_csv(io.BytesIO(content), low_memory=False)
        elif filename.endswith((".xls", ".xlsx")):
            df = pd.read_excel(io.BytesIO(content))
        elif filename.endswith(".json"):
            df = pd.read_json(io.BytesIO(content))
        else:
            raise HTTPException(status_code=400, detail="Unsupported file format. Please upload CSV, Excel, or JSON.")
            
        dataset_id = store.add_dataset(name=filename, df=df, is_sample=False)
        return {
            "message": "Dataset uploaded successfully",
            "dataset_id": dataset_id,
            "name": filename,
            "rows": len(df),
            "columns": len(df.columns)
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to parse uploaded file: {str(e)}")

@router.post("/datasets/sample")
def reload_sample():
    raw_path = "data/raw_retail_dataset.csv"
    if not os.path.exists(raw_path):
        raise HTTPException(status_code=404, detail="Sample dataset file not found")
    df = pd.read_csv(raw_path, low_memory=False)
    d_id = store.add_dataset("Indian Retail Transactions (Sample)", df, is_sample=True)
    return {"message": "Sample dataset loaded successfully", "dataset_id": d_id}

@router.delete("/datasets/{dataset_id}")
def delete_dataset(dataset_id: str):
    success = store.remove_dataset(dataset_id)
    if not success:
        raise HTTPException(status_code=404, detail="Dataset not found")
    return {"message": "Dataset deleted successfully"}

# Preview and Profiling
@router.get("/datasets/{dataset_id}/preview")
def preview_dataset(dataset_id: str, page: int = Query(1, ge=1), page_size: int = Query(50, ge=1, le=200), version: str = Query("current")):
    ds = store.get_dataset(dataset_id)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")
        
    df = ds.original_df if version == "raw" else ds.current_df
    total_rows = len(df)
    start_idx = (page - 1) * page_size
    end_idx = min(start_idx + page_size, total_rows)
    
    sliced = df.iloc[start_idx:end_idx]
    records = sliced.to_dict(orient="records")
    clean_records = [sanitize_json_dict(r) for r in records]
    
    return {
        "dataset_id": dataset_id,
        "name": ds.name,
        "version_id": 0 if version == "raw" else ds.current_version_id,
        "total_rows": total_rows,
        "total_columns": len(df.columns),
        "columns": list(df.columns),
        "page": page,
        "page_size": page_size,
        "total_pages": (total_rows + page_size - 1) // page_size,
        "data": clean_records
    }

@router.get("/datasets/{dataset_id}/profile")
def get_dataset_profile(dataset_id: str, version: str = Query("current")):
    ds = store.get_dataset(dataset_id)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")
    df = ds.original_df if version == "raw" else ds.current_df
    return profile_dataset(df)

@router.get("/datasets/{dataset_id}/quality")
def get_dataset_quality(dataset_id: str):
    ds = store.get_dataset(dataset_id)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")
    raw_qs = calculate_data_quality_score(ds.original_df)
    current_qs = calculate_data_quality_score(ds.current_df)
    return {
        "raw_quality": raw_qs,
        "current_quality": current_qs,
        "version_id": ds.current_version_id
    }

# Missing Values
@router.get("/datasets/{dataset_id}/missing-values")
def get_missing_values(dataset_id: str):
    ds = store.get_dataset(dataset_id)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")
    return analyze_missing_values(ds.current_df)

@router.post("/datasets/{dataset_id}/missing-values/clean")
def clean_missing_values_endpoint(dataset_id: str, req: CleanOperationRequest):
    ds = store.get_dataset(dataset_id)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")
        
    new_df, affected, desc = handle_missing_values(ds.current_df, req.column, req.method, req.params)
    v_id = ds.commit_version(new_df, description=desc, log_data={
        "operation_type": "missing_value_handling",
        "column": req.column,
        "method": req.method,
        "affected_rows": affected
    })
    return {"message": desc, "new_version_id": v_id, "affected_rows": affected}

# Duplicates
@router.get("/datasets/{dataset_id}/duplicates")
def get_duplicates(dataset_id: str, subset: Optional[str] = None):
    ds = store.get_dataset(dataset_id)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")
    cols = [c.strip() for c in subset.split(",")] if subset else None
    return analyze_duplicates(ds.current_df, subset_cols=cols)

@router.post("/datasets/{dataset_id}/duplicates/remove")
def remove_duplicates_endpoint(dataset_id: str, keep: str = Query("first"), subset: Optional[str] = None):
    ds = store.get_dataset(dataset_id)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")
    cols = [c.strip() for c in subset.split(",")] if subset else None
    new_df, count, desc = remove_duplicates(ds.current_df, keep=keep, subset_cols=cols)
    v_id = ds.commit_version(new_df, description=desc, log_data={
        "operation_type": "duplicate_removal",
        "keep": keep,
        "affected_rows": count
    })
    return {"message": desc, "new_version_id": v_id, "removed_rows": count}

# Outliers
@router.post("/datasets/{dataset_id}/outliers/detect")
def detect_outliers_endpoint(dataset_id: str, req: OutlierDetectionRequest):
    ds = store.get_dataset(dataset_id)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")
    return detect_outliers_column(
        ds.current_df, req.column, method=req.method,
        iqr_multiplier=req.iqr_multiplier, z_threshold=req.z_threshold,
        contamination=req.contamination
    )

@router.post("/datasets/{dataset_id}/outliers/handle")
def handle_outliers_endpoint(dataset_id: str, column: str = Query(...), action: str = Query("cap"), method: str = Query("iqr")):
    ds = store.get_dataset(dataset_id)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")
    new_df, affected, desc = handle_outliers(ds.current_df, column, action=action, method=method)
    v_id = ds.commit_version(new_df, description=desc, log_data={
        "operation_type": "outlier_handling",
        "column": column,
        "action": action,
        "method": method,
        "affected_rows": affected
    })
    return {"message": desc, "new_version_id": v_id, "affected_rows": affected}

# Transformations
@router.post("/datasets/{dataset_id}/transform")
def transform_column_endpoint(dataset_id: str, req: TransformRequest):
    ds = store.get_dataset(dataset_id)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")
    new_df, affected, desc = transform_column(ds.current_df, req.column, req.action, req.params)
    v_id = ds.commit_version(new_df, description=desc, log_data={
        "operation_type": "transformation",
        "column": req.column,
        "action": req.action,
        "affected_rows": affected
    })
    return {"message": desc, "new_version_id": v_id, "affected_rows": affected}

# Versioning: Undo / Redo / Reset / History
@router.post("/datasets/{dataset_id}/undo")
def undo_dataset(dataset_id: str):
    ds = store.get_dataset(dataset_id)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")
    res = ds.undo()
    if res is None:
        raise HTTPException(status_code=400, detail="Cannot undo: at earliest version")
    return {"message": "Undo successful", "current_version_id": ds.current_version_id}

@router.post("/datasets/{dataset_id}/redo")
def redo_dataset(dataset_id: str):
    ds = store.get_dataset(dataset_id)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")
    res = ds.redo()
    if res is None:
        raise HTTPException(status_code=400, detail="Cannot redo: at latest version")
    return {"message": "Redo successful", "current_version_id": ds.current_version_id}

@router.post("/datasets/{dataset_id}/reset")
def reset_dataset(dataset_id: str):
    ds = store.get_dataset(dataset_id)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")
    ds.reset()
    return {"message": "Dataset reset to raw initial version", "current_version_id": 0}

@router.get("/datasets/{dataset_id}/history")
def get_cleaning_history(dataset_id: str):
    ds = store.get_dataset(dataset_id)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")
    return {
        "dataset_id": dataset_id,
        "current_version_id": ds.current_version_id,
        "total_versions": len(ds.versions),
        "history": ds.history_log
    }

# Statistical Analysis & EDA
@router.get("/datasets/{dataset_id}/statistics")
def get_statistics(dataset_id: str, version: str = Query("current")):
    ds = store.get_dataset(dataset_id)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")
    df = ds.original_df if version == "raw" else ds.current_df
    return calculate_detailed_statistics(df)

@router.get("/datasets/{dataset_id}/eda")
def get_eda(dataset_id: str, version: str = Query("current")):
    ds = store.get_dataset(dataset_id)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")
    df = ds.original_df if version == "raw" else ds.current_df
    return generate_eda_payload(df)

# Smart Insights
@router.get("/datasets/{dataset_id}/insights")
def get_insights(dataset_id: str):
    ds = store.get_dataset(dataset_id)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")
    return generate_smart_insights(ds.current_df)

# Quality Comparison
@router.get("/datasets/{dataset_id}/comparison")
def get_comparison(dataset_id: str):
    ds = store.get_dataset(dataset_id)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")
    raw_qs = calculate_data_quality_score(ds.original_df)
    clean_qs = calculate_data_quality_score(ds.current_df)
    
    return {
        "raw_rows": len(ds.original_df),
        "cleaned_rows": len(ds.current_df),
        "raw_quality": raw_qs,
        "cleaned_quality": clean_qs,
        "operations_count": len(ds.history_log),
        "operations": ds.history_log
    }

# Matplotlib & Seaborn Chart Image Generation
@router.get("/visualizations/chart-image")
def get_chart_image(dataset_id: str, chart_type: str = Query("heatmap"), column: Optional[str] = None):
    ds = store.get_dataset(dataset_id)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")
        
    df = ds.current_df
    if chart_type == "missing_heatmap":
        png_data = generate_missing_heatmap_png(df)
    elif chart_type == "correlation":
        png_data = generate_correlation_heatmap_png(df)
    elif chart_type == "distribution":
        png_data = generate_distribution_hist_png(df, column or "sales_amount")
    elif chart_type == "boxplot":
        png_data = generate_box_plot_png(df, column or "sales_amount")
    else:
        png_data = generate_correlation_heatmap_png(df)
        
    return Response(content=png_data, media_type="image/png")

# Data Export
@router.get("/datasets/{dataset_id}/export")
def export_dataset(dataset_id: str, format: str = Query("csv"), version: str = Query("current")):
    ds = store.get_dataset(dataset_id)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")
        
    df = ds.original_df if version == "raw" else ds.current_df
    
    if format == "csv":
        csv_str = df.to_csv(index=False)
        return StreamingResponse(
            io.StringIO(csv_str),
            media_type="text/csv",
            headers={"Content-Disposition": f"attachment; filename={ds.name}_{version}.csv"}
        )
    elif format == "excel":
        buf = io.BytesIO()
        df.to_excel(buf, index=False)
        buf.seek(0)
        return StreamingResponse(
            buf,
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={"Content-Disposition": f"attachment; filename={ds.name}_{version}.xlsx"}
        )
    elif format == "json":
        json_str = df.to_json(orient="records", indent=2)
        return StreamingResponse(
            io.StringIO(json_str),
            media_type="application/json",
            headers={"Content-Disposition": f"attachment; filename={ds.name}_{version}.json"}
        )
    else:
        raise HTTPException(status_code=400, detail="Unsupported export format. Choose csv, excel, or json.")

# Reports
@router.post("/reports/generate")
def generate_report(dataset_id: str = Query(...)):
    ds = store.get_dataset(dataset_id)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")
        
    pdf_bytes = build_pdf_report(
        raw_df=ds.original_df,
        cleaned_df=ds.current_df,
        metadata={"name": ds.name, "created_at": ds.created_at}
    )
    
    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=DataNova_AI_Report_{dataset_id}.pdf"}
    )

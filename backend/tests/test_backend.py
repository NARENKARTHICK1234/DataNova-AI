import pytest
from fastapi.testclient import TestClient
from backend.app.main import app
from backend.app.services.dataset_store import store

client = TestClient(app)

def test_health_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["service"] == "DataNova AI"

def test_overview_endpoint():
    response = client.get("/api/overview")
    assert response.status_code == 200
    data = response.json()
    assert "total_datasets" in data
    assert data["total_datasets"] >= 1

def test_dataset_preview():
    datasets = client.get("/api/datasets").json()
    assert len(datasets) > 0
    d_id = datasets[0]["dataset_id"]
    
    resp = client.get(f"/api/datasets/{d_id}/preview")
    assert resp.status_code == 200
    preview = resp.json()
    assert preview["total_rows"] > 10000
    assert len(preview["data"]) > 0

def test_missing_values_and_clean():
    datasets = client.get("/api/datasets").json()
    d_id = datasets[0]["dataset_id"]
    
    # Missing values analysis
    resp = client.get(f"/api/datasets/{d_id}/missing-values")
    assert resp.status_code == 200
    data = resp.json()
    assert data["total_missing_cells"] > 0
    
    # Clean a column (e.g. customer_age with median)
    clean_resp = client.post(f"/api/datasets/{d_id}/missing-values/clean", json={
        "operation_type": "impute_missing",
        "column": "customer_age",
        "method": "median"
    })
    assert clean_resp.status_code == 200
    assert clean_resp.json()["new_version_id"] >= 1

def test_duplicate_analysis():
    datasets = client.get("/api/datasets").json()
    d_id = datasets[0]["dataset_id"]
    resp = client.get(f"/api/datasets/{d_id}/duplicates")
    assert resp.status_code == 200
    data = resp.json()
    assert data["duplicate_count"] > 0

def test_outlier_detection():
    datasets = client.get("/api/datasets").json()
    d_id = datasets[0]["dataset_id"]
    resp = client.post(f"/api/datasets/{d_id}/outliers/detect", json={
        "column": "sales_amount",
        "method": "iqr",
        "iqr_multiplier": 1.5
    })
    assert resp.status_code == 200
    data = resp.json()
    assert data["outlier_count"] >= 0

def test_smart_insights():
    datasets = client.get("/api/datasets").json()
    d_id = datasets[0]["dataset_id"]
    resp = client.get(f"/api/datasets/{d_id}/insights")
    assert resp.status_code == 200
    data = resp.json()
    assert data["total_insights"] > 0
    assert "storytelling" in data

def test_quality_comparison():
    datasets = client.get("/api/datasets").json()
    d_id = datasets[0]["dataset_id"]
    resp = client.get(f"/api/datasets/{d_id}/comparison")
    assert resp.status_code == 200
    data = resp.json()
    assert "raw_quality" in data
    assert "cleaned_quality" in data

def test_report_generation():
    datasets = client.get("/api/datasets").json()
    d_id = datasets[0]["dataset_id"]
    resp = client.post(f"/api/reports/generate?dataset_id={d_id}")
    assert resp.status_code == 200
    assert resp.headers["content-type"] == "application/pdf"
    assert len(resp.content) > 1000

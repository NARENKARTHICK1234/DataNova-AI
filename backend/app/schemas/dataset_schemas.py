from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field

class DatasetMeta(BaseModel):
    dataset_id: str
    name: str
    row_count: int
    column_count: int
    file_size_bytes: int
    created_at: str
    version_id: int
    is_sample: bool = False
    has_cleaned_version: bool = False

class ColumnProfile(BaseModel):
    name: str
    dtype: str
    inferred_type: str
    total_count: int
    null_count: int
    null_percentage: float
    unique_count: int
    sample_values: List[Any] = []
    # Numeric stats
    min_val: Optional[float] = None
    max_val: Optional[float] = None
    mean_val: Optional[float] = None
    median_val: Optional[float] = None
    mode_val: Optional[Any] = None
    std_val: Optional[float] = None
    variance_val: Optional[float] = None
    skewness: Optional[float] = None
    kurtosis: Optional[float] = None
    q25: Optional[float] = None
    q75: Optional[float] = None
    # Categorical stats
    top_categories: Optional[List[Dict[str, Any]]] = None

class DataQualityScore(BaseModel):
    overall_score: float
    completeness_score: float
    uniqueness_score: float
    validity_score: float
    consistency_score: float
    total_records: int
    clean_records: int
    issues_detected: int
    weights: Dict[str, float]
    details: Dict[str, Any]

class CleanOperationRequest(BaseModel):
    operation_type: str # 'impute_missing', 'remove_missing', 'remove_duplicates', 'handle_outliers', 'transform_column'
    column: Optional[str] = None
    method: Optional[str] = None
    params: Dict[str, Any] = Field(default_factory=dict)

class CleanOperationResult(BaseModel):
    operation_id: str
    operation_type: str
    affected_rows: int
    affected_columns: List[str]
    description: str
    new_version_id: int
    timestamp: str

class OutlierDetectionRequest(BaseModel):
    column: str
    method: str = "iqr" # "iqr", "zscore", "isolation_forest"
    iqr_multiplier: float = 1.5
    z_threshold: float = 3.0
    contamination: float = 0.03

class TransformRequest(BaseModel):
    column: str
    action: str # "parse_date", "clean_currency", "trim_whitespace", "lowercase", "uppercase", "titlecase", "scale_minmax", "scale_zscore", "one_hot", "impute_custom"
    params: Dict[str, Any] = Field(default_factory=dict)

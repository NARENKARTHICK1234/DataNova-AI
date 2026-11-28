export interface DatasetMeta {
  dataset_id: string;
  name: string;
  row_count: number;
  column_count: number;
  current_version_id: number;
  total_versions: number;
  is_sample: boolean;
  created_at: string;
  has_cleaned_version: boolean;
}

export interface ColumnProfile {
  name: string;
  dtype: string;
  inferred_type: string;
  total_count: number;
  null_count: number;
  null_percentage: number;
  unique_count: number;
  sample_values: string[];
  min_val?: number;
  max_val?: number;
  mean_val?: number;
  median_val?: number;
  mode_val?: any;
  std_val?: number;
  variance_val?: number;
  skewness?: number;
  kurtosis?: number;
  q25?: number;
  q75?: number;
  top_categories?: { category: string; count: number; percentage: number }[];
}

export interface DataQualityScore {
  overall_score: number;
  completeness_score: number;
  uniqueness_score: number;
  validity_score: number;
  consistency_score: number;
  total_records: number;
  clean_records: number;
  issues_detected: number;
  weights: Record<string, number>;
  details: {
    null_cells: number;
    duplicate_rows: number;
    validity_fails: number;
    consistency_fails: number;
  };
}

export interface CleaningOperationLog {
  operation_id: string;
  version_id: number;
  description: string;
  timestamp: string;
  operation_type?: string;
  column?: string;
  method?: string;
  action?: string;
  affected_rows?: number;
}

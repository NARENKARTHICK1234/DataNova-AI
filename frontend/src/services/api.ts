import { DatasetMeta, ColumnProfile, DataQualityScore, CleaningOperationLog } from '../types';

const BASE_URL = '/api';

export const api = {
  // Health & Overview
  getHealth: async () => {
    const res = await fetch(`${BASE_URL}/health`);
    return res.json();
  },
  getOverview: async () => {
    const res = await fetch(`${BASE_URL}/overview`);
    return res.json();
  },

  // Datasets
  getDatasets: async (): Promise<DatasetMeta[]> => {
    const res = await fetch(`${BASE_URL}/datasets`);
    return res.json();
  },
  uploadDataset: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${BASE_URL}/datasets/upload`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Upload failed');
    }
    return res.json();
  },
  loadSampleDataset: async () => {
    const res = await fetch(`${BASE_URL}/datasets/sample`, { method: 'POST' });
    return res.json();
  },
  deleteDataset: async (datasetId: string) => {
    const res = await fetch(`${BASE_URL}/datasets/${datasetId}`, { method: 'DELETE' });
    return res.json();
  },

  // Preview & Profile
  getPreview: async (datasetId: string, page = 1, pageSize = 50, version = 'current') => {
    const res = await fetch(`${BASE_URL}/datasets/${datasetId}/preview?page=${page}&page_size=${pageSize}&version=${version}`);
    return res.json();
  },
  getProfile: async (datasetId: string, version = 'current') => {
    const res = await fetch(`${BASE_URL}/datasets/${datasetId}/profile?version=${version}`);
    return res.json();
  },
  getQuality: async (datasetId: string) => {
    const res = await fetch(`${BASE_URL}/datasets/${datasetId}/quality`);
    return res.json();
  },

  // Preprocessing
  getMissingValues: async (datasetId: string) => {
    const res = await fetch(`${BASE_URL}/datasets/${datasetId}/missing-values`);
    return res.json();
  },
  cleanMissingValues: async (datasetId: string, column: string, method: string, params: any = {}) => {
    const res = await fetch(`${BASE_URL}/datasets/${datasetId}/missing-values/clean`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ operation_type: 'impute_missing', column, method, params }),
    });
    return res.json();
  },
  getDuplicates: async (datasetId: string, subset?: string) => {
    const q = subset ? `?subset=${encodeURIComponent(subset)}` : '';
    const res = await fetch(`${BASE_URL}/datasets/${datasetId}/duplicates${q}`);
    return res.json();
  },
  removeDuplicates: async (datasetId: string, keep = 'first', subset?: string) => {
    const params = new URLSearchParams({ keep });
    if (subset) params.append('subset', subset);
    const res = await fetch(`${BASE_URL}/datasets/${datasetId}/duplicates/remove?${params.toString()}`, {
      method: 'POST',
    });
    return res.json();
  },
  detectOutliers: async (datasetId: string, column: string, method = 'iqr', iqrMultiplier = 1.5, zThreshold = 3.0, contamination = 0.03) => {
    const res = await fetch(`${BASE_URL}/datasets/${datasetId}/outliers/detect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ column, method, iqr_multiplier: iqrMultiplier, z_threshold: zThreshold, contamination }),
    });
    return res.json();
  },
  handleOutliers: async (datasetId: string, column: string, action = 'cap', method = 'iqr') => {
    const params = new URLSearchParams({ column, action, method });
    const res = await fetch(`${BASE_URL}/datasets/${datasetId}/outliers/handle?${params.toString()}`, {
      method: 'POST',
    });
    return res.json();
  },
  transformColumn: async (datasetId: string, column: string, action: string, params: any = {}) => {
    const res = await fetch(`${BASE_URL}/datasets/${datasetId}/transform`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ column, action, params }),
    });
    return res.json();
  },

  // Version Control
  undo: async (datasetId: string) => {
    const res = await fetch(`${BASE_URL}/datasets/${datasetId}/undo`, { method: 'POST' });
    return res.json();
  },
  redo: async (datasetId: string) => {
    const res = await fetch(`${BASE_URL}/datasets/${datasetId}/redo`, { method: 'POST' });
    return res.json();
  },
  reset: async (datasetId: string) => {
    const res = await fetch(`${BASE_URL}/datasets/${datasetId}/reset`, { method: 'POST' });
    return res.json();
  },
  getHistory: async (datasetId: string) => {
    const res = await fetch(`${BASE_URL}/datasets/${datasetId}/history`);
    return res.json();
  },

  // Statistics & EDA
  getStatistics: async (datasetId: string, version = 'current') => {
    const res = await fetch(`${BASE_URL}/datasets/${datasetId}/statistics?version=${version}`);
    return res.json();
  },
  getEDA: async (datasetId: string, version = 'current') => {
    const res = await fetch(`${BASE_URL}/datasets/${datasetId}/eda?version=${version}`);
    return res.json();
  },

  // Insights & Comparison
  getInsights: async (datasetId: string) => {
    const res = await fetch(`${BASE_URL}/datasets/${datasetId}/insights`);
    return res.json();
  },
  getComparison: async (datasetId: string) => {
    const res = await fetch(`${BASE_URL}/datasets/${datasetId}/comparison`);
    return res.json();
  },

  // Export URLs
  getExportUrl: (datasetId: string, format = 'csv', version = 'current') => {
    return `${BASE_URL}/datasets/${datasetId}/export?format=${format}&version=${version}`;
  },
  getReportPdfUrl: (datasetId: string) => {
    return `${BASE_URL}/reports/generate?dataset_id=${datasetId}`;
  },
  getChartImageUrl: (datasetId: string, chartType: string, column?: string) => {
    const q = column ? `&column=${encodeURIComponent(column)}` : '';
    return `${BASE_URL}/visualizations/chart-image?dataset_id=${datasetId}&chart_type=${chartType}${q}`;
  }
};

import React, { useState, useEffect } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import { DataTable } from '../components/DataTable';
import { KPICard } from '../components/KPICard';
import {
  UploadCloud,
  FileSpreadsheet,
  Download,
  Trash2,
  RefreshCw,
  Database,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export const Datasets: React.FC = () => {
  const { datasets, activeDatasetId, setActiveDatasetId, refreshDatasets, activeDataset, viewVersion } = useDataset();
  const [previewData, setPreviewData] = useState<any>(null);
  const [page, setPage] = useState<number>(1);
  const [uploading, setUploading] = useState<boolean>(false);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const fetchPreview = async (id: string, pg: number) => {
    try {
      const data = await api.getPreview(id, pg, 50, viewVersion);
      setPreviewData(data);
    } catch (err) {
      console.error('Failed to fetch preview:', err);
    }
  };

  useEffect(() => {
    if (activeDatasetId) {
      fetchPreview(activeDatasetId, page);
    }
  }, [activeDatasetId, page, viewVersion]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      setUploadError(null);
      const res = await api.uploadDataset(file);
      setUploadSuccess(`Successfully uploaded ${res.name} (${res.rows.toLocaleString()} rows)`);
      await refreshDatasets();
      setActiveDatasetId(res.dataset_id);
    } catch (err: any) {
      setUploadError(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleLoadSample = async () => {
    try {
      await api.loadSampleDataset();
      await refreshDatasets();
      setUploadSuccess('Sample retail dataset reloaded!');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Ingestion & Source Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload Zone */}
        <div className="lg:col-span-2 glass-panel rounded-2xl p-6 border border-[#7C3AED]/25 flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-bold font-display text-white">Upload Dataset</h2>
            <p className="text-xs text-[#94A3B8] mt-1">
              Supports CSV, Excel (.xlsx/.xls), and JSON. Automatic data type inference and structural validation.
            </p>
          </div>

          <label className="mt-4 border-2 border-dashed border-[#7C3AED]/30 hover:border-[#22D3EE]/50 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer bg-[#0B1020]/40 transition-all">
            <UploadCloud size={40} className="text-[#22D3EE] mb-2 animate-bounce" />
            <span className="text-sm font-semibold text-white">Click to browse or drag and drop file</span>
            <span className="text-xs text-[#94A3B8] mt-1">CSV, Excel, JSON up to 50MB</span>
            <input type="file" accept=".csv, .xlsx, .xls, .json" onChange={handleFileUpload} className="hidden" />
          </label>

          {uploading && <div className="text-xs text-[#22D3EE] mt-2">Uploading and parsing dataset...</div>}
          {uploadSuccess && (
            <div className="flex items-center gap-2 text-xs text-[#10B981] mt-2 bg-[#10B981]/10 p-2 rounded-lg border border-[#10B981]/30">
              <CheckCircle2 size={14} />
              <span>{uploadSuccess}</span>
            </div>
          )}
          {uploadError && (
            <div className="flex items-center gap-2 text-xs text-[#F43F5E] mt-2 bg-[#F43F5E]/10 p-2 rounded-lg border border-[#F43F5E]/30">
              <AlertCircle size={14} />
              <span>{uploadError}</span>
            </div>
          )}
        </div>

        {/* Quick Sample Action */}
        <div className="glass-panel rounded-2xl p-6 border border-[#7C3AED]/25 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold font-display text-white">Synthetic Benchmark Data</h3>
            <p className="text-xs text-[#94A3B8] mt-2 leading-relaxed">
              Includes 10,867+ Indian retail transactions with deliberate missing markers, mixed date formats, currency symbols, and statistical outliers for Task 1 evaluation.
            </p>
          </div>

          <div className="space-y-3 mt-4">
            <button
              onClick={handleLoadSample}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#2563EB] text-xs font-bold text-white shadow-lg hover:shadow-[#7C3AED]/40 transition-all flex items-center justify-center gap-2"
            >
              <RefreshCw size={14} />
              <span>Reload Sample Retail Data</span>
            </button>

            {activeDatasetId && (
              <a
                href={api.getExportUrl(activeDatasetId, 'csv', 'raw')}
                download
                className="w-full py-2.5 px-4 rounded-xl bg-[#11162B] border border-[#1E2642] text-xs font-semibold text-white hover:border-[#7C3AED]/40 transition-all flex items-center justify-center gap-2"
              >
                <Download size={14} />
                <span>Download Raw CSV</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Dataset Preview Table */}
      {previewData && (
        <DataTable
          columns={previewData.columns || []}
          data={previewData.data || []}
          totalRows={previewData.total_rows || 0}
          page={page}
          pageSize={50}
          onPageChange={(p) => setPage(p)}
        />
      )}
    </div>
  );
};

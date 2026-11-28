import React from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import { FileDown, FileText, FileSpreadsheet, Download, Image, CheckCircle2 } from 'lucide-react';

export const Reports: React.FC = () => {
  const { activeDatasetId, activeDataset } = useDataset();

  const exportOptions = [
    { format: 'csv', name: 'Cleaned Dataset (CSV)', ext: '.csv', icon: FileSpreadsheet, desc: 'Full cleaned dataset records in comma-separated tabular format' },
    { format: 'excel', name: 'Cleaned Dataset (Excel)', ext: '.xlsx', icon: FileSpreadsheet, desc: 'Excel spreadsheet with headers and formatted numerical values' },
    { format: 'json', name: 'Cleaned Dataset (JSON)', ext: '.json', icon: FileText, desc: 'Structured JSON objects for API or document store ingestion' }
  ];

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6 border border-[#7C3AED]/25 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Analytical Reports & Export Center</h2>
          <p className="text-xs text-[#94A3B8] mt-1">
            Export cleaned dataset versions, high-resolution Python visualization images, and the complete THIRANX Internship PDF report.
          </p>
        </div>
      </div>

      {/* Master PDF Analytical Report */}
      <div className="glass-panel rounded-2xl p-8 border border-[#7C3AED]/30 bg-gradient-to-r from-[#11162B] via-[#0B1020] to-[#11162B] flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="px-3 py-1 rounded-full bg-[#7C3AED]/20 text-[#A855F7] text-xs font-semibold">
            Official Task 1 Analytical Deliverable
          </span>
          <h3 className="text-xl font-bold font-display text-white">Comprehensive Analytical PDF Report</h3>
          <p className="text-xs text-[#94A3B8] max-w-xl leading-relaxed">
            Includes executive summary, before-and-after quality scorecards, missing value heatmaps, feature correlation heatmaps, five-number summary tables, and final conclusion.
          </p>
        </div>

        {activeDatasetId && (
          <form method="POST" action={api.getReportPdfUrl(activeDatasetId)} target="_blank">
            <button
              type="submit"
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-[#7C3AED] via-[#6366F1] to-[#22D3EE] text-xs font-bold text-white shadow-xl hover:shadow-[#7C3AED]/50 hover:scale-105 transition-all flex items-center gap-2"
            >
              <FileDown size={18} />
              <span>Download Official PDF Report</span>
            </button>
          </form>
        )}
      </div>

      {/* Cleaned Dataset Export Formats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {exportOptions.map((opt) => {
          const Icon = opt.icon;
          return (
            <div key={opt.format} className="glass-panel rounded-2xl p-6 border border-[#7C3AED]/20 glass-panel-hover flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#7C3AED]/15 flex items-center justify-center text-[#22D3EE] mb-4">
                  <Icon size={20} />
                </div>
                <h4 className="text-base font-bold text-white font-display">{opt.name}</h4>
                <p className="text-xs text-[#94A3B8] mt-2 leading-relaxed">{opt.desc}</p>
              </div>
              {activeDatasetId && (
                <a
                  href={api.getExportUrl(activeDatasetId, opt.format, 'current')}
                  download
                  className="mt-6 w-full py-2.5 rounded-xl bg-[#11162B] border border-[#1E2642] hover:border-[#7C3AED]/50 text-xs font-semibold text-white flex items-center justify-center gap-2 transition-all"
                >
                  <Download size={14} />
                  <span>Download {opt.ext}</span>
                </a>
              )}
            </div>
          );
        })}
      </div>

      {/* Matplotlib & Seaborn Chart Visuals Export */}
      <div className="glass-panel rounded-2xl p-6 border border-[#7C3AED]/25 space-y-4">
        <div className="flex items-center gap-2">
          <Image size={18} className="text-[#22D3EE]" />
          <h3 className="text-base font-bold font-display text-white">Server-Side Rendered Python Chart Images</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {activeDatasetId && (
            <>
              <a
                href={api.getChartImageUrl(activeDatasetId, 'missing_heatmap')}
                target="_blank"
                rel="noreferrer"
                className="p-4 rounded-xl bg-[#0B1020] border border-[#1E2642] hover:border-[#7C3AED] text-xs font-semibold text-white flex items-center justify-between"
              >
                <span>Missing Values Matrix (PNG)</span>
                <Download size={14} className="text-[#22D3EE]" />
              </a>
              <a
                href={api.getChartImageUrl(activeDatasetId, 'correlation')}
                target="_blank"
                rel="noreferrer"
                className="p-4 rounded-xl bg-[#0B1020] border border-[#1E2642] hover:border-[#7C3AED] text-xs font-semibold text-white flex items-center justify-between"
              >
                <span>Correlation Heatmap (PNG)</span>
                <Download size={14} className="text-[#22D3EE]" />
              </a>
              <a
                href={api.getChartImageUrl(activeDatasetId, 'distribution', 'sales_amount')}
                target="_blank"
                rel="noreferrer"
                className="p-4 rounded-xl bg-[#0B1020] border border-[#1E2642] hover:border-[#7C3AED] text-xs font-semibold text-white flex items-center justify-between"
              >
                <span>Distribution & KDE (PNG)</span>
                <Download size={14} className="text-[#22D3EE]" />
              </a>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

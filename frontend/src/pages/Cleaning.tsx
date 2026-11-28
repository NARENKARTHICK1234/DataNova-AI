import React, { useState, useEffect } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import { Wand2, RotateCcw, RotateCw, History, CheckCircle, ArrowRight, ShieldCheck, Play } from 'lucide-react';
import { NavLink } from 'react-router-dom';

export const Cleaning: React.FC = () => {
  const { activeDatasetId, refreshDatasets, activeDataset } = useDataset();
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const fetchHistory = async () => {
    if (!activeDatasetId) return;
    try {
      const res = await api.getHistory(activeDatasetId);
      setHistory(res.history || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [activeDatasetId]);

  const handleUndo = async () => {
    if (!activeDatasetId) return;
    try {
      setLoading(true);
      await api.undo(activeDatasetId);
      await refreshDatasets();
      await fetchHistory();
      setStatusMsg('Undid last cleaning operation');
    } catch (err: any) {
      setStatusMsg(err.message || 'Cannot undo');
    } finally {
      setLoading(false);
    }
  };

  const handleRedo = async () => {
    if (!activeDatasetId) return;
    try {
      setLoading(true);
      await api.redo(activeDatasetId);
      await refreshDatasets();
      await fetchHistory();
      setStatusMsg('Redid operation');
    } catch (err: any) {
      setStatusMsg(err.message || 'Cannot redo');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    if (!activeDatasetId || !window.confirm('Reset dataset back to raw initial state?')) return;
    try {
      setLoading(true);
      await api.reset(activeDatasetId);
      await refreshDatasets();
      await fetchHistory();
      setStatusMsg('Dataset reset to original raw state');
    } catch (err: any) {
      setStatusMsg(err.message || 'Cannot reset');
    } finally {
      setLoading(false);
    }
  };

  const pipelineStages = [
    { step: 1, name: 'Data Ingestion', path: '/datasets', desc: 'Load CSV, Excel, or synthetic records', done: true },
    { step: 2, name: 'Data Profiling', path: '/profiling', desc: 'Identify nulls, cardinalities & data types', done: true },
    { step: 3, name: 'Missing Value Analysis', path: '/missing-values', desc: 'Mean, median, mode & group imputation', done: activeDataset?.has_cleaned_version },
    { step: 4, name: 'Duplicate Detection', path: '/duplicates', desc: 'Exact & subset key deduplication', done: activeDataset?.has_cleaned_version },
    { step: 5, name: 'Outlier Detection', path: '/outliers', desc: 'IQR, Z-score & Isolation Forest handling', done: activeDataset?.has_cleaned_version },
    { step: 6, name: 'Data Transformation', path: '/transformation', desc: 'Date parsing, text normalization & scaling', done: activeDataset?.has_cleaned_version },
    { step: 7, name: 'Quality Validation', path: '/comparison', desc: 'Before vs after score comparison', done: true },
    { step: 8, name: 'Report Export', path: '/reports', desc: 'Generate PDF & download cleaned CSV', done: true },
  ];

  return (
    <div className="space-y-6">
      {/* Pipeline Header */}
      <div className="glass-panel rounded-2xl p-6 border border-[#7C3AED]/25 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Interactive Data Cleaning Studio</h2>
          <p className="text-xs text-[#94A3B8] mt-1">
            Execute state-machine data cleaning operations with non-destructive version rollback, history auditing, and instant validation.
          </p>
        </div>

        {/* Undo / Redo / Reset Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleUndo}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#11162B] border border-[#1E2642] text-xs font-semibold text-[#94A3B8] hover:text-white hover:border-[#7C3AED]/40 disabled:opacity-40"
          >
            <RotateCcw size={14} />
            <span>Undo</span>
          </button>
          <button
            onClick={handleRedo}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#11162B] border border-[#1E2642] text-xs font-semibold text-[#94A3B8] hover:text-white hover:border-[#7C3AED]/40 disabled:opacity-40"
          >
            <RotateCw size={14} />
            <span>Redo</span>
          </button>
          <button
            onClick={handleReset}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F43F5E]/15 border border-[#F43F5E]/30 text-xs font-semibold text-[#F43F5E] hover:bg-[#F43F5E]/25"
          >
            <span>Reset Raw</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="p-3 bg-[#7C3AED]/20 border border-[#7C3AED]/40 rounded-xl text-xs text-[#22D3EE]">
          {statusMsg}
        </div>
      )}

      {/* 8-Stage Interactive Visual Pipeline */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {pipelineStages.map((stage) => (
          <NavLink
            key={stage.step}
            to={stage.path}
            className="glass-panel rounded-2xl p-5 border border-[#7C3AED]/20 glass-panel-hover flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold font-mono text-[#A855F7]">STAGE 0{stage.step}</span>
                {stage.done ? (
                  <CheckCircle size={16} className="text-[#10B981]" />
                ) : (
                  <div className="w-2.5 h-2.5 rounded-full bg-[#1E2642]" />
                )}
              </div>
              <h3 className="text-sm font-bold text-white font-display">{stage.name}</h3>
              <p className="text-xs text-[#94A3B8] mt-2 leading-relaxed">{stage.desc}</p>
            </div>
            <div className="mt-4 pt-3 border-t border-[#1E2642] flex items-center justify-between text-xs text-[#22D3EE] font-semibold">
              <span>Launch Module</span>
              <ArrowRight size={14} />
            </div>
          </NavLink>
        ))}
      </div>

      {/* Operation Audit Log / History */}
      <div className="glass-panel rounded-2xl p-6 border border-[#7C3AED]/25">
        <div className="flex items-center gap-2 mb-4">
          <History size={18} className="text-[#22D3EE]" />
          <h3 className="text-base font-bold font-display text-white">Cleaning Operation Audit Trail</h3>
        </div>

        {history.length === 0 ? (
          <div className="text-xs text-[#94A3B8] py-8 text-center bg-[#0B1020]/50 rounded-xl border border-[#1E2642]">
            No cleaning transformations applied yet. Select any preprocessing module above to begin.
          </div>
        ) : (
          <div className="space-y-3">
            {history.map((op, idx) => (
              <div
                key={op.operation_id || idx}
                className="p-3 bg-[#0B1020] rounded-xl border border-[#1E2642] flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 rounded bg-[#7C3AED]/20 text-[#A855F7] font-mono font-semibold">
                    v{op.version_id}
                  </span>
                  <span className="text-white font-medium">{op.description}</span>
                </div>
                <div className="text-[#94A3B8] font-mono text-[11px]">
                  {new Date(op.timestamp).toLocaleTimeString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

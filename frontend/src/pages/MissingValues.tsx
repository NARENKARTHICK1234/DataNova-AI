import React, { useState, useEffect } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import { KPICard } from '../components/KPICard';
import { ChartCard } from '../components/ChartCard';
import { FileQuestion, CheckCircle2, Wand2, AlertTriangle, Layers } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

export const MissingValues: React.FC = () => {
  const { activeDatasetId, refreshDatasets } = useDataset();
  const [data, setData] = useState<any>(null);
  const [selectedCol, setSelectedCol] = useState<string>('');
  const [method, setMethod] = useState<string>('mean');
  const [constantVal, setConstantVal] = useState<string>('Unknown');
  const [cleaning, setCleaning] = useState<boolean>(false);
  const [msg, setMsg] = useState<string | null>(null);

  const fetchData = async () => {
    if (!activeDatasetId) return;
    try {
      const res = await api.getMissingValues(activeDatasetId);
      setData(res);
      const colsWithNulls = (res.columns || []).filter((c: any) => c.missing_count > 0);
      if (colsWithNulls.length > 0) {
        setSelectedCol(colsWithNulls[0].column);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeDatasetId]);

  const handleImpute = async () => {
    if (!activeDatasetId || !selectedCol) return;
    try {
      setCleaning(true);
      const res = await api.cleanMissingValues(activeDatasetId, selectedCol, method, { value: constantVal });
      setMsg(res.message);
      await refreshDatasets();
      await fetchData();
    } catch (err: any) {
      setMsg(err.message || 'Error executing imputation');
    } finally {
      setCleaning(false);
    }
  };

  const columnsWithNulls = (data?.columns || []).filter((c: any) => c.missing_count > 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel rounded-2xl p-6 border border-[#7C3AED]/25 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Missing Value Analysis & Imputation</h2>
          <p className="text-xs text-[#94A3B8] mt-1">
            Detects NULL, NaN, empty strings, and special null markers with multivariate imputation controls.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-xs text-[#94A3B8]">Overall Sparsity</span>
            <div className="text-xl font-bold text-[#D946EF] font-display">
              {data?.overall_missing_percentage ?? 0}%
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KPICard
          title="Total Missing Cells"
          value={data?.total_missing_cells?.toLocaleString() ?? 0}
          subtext="Direct nulls + empty markers"
          icon={FileQuestion}
          color="magenta"
        />
        <KPICard
          title="Sparse Columns"
          value={columnsWithNulls.length}
          subtext={`Out of ${data?.columns?.length ?? 0} total columns`}
          icon={Layers}
          color="purple"
        />
        <KPICard
          title="Imputation Strategies"
          value="7 Supported"
          subtext="Mean, Median, Mode, Constant, FFill, BFill, Drop"
          icon={Wand2}
          color="cyan"
        />
      </div>

      {/* Interactive Imputation Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Imputation Control Card */}
        <div className="glass-panel rounded-2xl p-6 border border-[#7C3AED]/25 space-y-4">
          <h3 className="text-base font-bold font-display text-white">Apply Imputation Strategy</h3>

          <div>
            <label className="text-xs text-[#94A3B8] block mb-1">Target Feature Column</label>
            <select
              value={selectedCol}
              onChange={(e) => setSelectedCol(e.target.value)}
              className="w-full bg-[#0B1020] border border-[#1E2642] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#7C3AED]"
            >
              {columnsWithNulls.map((c: any) => (
                <option key={c.column} value={c.column}>
                  {c.column} ({c.missing_count} nulls - {c.missing_percentage}%)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-[#94A3B8] block mb-1">Imputation Algorithm</label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="w-full bg-[#0B1020] border border-[#1E2642] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#7C3AED]"
            >
              <option value="mean">Mean Imputation (Numeric)</option>
              <option value="median">Median Imputation (Robust to outliers)</option>
              <option value="mode">Mode Imputation (Categorical most frequent)</option>
              <option value="constant">Constant Value Replacement</option>
              <option value="ffill">Forward Fill (Time Series / Ordered)</option>
              <option value="bfill">Backward Fill (Time Series / Ordered)</option>
              <option value="drop_rows">Drop Incomplete Rows</option>
            </select>
          </div>

          {method === 'constant' && (
            <div>
              <label className="text-xs text-[#94A3B8] block mb-1">Constant Fill Value</label>
              <input
                type="text"
                value={constantVal}
                onChange={(e) => setConstantVal(e.target.value)}
                className="w-full bg-[#0B1020] border border-[#1E2642] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#7C3AED]"
              />
            </div>
          )}

          <button
            onClick={handleImpute}
            disabled={cleaning || !selectedCol}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#22D3EE] text-xs font-bold text-white shadow-lg hover:shadow-[#7C3AED]/40 disabled:opacity-40 transition-all flex items-center justify-center gap-2"
          >
            <Wand2 size={16} />
            <span>{cleaning ? 'Imputing...' : 'Execute Imputation'}</span>
          </button>

          {msg && (
            <div className="text-xs p-3 rounded-xl bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
              {msg}
            </div>
          )}
        </div>

        {/* Missing Values Heatmap / Bar Chart */}
        <div className="lg:col-span-2">
          <ChartCard title="Missing Value Distribution by Column" subtitle="Identifies highest sparsity features">
            <div className="w-full h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={columnsWithNulls}>
                  <XAxis dataKey="column" stroke="#94A3B8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#11162B', borderColor: '#7C3AED', color: '#FFF' }} />
                  <Bar dataKey="missing_count" fill="#7C3AED" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      </div>
    </div>
  );
};

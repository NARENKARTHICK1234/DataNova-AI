import React, { useState, useEffect } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import { KPICard } from '../components/KPICard';
import { ChartCard } from '../components/ChartCard';
import { Copy, Trash2, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';

export const Duplicates: React.FC = () => {
  const { activeDatasetId, refreshDatasets } = useDataset();
  const [data, setData] = useState<any>(null);
  const [subsetStr, setSubsetStr] = useState<string>('');
  const [keepOption, setKeepOption] = useState<string>('first');
  const [cleaning, setCleaning] = useState<boolean>(false);
  const [msg, setMsg] = useState<string | null>(null);

  const fetchDuplicates = async () => {
    if (!activeDatasetId) return;
    try {
      const res = await api.getDuplicates(activeDatasetId, subsetStr || undefined);
      setData(res);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchDuplicates();
  }, [activeDatasetId]);

  const handleRemove = async () => {
    if (!activeDatasetId) return;
    try {
      setCleaning(true);
      const res = await api.removeDuplicates(activeDatasetId, keepOption, subsetStr || undefined);
      setMsg(res.message);
      await refreshDatasets();
      await fetchDuplicates();
    } catch (err: any) {
      setMsg(err.message || 'Error removing duplicates');
    } finally {
      setCleaning(false);
    }
  };

  const donutData = [
    { name: 'Unique Records', value: Math.max(0, (data?.total_records ?? 0) - (data?.duplicate_count ?? 0)), color: '#10B981' },
    { name: 'Duplicate Records', value: data?.duplicate_count ?? 0, color: '#F43F5E' }
  ];

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6 border border-[#7C3AED]/25 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Duplicate Record Detection Engine</h2>
          <p className="text-xs text-[#94A3B8] mt-1">
            Detects exact identical rows and primary business-key duplicate entries with manual and automated retention policies.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KPICard
          title="Duplicate Rows"
          value={data?.duplicate_count?.toLocaleString() ?? 0}
          subtext="Redundant identical rows"
          icon={Copy}
          color="coral"
        />
        <KPICard
          title="Duplicate Group Records"
          value={data?.duplicate_group_records?.toLocaleString() ?? 0}
          subtext="Total rows in duplicate clusters"
          icon={AlertTriangle}
          color="amber"
        />
        <KPICard
          title="Uniqueness Rate"
          value={`${data?.total_records ? (100 - data.duplicate_percentage).toFixed(2) : 100}%`}
          subtext="Clean unique records"
          icon={ShieldCheck}
          color="emerald"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls Card */}
        <div className="glass-panel rounded-2xl p-6 border border-[#7C3AED]/25 space-y-4">
          <h3 className="text-base font-bold font-display text-white">Deduplication Parameters</h3>

          <div>
            <label className="text-xs text-[#94A3B8] block mb-1">Subset Key Columns (Comma separated, or blank for all)</label>
            <input
              type="text"
              placeholder="e.g. transaction_id or customer_id,order_date"
              value={subsetStr}
              onChange={(e) => setSubsetStr(e.target.value)}
              className="w-full bg-[#0B1020] border border-[#1E2642] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#7C3AED]"
            />
          </div>

          <div>
            <label className="text-xs text-[#94A3B8] block mb-1">Retention Policy</label>
            <select
              value={keepOption}
              onChange={(e) => setKeepOption(e.target.value)}
              className="w-full bg-[#0B1020] border border-[#1E2642] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#7C3AED]"
            >
              <option value="first">Keep First Occurrence (Recommended)</option>
              <option value="last">Keep Last Occurrence</option>
            </select>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              onClick={fetchDuplicates}
              className="flex-1 py-2.5 rounded-xl bg-[#11162B] border border-[#1E2642] text-xs font-semibold text-white hover:border-[#7C3AED]"
            >
              Re-Scan Keys
            </button>
            <button
              onClick={handleRemove}
              disabled={cleaning || (data?.duplicate_count ?? 0) === 0}
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#F43F5E] to-[#D946EF] text-xs font-bold text-white shadow-lg disabled:opacity-40"
            >
              {cleaning ? 'Removing...' : 'Remove Duplicates'}
            </button>
          </div>

          {msg && (
            <div className="text-xs p-3 rounded-xl bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
              {msg}
            </div>
          )}
        </div>

        {/* Uniqueness Donut */}
        <div className="lg:col-span-2">
          <ChartCard title="Record Uniqueness Proportion" subtitle="Unique vs Duplicate Rows">
            <div className="w-full h-64 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={95}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {donutData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      </div>
    </div>
  );
};

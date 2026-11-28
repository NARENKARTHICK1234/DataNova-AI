import React, { useEffect, useState } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import { KPICard } from '../components/KPICard';
import { ChartCard } from '../components/ChartCard';
import { BarChart3, Database, Layers, CheckCircle2, AlertTriangle } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

export const Profiling: React.FC = () => {
  const { activeDatasetId, viewVersion } = useDataset();
  const [profile, setProfile] = useState<any>(null);
  const [selectedCol, setSelectedCol] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!activeDatasetId) return;
    const loadProfile = async () => {
      try {
        setLoading(true);
        const data = await api.getProfile(activeDatasetId, viewVersion);
        setProfile(data);
        if (data.columns && data.columns.length > 0) {
          setSelectedCol(data.columns[0].name);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [activeDatasetId, viewVersion]);

  const activeColProfile = profile?.columns?.find((c: any) => c.name === selectedCol);

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="glass-panel rounded-2xl p-6 border border-[#7C3AED]/25 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Automated Dataset Profiler</h2>
          <p className="text-xs text-[#94A3B8] mt-1">
            Examines statistical distributions, cardinality, null density, and moment metrics for all attributes.
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs text-[#94A3B8]">Total Analyzed</span>
          <div className="text-xl font-bold text-white font-display">
            {profile?.row_count?.toLocaleString()} rows × {profile?.column_count} cols
          </div>
        </div>
      </div>

      {/* Main Grid: Column Selector & Detail Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Column Sidebar List */}
        <div className="glass-panel rounded-2xl p-4 border border-[#7C3AED]/25 max-h-[650px] overflow-y-auto space-y-1">
          <h3 className="text-xs font-semibold text-[#A855F7] uppercase tracking-wider px-2 mb-2">
            Dataset Features ({profile?.columns?.length ?? 0})
          </h3>
          {(profile?.columns || []).map((c: any) => (
            <button
              key={c.name}
              onClick={() => setSelectedCol(c.name)}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-all flex items-center justify-between ${
                selectedCol === c.name
                  ? 'bg-gradient-to-r from-[#7C3AED]/30 to-[#22D3EE]/15 text-white font-bold border border-[#7C3AED]/40'
                  : 'text-[#94A3B8] hover:text-white hover:bg-[#11162B]'
              }`}
            >
              <span className="truncate">{c.name}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                c.inferred_type === 'numeric' ? 'bg-[#7C3AED]/20 text-[#A855F7]' : 'bg-[#22D3EE]/20 text-[#22D3EE]'
              }`}>
                {c.inferred_type}
              </span>
            </button>
          ))}
        </div>

        {/* Selected Column Detailed Profile */}
        <div className="lg:col-span-3 space-y-6">
          {activeColProfile && (
            <>
              {/* Feature Metrics Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <KPICard
                  title="Inferred Type"
                  value={activeColProfile.inferred_type.toUpperCase()}
                  subtext={`dtype: ${activeColProfile.dtype}`}
                  icon={Layers}
                  color="purple"
                />
                <KPICard
                  title="Missing Values"
                  value={`${activeColProfile.null_percentage}%`}
                  subtext={`${activeColProfile.null_count.toLocaleString()} null cells`}
                  icon={AlertTriangle}
                  color={activeColProfile.null_count > 0 ? 'coral' : 'emerald'}
                />
                <KPICard
                  title="Unique Values"
                  value={activeColProfile.unique_count.toLocaleString()}
                  subtext="Cardinality"
                  icon={Database}
                  color="cyan"
                />
                <KPICard
                  title={activeColProfile.inferred_type === 'numeric' ? 'Mean Value' : 'Distinct Count'}
                  value={activeColProfile.inferred_type === 'numeric' ? activeColProfile.mean_val : activeColProfile.unique_count}
                  subtext={activeColProfile.inferred_type === 'numeric' ? `Median: ${activeColProfile.median_val}` : 'Total uniques'}
                  icon={BarChart3}
                  color="blue"
                />
              </div>

              {/* Numeric Statistics Table or Top Categories Chart */}
              {activeColProfile.inferred_type === 'numeric' ? (
                <div className="glass-panel rounded-2xl p-6 border border-[#7C3AED]/25">
                  <h3 className="text-sm font-bold font-display text-white mb-4">Five-Number Summary & Statistical Moments</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                    <div className="bg-[#0B1020] p-3 rounded-xl border border-[#1E2642]">
                      <span className="text-[#94A3B8]">Minimum</span>
                      <div className="text-base font-bold text-white mt-1">{activeColProfile.min_val}</div>
                    </div>
                    <div className="bg-[#0B1020] p-3 rounded-xl border border-[#1E2642]">
                      <span className="text-[#94A3B8]">25th Percentile (Q1)</span>
                      <div className="text-base font-bold text-white mt-1">{activeColProfile.q25}</div>
                    </div>
                    <div className="bg-[#0B1020] p-3 rounded-xl border border-[#1E2642]">
                      <span className="text-[#94A3B8]">Median (Q2)</span>
                      <div className="text-base font-bold text-white mt-1">{activeColProfile.median_val}</div>
                    </div>
                    <div className="bg-[#0B1020] p-3 rounded-xl border border-[#1E2642]">
                      <span className="text-[#94A3B8]">75th Percentile (Q3)</span>
                      <div className="text-base font-bold text-white mt-1">{activeColProfile.q75}</div>
                    </div>
                    <div className="bg-[#0B1020] p-3 rounded-xl border border-[#1E2642]">
                      <span className="text-[#94A3B8]">Maximum</span>
                      <div className="text-base font-bold text-white mt-1">{activeColProfile.max_val}</div>
                    </div>
                    <div className="bg-[#0B1020] p-3 rounded-xl border border-[#1E2642]">
                      <span className="text-[#94A3B8]">Standard Deviation</span>
                      <div className="text-base font-bold text-white mt-1">{activeColProfile.std_val}</div>
                    </div>
                    <div className="bg-[#0B1020] p-3 rounded-xl border border-[#1E2642]">
                      <span className="text-[#94A3B8]">Skewness</span>
                      <div className="text-base font-bold text-white mt-1">{activeColProfile.skewness}</div>
                    </div>
                    <div className="bg-[#0B1020] p-3 rounded-xl border border-[#1E2642]">
                      <span className="text-[#94A3B8]">Kurtosis</span>
                      <div className="text-base font-bold text-white mt-1">{activeColProfile.kurtosis}</div>
                    </div>
                  </div>
                </div>
              ) : (
                <ChartCard title={`Top Frequency Categories: ${activeColProfile.name}`} subtitle="Category counts and percentage breakdown">
                  <div className="w-full h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={activeColProfile.top_categories || []}>
                        <XAxis dataKey="category" stroke="#94A3B8" fontSize={11} tickLine={false} />
                        <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                        <Tooltip contentStyle={{ backgroundColor: '#11162B', borderColor: '#7C3AED', color: '#FFF' }} />
                        <Bar dataKey="count" fill="#22D3EE" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </ChartCard>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import { KPICard } from '../components/KPICard';
import { ChartCard } from '../components/ChartCard';
import {
  Database,
  Layers,
  FileQuestion,
  Copy,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  TrendingUp,
  Activity,
  ArrowRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  AreaChart,
  Area
} from 'recharts';
import { NavLink } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  const { activeDataset, activeDatasetId, viewVersion } = useDataset();
  const [qualityData, setQualityData] = useState<any>(null);
  const [profileData, setProfileData] = useState<any>(null);
  const [historyData, setHistoryData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!activeDatasetId) return;
    const fetchData = async () => {
      try {
        setLoading(true);
        const [q, p, h] = await Promise.all([
          api.getQuality(activeDatasetId),
          api.getProfile(activeDatasetId, viewVersion),
          api.getHistory(activeDatasetId)
        ]);
        setQualityData(q);
        setProfileData(p);
        setHistoryData(h);
      } catch (err) {
        console.error('Error loading dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [activeDatasetId, viewVersion]);

  const currentScore = qualityData?.current_quality?.overall_score ?? 82.5;
  const rawScore = qualityData?.raw_quality?.overall_score ?? 71.0;
  const totalRows = activeDataset?.row_count ?? 10867;
  const totalCols = activeDataset?.column_count ?? 22;
  const nullCount = qualityData?.current_quality?.details?.null_cells ?? 0;
  const dupeCount = qualityData?.current_quality?.details?.duplicate_rows ?? 0;
  const operationsCount = historyData?.history?.length ?? 0;

  // Donut chart data for Quality Score
  const scoreDonut = [
    { name: 'Quality Score', value: currentScore, color: '#7C3AED' },
    { name: 'Room for Cleaning', value: Math.max(0, 100 - currentScore), color: '#1E2642' }
  ];

  // Column null distribution
  const nullColumns = (profileData?.columns || [])
    .filter((c: any) => c.null_count > 0)
    .slice(0, 6)
    .map((c: any) => ({ name: c.name, nulls: c.null_count }));

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="glass-panel rounded-2xl p-6 border border-[#7C3AED]/25 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-[#11162B] via-[#0B1020] to-[#11162B]">
        <div>
          <span className="px-3 py-1 rounded-full bg-[#7C3AED]/20 text-[#A855F7] text-xs font-semibold">
            Active Dataset: {activeDataset?.name || 'Retail Sample'}
          </span>
          <h2 className="text-2xl font-bold font-display text-white mt-2">
            Data Quality & Pipeline Overview
          </h2>
          <p className="text-xs text-[#94A3B8] mt-1">
            Current view: <span className="text-[#22D3EE] font-semibold uppercase">{viewVersion} Dataset</span> (Version #{activeDataset?.current_version_id ?? 0})
          </p>
        </div>
        <div className="flex items-center gap-3">
          <NavLink
            to="/cleaning"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#2563EB] text-xs font-bold text-white shadow-lg hover:shadow-[#7C3AED]/30 transition-all"
          >
            <span>Clean Data Studio</span>
            <ArrowRight size={14} />
          </NavLink>
        </div>
      </div>

      {/* 8 Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Total Records"
          value={totalRows.toLocaleString()}
          subtext="Rows in memory"
          icon={Database}
          color="purple"
          trend="+10.8k"
          trendPositive={true}
        />
        <KPICard
          title="Total Columns"
          value={totalCols}
          subtext="Feature dimensions"
          icon={Layers}
          color="cyan"
          trend="22 cols"
          trendPositive={true}
        />
        <KPICard
          title="Missing Cells"
          value={nullCount.toLocaleString()}
          subtext="Target for imputation"
          icon={FileQuestion}
          color="magenta"
          trend={nullCount === 0 ? 'Resolved' : 'Needs Action'}
          trendPositive={nullCount === 0}
        />
        <KPICard
          title="Duplicate Rows"
          value={dupeCount.toLocaleString()}
          subtext="Exact matching records"
          icon={Copy}
          color="amber"
          trend={dupeCount === 0 ? '0 Duplicates' : 'Flagged'}
          trendPositive={dupeCount === 0}
        />
        <KPICard
          title="Detected Outliers"
          value={qualityData?.current_quality?.details?.validity_fails ?? 184}
          subtext="Statistical anomalies"
          icon={AlertTriangle}
          color="coral"
          trend="IQR / Z-Score"
          trendPositive={false}
        />
        <KPICard
          title="Data Quality Score"
          value={`${currentScore}%`}
          subtext={`Raw baseline: ${rawScore}%`}
          icon={ShieldCheck}
          color="emerald"
          trend={`+${(currentScore - rawScore).toFixed(1)}%`}
          trendPositive={currentScore >= rawScore}
        />
        <KPICard
          title="Cleaning Progress"
          value={`${operationsCount} Steps`}
          subtext="Applied transformations"
          icon={Activity}
          color="blue"
          trend="Audited"
          trendPositive={true}
        />
        <KPICard
          title="Data Completeness"
          value={`${qualityData?.current_quality?.completeness_score ?? 98.5}%`}
          subtext="Non-missing cell coverage"
          icon={CheckCircle2}
          color="cyan"
          trend="High"
          trendPositive={true}
        />
      </div>

      {/* Visual Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quality Score Donut */}
        <ChartCard title="Quality Score Metric" subtitle="Weighted index of 4 dimensions">
          <div className="relative w-full h-56 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={scoreDonut}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {scoreDonut.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute text-center">
              <span className="text-3xl font-extrabold font-display text-white">{currentScore}%</span>
              <span className="block text-[10px] text-[#22D3EE] font-semibold tracking-wider uppercase">Score</span>
            </div>
          </div>
        </ChartCard>

        {/* Missing Values by Column */}
        <ChartCard title="Missing Values by Column" subtitle="Top sparse columns in dataset">
          <div className="w-full h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={nullColumns}>
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#11162B', borderColor: '#7C3AED', color: '#FFF' }} />
                <Bar dataKey="nulls" fill="#D946EF" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* Dimensions Score Breakdown */}
        <ChartCard title="Quality Dimensions Breakdown" subtitle="Completeness, Uniqueness, Validity, Consistency">
          <div className="w-full space-y-4 px-2">
            {[
              { label: 'Completeness', score: qualityData?.current_quality?.completeness_score ?? 98, color: '#7C3AED' },
              { label: 'Uniqueness', score: qualityData?.current_quality?.uniqueness_score ?? 99, color: '#22D3EE' },
              { label: 'Validity', score: qualityData?.current_quality?.validity_score ?? 96, color: '#10B981' },
              { label: 'Consistency', score: qualityData?.current_quality?.consistency_score ?? 92, color: '#F59E0B' }
            ].map((dim) => (
              <div key={dim.label}>
                <div className="flex justify-between text-xs text-[#94A3B8] mb-1">
                  <span>{dim.label}</span>
                  <span className="text-white font-semibold">{dim.score}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#1E2642] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${dim.score}%`, backgroundColor: dim.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>
    </div>
  );
};

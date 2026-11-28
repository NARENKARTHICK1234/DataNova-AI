import React, { useState, useEffect } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import { ChartCard } from '../components/ChartCard';
import { LineChart, BarChart3, Activity } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  AreaChart,
  Area,
  ScatterChart,
  Scatter
} from 'recharts';

export const EDA: React.FC = () => {
  const { activeDatasetId, viewVersion } = useDataset();
  const [edaData, setEdaData] = useState<any>(null);
  const [statsData, setStatsData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!activeDatasetId) return;
    const fetchEDA = async () => {
      try {
        setLoading(true);
        const [e, s] = await Promise.all([
          api.getEDA(activeDatasetId, viewVersion),
          api.getStatistics(activeDatasetId, viewVersion)
        ]);
        setEdaData(e);
        setStatsData(s);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchEDA();
  }, [activeDatasetId, viewVersion]);

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6 border border-[#7C3AED]/25 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Exploratory Data Analysis (EDA)</h2>
          <p className="text-xs text-[#94A3B8] mt-1">
            Univariate distributions, bivariate category revenue, time-series seasonal patterns, and correlation analysis.
          </p>
        </div>
      </div>

      {/* Visual Analytics 2x2 Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Revenue Breakdown */}
        <ChartCard title="Revenue by Product Category" subtitle="Total Sales Volume across Categories">
          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={edaData?.bivariate_category_sales || []}>
                <XAxis dataKey="category" stroke="#94A3B8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#11162B', borderColor: '#7C3AED', color: '#FFF' }} />
                <Bar dataKey="total_sales" fill="#7C3AED" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* Time Series Revenue Trend */}
        <ChartCard title="Monthly Historical Sales Trajectory" subtitle="24 Months Seasonality & Volume Pattern">
          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={edaData?.time_series_revenue || []}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#22D3EE" stopOpacity={0.6} />
                    <stop offset="100%" stopColor="#22D3EE" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#94A3B8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#11162B', borderColor: '#22D3EE', color: '#FFF' }} />
                <Area type="monotone" dataKey="revenue" stroke="#22D3EE" fill="url(#revenueGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* Scatter Correlation: Quantity vs Sales */}
        <ChartCard title="Bivariate Scatter: Quantity vs Sales Amount" subtitle="Transaction Clustering">
          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart>
                <XAxis dataKey="x" name="Quantity" stroke="#94A3B8" fontSize={10} />
                <YAxis dataKey="y" name="Sales" stroke="#94A3B8" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: '#11162B', borderColor: '#D946EF', color: '#FFF' }} />
                <Scatter data={edaData?.scatter_sample || []} fill="#D946EF" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* Correlation Heatmap Image (Matplotlib Backend) */}
        <ChartCard title="Feature Correlation Heatmap" subtitle="Generated via Python Seaborn & Matplotlib Engine">
          <div className="w-full h-72 flex items-center justify-center overflow-hidden rounded-xl bg-[#080B16]">
            {activeDatasetId ? (
              <img
                src={api.getChartImageUrl(activeDatasetId, 'correlation')}
                alt="Correlation Heatmap"
                className="max-h-full object-contain rounded-lg"
              />
            ) : (
              <span className="text-xs text-[#94A3B8]">Select a dataset to view correlation matrix</span>
            )}
          </div>
        </ChartCard>
      </div>

      {/* Summary Statistics Table */}
      {statsData?.summary_table && (
        <div className="glass-panel rounded-2xl p-6 border border-[#7C3AED]/25">
          <h3 className="text-sm font-bold font-display text-white mb-4">Detailed Descriptive Statistics</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-[#080B16] text-[#A855F7]">
                <tr>
                  <th className="py-2.5 px-3">Column</th>
                  <th className="py-2.5 px-3">Count</th>
                  <th className="py-2.5 px-3">Mean</th>
                  <th className="py-2.5 px-3">Std Dev</th>
                  <th className="py-2.5 px-3">Min</th>
                  <th className="py-2.5 px-3">Q1 (25%)</th>
                  <th className="py-2.5 px-3">Median</th>
                  <th className="py-2.5 px-3">Q3 (75%)</th>
                  <th className="py-2.5 px-3">Max</th>
                  <th className="py-2.5 px-3">Skewness</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E2642]/50 text-[#F8FAFC]">
                {statsData.summary_table.map((row: any) => (
                  <tr key={row.column} className="hover:bg-[#11162B]/50 font-mono">
                    <td className="py-2 px-3 font-semibold text-white">{row.column}</td>
                    <td className="py-2 px-3">{row.count}</td>
                    <td className="py-2 px-3">{row.mean}</td>
                    <td className="py-2 px-3">{row.std}</td>
                    <td className="py-2 px-3">{row.min}</td>
                    <td className="py-2 px-3">{row.q25}</td>
                    <td className="py-2 px-3">{row.median}</td>
                    <td className="py-2 px-3">{row.q75}</td>
                    <td className="py-2 px-3">{row.max}</td>
                    <td className="py-2 px-3">{row.skewness}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

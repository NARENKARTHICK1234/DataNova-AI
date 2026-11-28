import React, { useState, useEffect } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import { ChartCard } from '../components/ChartCard';
import { Palette, Download, Maximize2, RefreshCw } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip
} from 'recharts';

export const Visualizations: React.FC = () => {
  const { activeDatasetId, viewVersion } = useDataset();
  const [profile, setProfile] = useState<any>(null);
  const [chartType, setChartType] = useState<string>('bar');
  const [xCol, setXCol] = useState<string>('product_category');
  const [yCol, setYCol] = useState<string>('sales_amount');
  const [chartTitle, setChartTitle] = useState<string>('Custom Analytics Chart');
  const [previewData, setPreviewData] = useState<any[]>([]);

  useEffect(() => {
    if (!activeDatasetId) return;
    const load = async () => {
      try {
        const [prof, prev] = await Promise.all([
          api.getProfile(activeDatasetId, viewVersion),
          api.getPreview(activeDatasetId, 1, 100, viewVersion)
        ]);
        setProfile(prof);
        setPreviewData(prev.data || []);
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, [activeDatasetId, viewVersion]);

  // Aggregate data for the custom chart
  const aggregatedData = React.useMemo(() => {
    if (!previewData.length || !xCol) return [];
    const grouped: Record<string, number> = {};
    previewData.forEach((row) => {
      const k = String(row[xCol] ?? 'N/A');
      const val = parseFloat(row[yCol]) || 1;
      grouped[k] = (grouped[k] || 0) + val;
    });
    return Object.entries(grouped).slice(0, 10).map(([k, v]) => ({
      name: k,
      value: Math.round(v * 100) / 100
    }));
  }, [previewData, xCol, yCol]);

  const COLORS = ['#7C3AED', '#22D3EE', '#D946EF', '#2563EB', '#10B981', '#F59E0B', '#F43F5E'];

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6 border border-[#7C3AED]/25 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Interactive Visualization Studio</h2>
          <p className="text-xs text-[#94A3B8] mt-1">
            Build custom chart views with dynamic dimension binding, color palettes, and real dataset streams.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Controls Panel */}
        <div className="glass-panel rounded-2xl p-6 border border-[#7C3AED]/25 space-y-4">
          <h3 className="text-base font-bold font-display text-white">Chart Builder Controls</h3>

          <div>
            <label className="text-xs text-[#94A3B8] block mb-1">Chart Type</label>
            <select
              value={chartType}
              onChange={(e) => setChartType(e.target.value)}
              className="w-full bg-[#0B1020] border border-[#1E2642] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#7C3AED]"
            >
              <option value="bar">Bar Chart</option>
              <option value="line">Line Chart</option>
              <option value="area">Area Chart</option>
              <option value="pie">Donut / Pie Chart</option>
            </select>
          </div>

          <div>
            <label className="text-xs text-[#94A3B8] block mb-1">X-Axis Dimension</label>
            <select
              value={xCol}
              onChange={(e) => setXCol(e.target.value)}
              className="w-full bg-[#0B1020] border border-[#1E2642] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#7C3AED]"
            >
              {(profile?.columns || []).map((c: any) => (
                <option key={c.name} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-[#94A3B8] block mb-1">Y-Axis Metric</label>
            <select
              value={yCol}
              onChange={(e) => setYCol(e.target.value)}
              className="w-full bg-[#0B1020] border border-[#1E2642] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#7C3AED]"
            >
              {(profile?.columns || [])
                .filter((c: any) => c.inferred_type === 'numeric')
                .map((c: any) => (
                  <option key={c.name} value={c.name}>{c.name}</option>
                ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-[#94A3B8] block mb-1">Chart Title</label>
            <input
              type="text"
              value={chartTitle}
              onChange={(e) => setChartTitle(e.target.value)}
              className="w-full bg-[#0B1020] border border-[#1E2642] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#7C3AED]"
            />
          </div>
        </div>

        {/* Dynamic Chart Display Canvas */}
        <div className="lg:col-span-3">
          <ChartCard title={chartTitle} subtitle={`${xCol} vs ${yCol}`}>
            <div className="w-full h-80">
              <ResponsiveContainer width="100%" height="100%">
                {chartType === 'bar' ? (
                  <BarChart data={aggregatedData}>
                    <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} />
                    <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#11162B', borderColor: '#7C3AED', color: '#FFF' }} />
                    <Bar dataKey="value" fill="#7C3AED" radius={[4, 4, 0, 0]} />
                  </BarChart>
                ) : chartType === 'line' ? (
                  <LineChart data={aggregatedData}>
                    <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} />
                    <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#11162B', borderColor: '#22D3EE', color: '#FFF' }} />
                    <Line type="monotone" dataKey="value" stroke="#22D3EE" strokeWidth={2} />
                  </LineChart>
                ) : chartType === 'area' ? (
                  <AreaChart data={aggregatedData}>
                    <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} />
                    <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#11162B', borderColor: '#D946EF', color: '#FFF' }} />
                    <Area type="monotone" dataKey="value" stroke="#D946EF" fill="#D946EF" fillOpacity={0.3} />
                  </AreaChart>
                ) : (
                  <PieChart>
                    <Pie data={aggregatedData} cx="50%" cy="50%" outerRadius={100} dataKey="value">
                      {aggregatedData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                )}
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      </div>
    </div>
  );
};

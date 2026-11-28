import React, { useState, useEffect } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import { KPICard } from '../components/KPICard';
import { ChartCard } from '../components/ChartCard';
import { AlertTriangle, ShieldAlert, Sliders, CheckCircle2 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';

export const Outliers: React.FC = () => {
  const { activeDatasetId, refreshDatasets } = useDataset();
  const [column, setColumn] = useState<string>('sales_amount');
  const [method, setMethod] = useState<string>('iqr');
  const [iqrMultiplier, setIqrMultiplier] = useState<number>(1.5);
  const [zThreshold, setZThreshold] = useState<number>(3.0);
  const [action, setAction] = useState<string>('cap');
  const [outlierResult, setOutlierResult] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [msg, setMsg] = useState<string | null>(null);

  const detectOutliers = async () => {
    if (!activeDatasetId) return;
    try {
      setLoading(true);
      const res = await api.detectOutliers(activeDatasetId, column, method, iqrMultiplier, zThreshold);
      setOutlierResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    detectOutliers();
  }, [activeDatasetId, column, method, iqrMultiplier, zThreshold]);

  const handleApply = async () => {
    if (!activeDatasetId) return;
    try {
      setLoading(true);
      const res = await api.handleOutliers(activeDatasetId, column, action, method);
      setMsg(res.message);
      await refreshDatasets();
      await detectOutliers();
    } catch (err: any) {
      setMsg(err.message || 'Error handling outliers');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6 border border-[#7C3AED]/25 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Statistical Anomaly & Outlier Engine</h2>
          <p className="text-xs text-[#94A3B8] mt-1">
            Detects statistical extreme observations using Interquartile Range (IQR), Z-Score deviation, and Isolation Forest ML.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KPICard
          title="Outliers Flagged"
          value={outlierResult?.outlier_count?.toLocaleString() ?? 0}
          subtext={`${outlierResult?.outlier_percentage ?? 0}% of records`}
          icon={AlertTriangle}
          color="coral"
        />
        <KPICard
          title="Lower Threshold Bound"
          value={outlierResult?.lower_bound ?? 'N/A'}
          subtext={`Method: ${method.toUpperCase()}`}
          icon={Sliders}
          color="purple"
        />
        <KPICard
          title="Upper Threshold Bound"
          value={outlierResult?.upper_bound ?? 'N/A'}
          subtext="Values above flagged"
          icon={ShieldAlert}
          color="cyan"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls */}
        <div className="glass-panel rounded-2xl p-6 border border-[#7C3AED]/25 space-y-4">
          <h3 className="text-base font-bold font-display text-white">Detection & Handling</h3>

          <div>
            <label className="text-xs text-[#94A3B8] block mb-1">Target Numeric Column</label>
            <select
              value={column}
              onChange={(e) => setColumn(e.target.value)}
              className="w-full bg-[#0B1020] border border-[#1E2642] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#7C3AED]"
            >
              <option value="sales_amount">sales_amount</option>
              <option value="quantity">quantity</option>
              <option value="customer_age">customer_age</option>
              <option value="customer_rating">customer_rating</option>
              <option value="delivery_days">delivery_days</option>
              <option value="discount_percentage">discount_percentage</option>
            </select>
          </div>

          <div>
            <label className="text-xs text-[#94A3B8] block mb-1">Algorithm</label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="w-full bg-[#0B1020] border border-[#1E2642] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#7C3AED]"
            >
              <option value="iqr">Interquartile Range (IQR = Q3 - Q1)</option>
              <option value="zscore">Z-Score Standard Deviation</option>
              <option value="isolation_forest">Scikit-learn Isolation Forest</option>
            </select>
          </div>

          {method === 'iqr' && (
            <div>
              <label className="text-xs text-[#94A3B8] block mb-1">IQR Multiplier: {iqrMultiplier}x</label>
              <input
                type="range"
                min="1.0"
                max="3.0"
                step="0.1"
                value={iqrMultiplier}
                onChange={(e) => setIqrMultiplier(parseFloat(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
            </div>
          )}

          {method === 'zscore' && (
            <div>
              <label className="text-xs text-[#94A3B8] block mb-1">Z-Score Threshold: {zThreshold}σ</label>
              <input
                type="range"
                min="2.0"
                max="4.0"
                step="0.1"
                value={zThreshold}
                onChange={(e) => setZThreshold(parseFloat(e.target.value))}
                className="w-full accent-[#22D3EE]"
              />
            </div>
          )}

          <div>
            <label className="text-xs text-[#94A3B8] block mb-1">Handling Strategy</label>
            <select
              value={action}
              onChange={(e) => setAction(e.target.value)}
              className="w-full bg-[#0B1020] border border-[#1E2642] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#7C3AED]"
            >
              <option value="cap">Cap Extreme Values (Winsorization - Recommended)</option>
              <option value="remove">Remove Outlier Rows</option>
              <option value="flag">Add Binary Anomaly Flag Column</option>
            </select>
          </div>

          <button
            onClick={handleApply}
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#D946EF] text-xs font-bold text-white shadow-lg hover:shadow-[#7C3AED]/40 transition-all"
          >
            {loading ? 'Processing...' : 'Apply Outlier Treatment'}
          </button>

          {msg && (
            <div className="text-xs p-3 rounded-xl bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
              {msg}
            </div>
          )}
        </div>

        {/* Distribution with Anomaly Bins */}
        <div className="lg:col-span-2">
          <ChartCard title={`Distribution Histogram: ${column}`} subtitle="Highlighted bars indicate outlier territory">
            <div className="w-full h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={outlierResult?.distribution_bins || []}>
                  <XAxis dataKey="bin" stroke="#94A3B8" fontSize={9} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#11162B', borderColor: '#7C3AED', color: '#FFF' }} />
                  <Bar dataKey="count">
                    {(outlierResult?.distribution_bins || []).map((entry: any, index: number) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.is_outlier_bin ? '#F43F5E' : '#7C3AED'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      </div>
    </div>
  );
};

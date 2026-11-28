import React, { useState } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import { KPICard } from '../components/KPICard';
import { Sliders, Calendar, DollarSign, Type, Binary, CheckCircle2 } from 'lucide-react';

export const Transformation: React.FC = () => {
  const { activeDatasetId, refreshDatasets } = useDataset();
  const [column, setColumn] = useState<string>('order_date');
  const [action, setAction] = useState<string>('parse_date');
  const [loading, setLoading] = useState<boolean>(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleTransform = async () => {
    if (!activeDatasetId) return;
    try {
      setLoading(true);
      const res = await api.transformColumn(activeDatasetId, column, action);
      setMsg(res.message);
      await refreshDatasets();
    } catch (err: any) {
      setMsg(err.message || 'Transformation failed');
    } finally {
      setLoading(false);
    }
  };

  const transformPresets = [
    { name: 'Standardize Date Format', col: 'order_date', act: 'parse_date', icon: Calendar, desc: 'Converts mixed date formats to standard ISO YYYY-MM-DD' },
    { name: 'Parse Currency Strings', col: 'unit_price', act: 'clean_currency', icon: DollarSign, desc: 'Strips currency symbols (₹, Rs, $) into pure floating numbers' },
    { name: 'Trim Inconsistent Whitespace', col: 'product_category', act: 'trim_whitespace', icon: Type, desc: 'Removes leading and trailing whitespace padding' },
    { name: 'Title Case Normalization', col: 'product_category', act: 'titlecase', icon: Type, desc: 'Normalizes mixed lowercase/uppercase text categories' },
    { name: 'Min-Max Scaling [0, 1]', col: 'sales_amount', act: 'scale_minmax', icon: Sliders, desc: 'Normalizes numerical range into 0 to 1 interval' },
    { name: 'Standard Z-Score Scaling', col: 'sales_amount', act: 'scale_zscore', icon: Sliders, desc: 'Standardizes column to zero mean and unit variance' },
  ];

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6 border border-[#7C3AED]/25 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Data Transformation Studio</h2>
          <p className="text-xs text-[#94A3B8] mt-1">
            Standardizes mixed date syntaxes, currency symbols, casing, feature scaling, and one-hot categorical encodings.
          </p>
        </div>
      </div>

      {msg && (
        <div className="p-3 bg-[#10B981]/15 border border-[#10B981]/30 rounded-xl text-xs text-[#10B981] flex items-center gap-2">
          <CheckCircle2 size={16} />
          <span>{msg}</span>
        </div>
      )}

      {/* Quick Presets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {transformPresets.map((preset) => {
          const Icon = preset.icon;
          return (
            <div key={preset.name} className="glass-panel rounded-2xl p-5 border border-[#7C3AED]/20 glass-panel-hover flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-[#22D3EE] mb-3">
                  <Icon size={18} />
                  <span className="text-xs font-mono font-semibold uppercase">{preset.col}</span>
                </div>
                <h3 className="text-sm font-bold text-white font-display">{preset.name}</h3>
                <p className="text-xs text-[#94A3B8] mt-2 leading-relaxed">{preset.desc}</p>
              </div>
              <button
                onClick={async () => {
                  setColumn(preset.col);
                  setAction(preset.act);
                  if (!activeDatasetId) return;
                  try {
                    setLoading(true);
                    const res = await api.transformColumn(activeDatasetId, preset.col, preset.act);
                    setMsg(res.message);
                    await refreshDatasets();
                  } catch (e: any) {
                    setMsg(e.message);
                  } finally {
                    setLoading(false);
                  }
                }}
                disabled={loading}
                className="mt-4 w-full py-2 rounded-xl bg-[#7C3AED]/20 border border-[#7C3AED]/40 text-xs font-semibold text-white hover:bg-[#7C3AED]/40 transition-all"
              >
                Apply Preset
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

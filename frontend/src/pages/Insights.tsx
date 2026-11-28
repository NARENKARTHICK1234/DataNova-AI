import React, { useState, useEffect } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import { Sparkles, TrendingUp, Lightbulb, CheckCircle2, BookOpen } from 'lucide-react';

export const Insights: React.FC = () => {
  const { activeDatasetId } = useDataset();
  const [insightsData, setInsightsData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!activeDatasetId) return;
    const load = async () => {
      try {
        setLoading(true);
        const res = await api.getInsights(activeDatasetId);
        setInsightsData(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [activeDatasetId]);

  const story = insightsData?.storytelling || {};

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6 border border-[#7C3AED]/25 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Smart Insights & Data Storytelling</h2>
          <p className="text-xs text-[#94A3B8] mt-1">
            Automated intelligence derived from verified dataset statistics with actionable business recommendations.
          </p>
        </div>
      </div>

      {/* Structured Insights Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {(insightsData?.insights || []).map((ins: any, idx: number) => (
          <div key={idx} className="glass-panel rounded-2xl p-6 border border-[#7C3AED]/20 glass-panel-hover flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full bg-[#7C3AED]/20 text-[#22D3EE] border border-[#7C3AED]/30">
                  {ins.category}
                </span>
                <span className="text-xs font-semibold text-[#10B981]">{ins.confidence} Confidence</span>
              </div>
              <h3 className="text-base font-bold text-white font-display">{ins.title}</h3>
              <div className="text-sm font-semibold text-[#A855F7] my-2">{ins.metric}</div>
              <p className="text-xs text-[#94A3B8] leading-relaxed">{ins.explanation}</p>
            </div>
            <div className="mt-4 pt-3 border-t border-[#1E2642] flex items-start gap-2 text-xs text-[#22D3EE]">
              <Lightbulb size={16} className="shrink-0 mt-0.5" />
              <span><strong>Recommendation:</strong> {ins.recommendation}</span>
            </div>
          </div>
        ))}
      </div>

      {/* 5-Chapter Data Storytelling Narrative */}
      <div className="glass-panel rounded-2xl p-8 border border-[#7C3AED]/25 space-y-6">
        <div className="flex items-center gap-2">
          <BookOpen size={20} className="text-[#22D3EE]" />
          <h3 className="text-lg font-bold font-display text-white">Data Storytelling Narrative</h3>
        </div>

        <div className="space-y-4 text-xs leading-relaxed">
          <div className="p-4 rounded-xl bg-[#0B1020] border border-[#1E2642]">
            <h4 className="font-bold text-[#A855F7] text-sm mb-1">Chapter 1: The Raw Data Landscape</h4>
            <p className="text-[#94A3B8]">{story.chapter_1_overview}</p>
          </div>
          <div className="p-4 rounded-xl bg-[#0B1020] border border-[#1E2642]">
            <h4 className="font-bold text-[#F43F5E] text-sm mb-1">Chapter 2: Data Quality Vulnerabilities</h4>
            <p className="text-[#94A3B8]">{story.chapter_2_challenges}</p>
          </div>
          <div className="p-4 rounded-xl bg-[#0B1020] border border-[#1E2642]">
            <h4 className="font-bold text-[#22D3EE] text-sm mb-1">Chapter 3: Methodological Cleaning Interventions</h4>
            <p className="text-[#94A3B8]">{story.chapter_3_cleaning_intervention}</p>
          </div>
          <div className="p-4 rounded-xl bg-[#0B1020] border border-[#1E2642]">
            <h4 className="font-bold text-[#10B981] text-sm mb-1">Chapter 4: Emergent Patterns & Discovered Signals</h4>
            <p className="text-[#94A3B8]">{story.chapter_4_patterns}</p>
          </div>
          <div className="p-4 rounded-xl bg-[#0B1020] border border-[#1E2642]">
            <h4 className="font-bold text-[#7C3AED] text-sm mb-1">Chapter 5: Actionable Business Impact</h4>
            <p className="text-[#94A3B8]">{story.chapter_5_actionable_value}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

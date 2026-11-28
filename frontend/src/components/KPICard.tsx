import React from 'react';
import { LucideIcon } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string | number;
  subtext?: string;
  icon: LucideIcon;
  trend?: string;
  trendPositive?: boolean;
  color?: 'purple' | 'cyan' | 'magenta' | 'emerald' | 'amber' | 'blue' | 'coral';
}

export const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  subtext,
  icon: Icon,
  trend,
  trendPositive = true,
  color = 'purple'
}) => {
  const colorSchemes = {
    purple: {
      border: 'border-[#7C3AED]/30 hover:border-[#7C3AED]/60',
      iconBg: 'bg-[#7C3AED]/15 text-[#A855F7]',
      glow: 'shadow-[0_0_20px_rgba(124,58,237,0.15)]'
    },
    cyan: {
      border: 'border-[#22D3EE]/30 hover:border-[#22D3EE]/60',
      iconBg: 'bg-[#22D3EE]/15 text-[#22D3EE]',
      glow: 'shadow-[0_0_20px_rgba(34,211,238,0.15)]'
    },
    magenta: {
      border: 'border-[#D946EF]/30 hover:border-[#D946EF]/60',
      iconBg: 'bg-[#D946EF]/15 text-[#D946EF]',
      glow: 'shadow-[0_0_20px_rgba(217,70,239,0.15)]'
    },
    emerald: {
      border: 'border-[#10B981]/30 hover:border-[#10B981]/60',
      iconBg: 'bg-[#10B981]/15 text-[#10B981]',
      glow: 'shadow-[0_0_20px_rgba(16,185,129,0.15)]'
    },
    amber: {
      border: 'border-[#F59E0B]/30 hover:border-[#F59E0B]/60',
      iconBg: 'bg-[#F59E0B]/15 text-[#F59E0B]',
      glow: 'shadow-[0_0_20px_rgba(245,158,11,0.15)]'
    },
    blue: {
      border: 'border-[#2563EB]/30 hover:border-[#2563EB]/60',
      iconBg: 'bg-[#2563EB]/15 text-[#2563EB]',
      glow: 'shadow-[0_0_20px_rgba(37,99,235,0.15)]'
    },
    coral: {
      border: 'border-[#F43F5E]/30 hover:border-[#F43F5E]/60',
      iconBg: 'bg-[#F43F5E]/15 text-[#F43F5E]',
      glow: 'shadow-[0_0_20px_rgba(244,63,94,0.15)]'
    }
  };

  const scheme = colorSchemes[color] || colorSchemes.purple;

  return (
    <div className={`glass-panel rounded-2xl p-5 border ${scheme.border} ${scheme.glow} glass-panel-hover transition-all flex flex-col justify-between`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-[#94A3B8] tracking-wider uppercase">{title}</span>
        <div className={`p-2.5 rounded-xl ${scheme.iconBg}`}>
          <Icon size={18} />
        </div>
      </div>
      <div className="mt-4">
        <div className="text-2xl font-bold font-display text-white tracking-tight">{value}</div>
        <div className="flex items-center justify-between mt-1">
          {subtext && <span className="text-xs text-[#94A3B8]">{subtext}</span>}
          {trend && (
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
              trendPositive ? 'bg-[#10B981]/20 text-[#10B981]' : 'bg-[#F43F5E]/20 text-[#F43F5E]'
            }`}>
              {trend}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { Briefcase, Building2, Leaf } from 'lucide-react';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';

export interface SdgCardProps {
  goalNumber: 8 | 11 | 12;
  title: string;
  subtitle: string;
  targetText: string;
  metricHighlight: string;
}

export const SdgCard: React.FC<SdgCardProps> = ({
  goalNumber,
  title,
  subtitle,
  targetText,
  metricHighlight,
}) => {
  const configs = {
    8: {
      color: '#A21942',
      border: 'border-[#A21942]/40',
      icon: Briefcase,
      badge: 'sdg8' as const,
    },
    11: {
      color: '#FD9D24',
      border: 'border-[#FD9D24]/40',
      icon: Building2,
      badge: 'sdg11' as const,
    },
    12: {
      color: '#BF8B2E',
      border: 'border-[#BF8B2E]/40',
      icon: Leaf,
      badge: 'sdg12' as const,
    },
  };

  const conf = configs[goalNumber];
  const Icon = conf.icon;

  return (
    <Card hoverEffect className={`p-5 flex flex-col justify-between border ${conf.border}`}>
      <div>
        <div className="flex items-center justify-between mb-3">
          <Badge variant={conf.badge} size="md" icon={<Icon className="w-3.5 h-3.5" />}>
            UN SDG {goalNumber}
          </Badge>
          <span
            className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-black text-xs shadow-sm border border-white/20"
            style={{ backgroundColor: conf.color }}
          >
            {goalNumber}
          </span>
        </div>

        <h4 className="text-base font-bold text-white leading-snug">
          {title}
        </h4>
        <p className="text-xs text-[#B4C8C0] mt-1.5 line-clamp-2 leading-relaxed">
          {subtitle}
        </p>

        <div className="mt-3.5 p-3 rounded-xl bg-[#031F1B]/80 border border-white/10">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#A0B7AD] block mb-1">
            Focus Indicator
          </span>
          <p className="text-xs font-semibold text-[#6EE7B7]">
            {metricHighlight}
          </p>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-white/10 text-xs text-[#A0B7AD] italic">
        {targetText}
      </div>
    </Card>
  );
};

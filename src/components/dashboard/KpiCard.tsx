import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line } from 'recharts';
import { Card } from '../common/Card';
import { cn } from '../../lib/utils';

export interface KpiCardProps {
  title: string;
  metric: string;
  unit?: string;
  change?: number;
  changeLabel?: string;
  icon: React.ReactNode;
  iconBg?: string;
  sparklineData?: { val: number }[];
  accentColor?: string;
  subtitle?: string;
  className?: string;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  metric,
  unit,
  change,
  changeLabel = 'vs prev. period',
  icon,
  iconBg = 'bg-[#031F1B]/90 text-[#6EE7B7] border border-white/10',
  sparklineData = [
    { val: 12 },
    { val: 18 },
    { val: 15 },
    { val: 24 },
    { val: 22 },
    { val: 28 },
    { val: 34 },
  ],
  accentColor = '#10B981',
  subtitle,
  className,
}) => {
  const isPositive = change !== undefined && change > 0;
  const isNegative = change !== undefined && change < 0;

  return (
    <Card hoverEffect className={cn('p-5 flex flex-col justify-between shadow-glass border border-white/10 min-h-[160px]', className)}>
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-xs font-semibold text-[#B4C8C0] uppercase tracking-wider truncate">
            {title}
          </span>
          <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm', iconBg)}>
            {icon}
          </div>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {metric}
          </span>
          {unit && (
            <span className="text-xs font-bold text-[#A7F3D0]">
              {unit}
            </span>
          )}
        </div>

        {subtitle && (
          <p className="text-xs text-[#A0B7AD] mt-1 line-clamp-1">{subtitle}</p>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
        {change !== undefined ? (
          <div className="flex items-center gap-1.5 text-xs font-semibold">
            <span
              className={cn(
                'inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg border text-xs font-bold',
                isPositive && 'bg-[#07845F]/30 border-[#07845F]/50 text-[#6EE7B7]',
                isNegative && 'bg-rose-500/20 border-rose-500/40 text-rose-300',
                !isPositive && !isNegative && 'bg-white/10 border-white/20 text-white'
              )}
            >
              {isPositive && <TrendingUp className="w-3 h-3" />}
              {isNegative && <TrendingDown className="w-3 h-3" />}
              {!isPositive && !isNegative && <Minus className="w-3 h-3" />}
              {Math.abs(change)}%
            </span>
            <span className="text-[#A0B7AD] truncate text-[11px] font-normal">{changeLabel}</span>
          </div>
        ) : (
          <div />
        )}

        {/* Small trend sparkline */}
        <div className="w-20 h-8 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sparklineData}>
              <Line
                type="monotone"
                dataKey="val"
                stroke={accentColor}
                strokeWidth={2.5}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Card>
  );
};

export const GlassKpiCard = KpiCard;

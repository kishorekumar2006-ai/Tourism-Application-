import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { MonumentRankingItem } from '../../services/api';
import { EmptyState } from '../common/EmptyState';
import { Landmark } from 'lucide-react';

interface TopDestinationsChartProps {
  data?: MonumentRankingItem[];
  height?: number;
}

export const TopDestinationsChart: React.FC<TopDestinationsChartProps> = ({ data, height = 340 }) => {
  if (!data || data.length === 0) {
    return (
      <EmptyState
        title="No Heritage Monument Data"
        description="Connect to R backend service to visualize empirical ASI monument footfalls."
        icon={<Landmark className="w-6 h-6 text-mintAccent" />}
      />
    );
  }

  const sorted = [...data]
    .slice(0, 8)
    .map((item) => ({
      name: item.monument,
      rank: item.rank,
      visitors: item.visitors,
      visitorsMillion: Number((item.visitors / 1e6).toFixed(2)),
      sharePct: item.share_pct,
    }));

  const colors = [
    '#34D399',
    '#10B981',
    '#059669',
    '#047857',
    '#38BDF8',
    '#0EA5E9',
    '#0284C7',
    '#FBBF24',
  ];

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <BarChart
          layout="vertical"
          data={sorted}
          margin={{ top: 10, right: 30, bottom: 10, left: 130 }}
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(110, 231, 183, 0.12)" />
          <XAxis
            type="number"
            stroke="#6EE7B7"
            fontSize={12}
            tickLine={false}
            tickFormatter={(v) => `${v}M`}
          />
          <YAxis
            type="category"
            dataKey="name"
            stroke="#FFFFFF"
            fontSize={11}
            tickLine={false}
            axisLine={{ stroke: 'rgba(110, 231, 183, 0.25)' }}
            width={140}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const item = payload[0].payload;
                return (
                  <div className="glass-panel p-3.5 rounded-xl shadow-glass text-xs border border-mintAccent/30">
                    <p className="font-bold text-white">#{item.rank} {item.name}</p>
                    <div className="space-y-1 font-medium mt-1.5">
                      <p className="text-emerald-400">
                        Ticketed Footfall: <span className="font-bold text-white">{item.visitors.toLocaleString()}</span>
                      </p>
                      <p className="text-amber-300 text-[11px] pt-1 border-t border-mintAccent/15">
                        National Share: {item.sharePct}%
                      </p>
                    </div>
                  </div>
                );
              }
              return null;
            }}
          />
          <Bar dataKey="visitorsMillion" radius={[0, 6, 6, 0]} maxBarSize={22}>
            {sorted.map((_, index) => (
              <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

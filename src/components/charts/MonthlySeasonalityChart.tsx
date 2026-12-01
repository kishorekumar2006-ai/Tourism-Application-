import React from 'react';
import { EmptyState } from '../common/EmptyState';
import { Calendar } from 'lucide-react';

interface MonthlySeasonalityChartProps {
  height?: number;
}

export const MonthlySeasonalityChart: React.FC<MonthlySeasonalityChartProps> = () => {
  return (
    <EmptyState
      title="Monthly Seasonality Analysis"
      description="Monthly seasonality dynamics are available in the Visitor Patterns module powered by Table 2.2.1."
      icon={<Calendar className="w-6 h-6 text-mintAccent" />}
    />
  );
};

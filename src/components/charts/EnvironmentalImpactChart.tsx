import React from 'react';
import { EmptyState } from '../common/EmptyState';
import { Leaf } from 'lucide-react';

interface EnvironmentalImpactChartProps {
  height?: number;
}

export const EnvironmentalImpactChart: React.FC<EnvironmentalImpactChartProps> = () => {
  return (
    <EmptyState
      title="Environmental Measurements Not Available"
      description="The official compendium (Table 12) tracks data availability status across energy, water, waste, and emissions. Direct operational measurements are not yet published."
      icon={<Leaf className="w-6 h-6 text-mintAccent" />}
    />
  );
};

import React from 'react';
import { cn } from '../../lib/utils';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'emerald' | 'navy' | 'outline' | 'slate' | 'amber' | 'rose' | 'sdg8' | 'sdg11' | 'sdg12' | 'glass';
  size?: 'sm' | 'md';
  className?: string;
  icon?: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'emerald',
  size = 'md',
  className,
  icon,
}) => {
  const variantStyles = {
    emerald: 'bg-[#07845F]/30 text-[#A7F3D0] border-[#07845F]/60 shadow-xs',
    glass: 'bg-white/10 text-white border-white/20 shadow-xs',
    navy: 'bg-[#031F1B]/90 text-[#D1DED8] border-white/15',
    outline: 'bg-transparent text-white border-white/25',
    slate: 'bg-white/10 text-[#D1DED8] border-white/15',
    amber: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    rose: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
    sdg8: 'bg-[#A21942]/30 text-[#fca5a5] border-[#A21942]/60',
    sdg11: 'bg-[#FD9D24]/30 text-[#fde047] border-[#FD9D24]/60',
    sdg12: 'bg-[#BF8B2E]/30 text-[#fef08a] border-[#BF8B2E]/60',
  };

  const sizeStyles = {
    sm: 'text-[11px] px-2.5 py-0.5 gap-1 font-semibold tracking-wide',
    md: 'text-xs px-3 py-1 gap-1.5 font-semibold tracking-wide',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border',
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  );
};

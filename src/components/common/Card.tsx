import React from 'react';
import { cn } from '../../lib/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  hoverEffect?: boolean;
  elevated?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className,
  hoverEffect = false,
  elevated = false,
  ...props
}) => {
  return (
    <div
      className={cn(
        elevated ? 'glass-panel-elevated' : 'glass-panel',
        'rounded-2xl transition-all duration-300 relative overflow-hidden',
        hoverEffect && 'glass-panel-hover',
        className
      )}
      {...props}
    >
      {/* Subtle top specular light edge */}
      <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/15 to-transparent pointer-events-none" />
      {children}
    </div>
  );
};

export const GlassCard = Card;

interface CardHeaderProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}

export const CardHeader: React.FC<CardHeaderProps> = ({
  title,
  subtitle,
  action,
  icon,
  className,
}) => {
  return (
    <div
      className={cn(
        'p-5 border-b border-white/10 flex items-center justify-between gap-4',
        className
      )}
    >
      <div className="flex items-center gap-3.5 min-w-0">
        {icon && (
          <div className="w-10 h-10 rounded-xl bg-[#031F1B]/80 text-[#6EE7B7] flex items-center justify-center shrink-0 border border-white/10 shadow-sm">
            {icon}
          </div>
        )}
        <div className="min-w-0">
          <h3 className="text-base sm:text-lg font-bold text-white tracking-wide truncate">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs text-[#B4C8C0] mt-0.5 leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};

export const CardContent: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className,
}) => {
  return <div className={cn('p-5 text-[#D1DED8]', className)}>{children}</div>;
};

export const CardFooter: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className,
}) => {
  return (
    <div
      className={cn(
        'p-4 px-5 border-t border-white/10 bg-[#031F1B]/40 text-[#A0B7AD] rounded-b-2xl',
        className
      )}
    >
      {children}
    </div>
  );
};

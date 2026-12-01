import React from 'react';
import { cn } from '../../lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'glass';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  isLoading = false,
  className,
  disabled,
  ...props
}) => {
  const variantStyles = {
    primary:
      'bg-gradient-to-r from-[#07845F] to-[#044E3B] hover:from-[#059669] hover:to-[#042F2A] text-white shadow-md border border-[#10B981]/40 active:scale-[0.98]',
    secondary:
      'bg-[#031F1B]/90 hover:bg-[#042F2A] text-[#6EE7B7] border border-white/15 shadow-sm active:scale-[0.98]',
    outline:
      'bg-white/5 hover:bg-white/15 text-white border border-white/20 backdrop-blur-md shadow-sm active:scale-[0.98]',
    glass:
      'bg-[#042F2A]/80 hover:bg-[#064E3B] text-white border border-white/20 backdrop-blur-md shadow-glass active:scale-[0.98]',
    ghost:
      'bg-transparent hover:bg-white/10 text-[#D1DED8] hover:text-white',
    danger:
      'bg-rose-600 hover:bg-rose-500 text-white shadow-sm border border-rose-400/30',
  };

  const sizeStyles = {
    sm: 'text-xs px-3 py-1.5 rounded-xl gap-1.5 font-semibold',
    md: 'text-sm px-4 py-2 rounded-xl gap-2 font-semibold',
    lg: 'text-base px-5 py-2.5 rounded-xl gap-2.5 font-bold',
  };

  return (
    <button
      disabled={disabled || isLoading}
      className={cn(
        'inline-flex items-center justify-center transition-all duration-200 select-none disabled:opacity-50 disabled:cursor-not-allowed',
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {isLoading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : (
        icon && iconPosition === 'left' && <span className="shrink-0">{icon}</span>
      )}
      {children}
      {!isLoading && icon && iconPosition === 'right' && <span className="shrink-0">{icon}</span>}
    </button>
  );
};

export const GlassButton = (props: ButtonProps) => <Button variant="glass" {...props} />;

import { ButtonHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', ...props }, ref) => {
    return (
      <button
        className={cn(
          'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50',
          {
            'bg-gradient-to-r from-green-600 to-green-700 text-white hover:from-green-700 hover:to-green-800 shadow-lg shadow-green-500/30 font-semibold': variant === 'default',
            'bg-destructive text-destructive-foreground hover:bg-destructive/90': variant === 'destructive',
            'border-2 border-stone-300 dark:border-stone-600 bg-white/80 dark:bg-gray-800/80 hover:bg-stone-50 dark:hover:bg-gray-700 text-stone-700 dark:text-stone-300 font-medium': variant === 'outline',
            'bg-stone-100 dark:bg-gray-700 text-stone-800 dark:text-stone-200 hover:bg-stone-200 dark:hover:bg-gray-600': variant === 'secondary',
            'hover:bg-stone-100 dark:hover:bg-gray-700 text-stone-700 dark:text-stone-300': variant === 'ghost',
            'text-green-700 dark:text-green-400 underline-offset-4 hover:underline font-medium': variant === 'link',
            'h-10 px-4 py-2': size === 'default',
            'h-9 rounded-md px-3': size === 'sm',
            'h-11 rounded-md px-8': size === 'lg',
            'h-10 w-10': size === 'icon',
          },
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);

Button.displayName = 'Button';

export default Button;


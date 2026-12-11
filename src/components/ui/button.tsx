import type { ButtonHTMLAttributes } from 'react';
import { LoaderCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

const variants = {
  default: 'bg-primary text-primary-foreground shadow-sm hover:opacity-90',
  destructive: 'bg-destructive text-white shadow-sm hover:opacity-90',
  outline: 'border border-border bg-card text-foreground shadow-sm hover:bg-accent hover:text-accent-foreground',
  secondary: 'bg-secondary text-secondary-foreground shadow-sm hover:opacity-85',
  ghost: 'text-foreground hover:bg-accent hover:text-accent-foreground',
  link: 'text-primary underline-offset-4 hover:underline',
} as const;
const sizes = { default: 'h-10 px-4 py-2', sm: 'h-9 rounded-md px-3', lg: 'h-11 rounded-md px-8', icon: 'h-10 w-10' } as const;
export type ButtonVariant = keyof typeof variants;
export type ButtonSize = keyof typeof sizes;
type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: ButtonSize; loading?: boolean };
export function Button({ className, variant='default', size='default', loading=false, disabled, children, ...props }: Props) {
  return <button data-slot="button" className={cn('inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50', variants[variant], sizes[size], className)} disabled={disabled || loading} {...props}>
    {loading && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}{children}
  </button>;
}

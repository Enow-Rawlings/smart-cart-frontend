import { cn } from '../../lib/cn';

const VARIANTS = {
  default:  'badge-default',
  accent:   'badge-accent',
  green:    'badge-green',
  red:      'badge-red',
  amber:    'badge-amber',
  blue:     'badge-blue',
  emerald:  'badge-emerald',
  dark:     'badge-dark',
};

export default function Badge({ variant = 'default', className, children }) {
  return (
    <span className={cn('badge', VARIANTS[variant], className)}>
      {children}
    </span>
  );
}

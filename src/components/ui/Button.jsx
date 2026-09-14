import { forwardRef } from 'react';
import { cn } from '../../lib/cn';
import Spinner from './Spinner';

const VARIANTS = {
  primary:   'btn-primary',
  secondary: 'btn-secondary',
  outline:   'btn-outline',
  ghost:     'btn-ghost',
  danger:    'btn-danger',
};
const SIZES = {
  sm: 'btn-sm',
  md: '',
  lg: 'btn-lg',
  xl: 'btn-xl',
  icon: 'btn-icon',
  'icon-sm': 'btn-icon-sm',
  'icon-round': 'btn-icon-round',
};

const Button = forwardRef(function Button(
  { variant = 'primary', size = 'md', loading = false, disabled, className, children, ...props },
  ref
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn('btn', VARIANTS[variant], SIZES[size], className)}
      {...props}
    >
      {loading ? <Spinner size={14} /> : children}
    </button>
  );
});

export default Button;

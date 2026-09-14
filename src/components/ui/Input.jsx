import { forwardRef } from 'react';
import { cn } from '../../lib/cn';

const Input = forwardRef(function Input(
  { label, error, hint, prefix, suffix, className, ...props },
  ref
) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="form-label">{label}</label>}
      <div className="relative flex items-center">
        {prefix && (
          <span className="absolute left-3.5 flex items-center pointer-events-none"
            style={{ color: 'var(--text-4)' }}>
            {prefix}
          </span>
        )}
        <input
          ref={ref}
          className={cn(
            'input-field',
            prefix && 'pl-10',
            suffix && 'pr-10',
            error && 'border-red-400 focus:!shadow-[0_0_0_3px_rgba(239,68,68,0.15)]',
            className
          )}
          {...props}
        />
        {suffix && (
          <span className="absolute right-3.5 flex items-center"
            style={{ color: 'var(--text-4)' }}>
            {suffix}
          </span>
        )}
      </div>
      {error && <p className="form-error">{error}</p>}
      {hint && !error && <p className="form-help">{hint}</p>}
    </div>
  );
});

export default Input;

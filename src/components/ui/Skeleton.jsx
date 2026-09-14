import { cn } from '../../lib/cn';

export function Skeleton({ className, style }) {
  return <div className={cn('skeleton', className)} style={style} />;
}

export function SkeletonText({ lines = 2, className }) {
  return (
    <div className={cn('space-y-2', className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className="h-3.5 rounded-full"
          style={{ width: i === lines - 1 ? '60%' : '100%' }}
        />
      ))}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="card overflow-hidden">
      <Skeleton className="rounded-none" style={{ aspectRatio: '3/4' }} />
      <div className="p-4 space-y-3">
        <Skeleton className="h-3 w-1/3 rounded-full" />
        <Skeleton className="h-4 w-full rounded-full" />
        <Skeleton className="h-4 w-3/4 rounded-full" />
        <Skeleton className="h-5 w-1/4 rounded-full" />
        <Skeleton className="h-9 w-full rounded-lg mt-1" />
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 6, cols = 'sm:grid-cols-2 lg:grid-cols-3' }) {
  return (
    <div className={`grid grid-cols-2 ${cols} gap-5`}>
      {Array.from({ length: count }).map((_, i) => <SkeletonCard key={i} />)}
    </div>
  );
}

export function SkeletonStat() {
  return (
    <div className="stat-card">
      <Skeleton className="h-8 w-8 rounded-lg mb-4" />
      <Skeleton className="h-3 w-20 rounded-full mb-2.5" />
      <Skeleton className="h-8 w-24 rounded-lg" />
    </div>
  );
}

export function SkeletonTableRow({ cols = 4 }) {
  return (
    <tr>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-4 py-3.5">
          <Skeleton className="h-4 rounded-full" style={{ width: ['55%','70%','40%','50%'][i % 4] }} />
        </td>
      ))}
    </tr>
  );
}

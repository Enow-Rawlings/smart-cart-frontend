/**
 * Legacy shim — re-exports everything from components/ui/Skeleton
 * so old imports like `import { SkeletonTableRow } from '../components/Skeleton'` still work.
 */
export {
  Skeleton,
  SkeletonText,
  SkeletonCard,
  SkeletonGrid,
  SkeletonStat,
  SkeletonTableRow,
  SkeletonAvatar,
} from './ui/Skeleton';

// Extra aliases used by old code
export { SkeletonStat as SkeletonStatCard } from './ui/Skeleton';
export { Skeleton as SkeletonBlock } from './ui/Skeleton';

// Named export wrappers that old code references as SkeletonProductGrid / SkeletonProductCard
export { SkeletonGrid as SkeletonProductGrid } from './ui/Skeleton';
export { SkeletonCard as SkeletonProductCard } from './ui/Skeleton';

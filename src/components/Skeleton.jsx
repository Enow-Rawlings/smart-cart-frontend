// Base pulse block — the building unit for all skeleton layouts
export function SkeletonBlock({ className = '' }) {
  return <div className={`bg-slate-200 rounded animate-pulse ${className}`} />;
}

// Mimics ProductCard / RecommendationCard layout
export function SkeletonProductCard() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <SkeletonBlock className="aspect-square w-full rounded-none" />
      <div className="p-4 space-y-2">
        <SkeletonBlock className="h-3 w-16" />
        <SkeletonBlock className="h-4 w-3/4" />
        <SkeletonBlock className="h-5 w-1/3 mt-2" />
        <SkeletonBlock className="h-9 w-full mt-3 rounded-lg" />
      </div>
    </div>
  );
}

// A grid of product card skeletons — pass count to match expected layout
export function SkeletonProductGrid({ count = 6, cols = 'sm:grid-cols-2 lg:grid-cols-3' }) {
  return (
    <div className={`grid grid-cols-1 ${cols} gap-6`}>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonProductCard key={i} />
      ))}
    </div>
  );
}

// Mimics a table row — for admin tables and order lists
export function SkeletonTableRow({ cols = 4 }) {
  return (
    <tr className="border-t border-slate-100">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-5 py-3.5">
          <SkeletonBlock className="h-4 w-full max-w-[120px]" />
        </td>
      ))}
    </tr>
  );
}

// Mimics a stat card (used across dashboards)
export function SkeletonStatCard() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <SkeletonBlock className="w-9 h-9 rounded-lg mb-4" />
      <SkeletonBlock className="h-3 w-20 mb-2" />
      <SkeletonBlock className="h-6 w-16" />
    </div>
  );
}
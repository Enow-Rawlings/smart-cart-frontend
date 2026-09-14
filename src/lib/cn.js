/**
 * Minimal className merger — avoids pulling in clsx/tailwind-merge deps.
 * Filters falsy values and joins with a space.
 */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

export default function Skeleton({ className = '', rounded = 'rounded-2xl' }) {
  return (
    <div
      className={`shimmer ${rounded} ${className}`}
      aria-hidden="true"
      role="presentation"
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="w-[196px] shrink-0 rounded-[22px] bg-white/70 p-2.5">
      <Skeleton className="h-36 w-full" rounded="rounded-[18px]" />
      <Skeleton className="mt-3 h-4 w-4/5" rounded="rounded-md" />
      <Skeleton className="mt-2 h-3 w-full" rounded="rounded-md" />
      <div className="mt-3 flex items-center justify-between">
        <Skeleton className="h-5 w-16" rounded="rounded-md" />
        <Skeleton className="h-9 w-9" rounded="rounded-full" />
      </div>
    </div>
  );
}

export function RowSkeleton() {
  return (
    <div className="flex items-center gap-3 py-3.5">
      <Skeleton className="h-16 w-16 shrink-0" rounded="rounded-2xl" />
      <div className="min-w-0 flex-1">
        <Skeleton className="h-4 w-3/5" rounded="rounded-md" />
        <Skeleton className="mt-2 h-3 w-4/5" rounded="rounded-md" />
        <Skeleton className="mt-2 h-4 w-14" rounded="rounded-md" />
      </div>
      <Skeleton className="h-11 w-11" rounded="rounded-full" />
    </div>
  );
}

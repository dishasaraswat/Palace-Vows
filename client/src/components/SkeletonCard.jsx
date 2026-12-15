export function CardSkeleton() {
  return (
    <div className="card animate-pulse">
      <div className="h-52 bg-blush" />
      <div className="space-y-3 p-4">
        <div className="h-3 w-24 rounded-full bg-blush" />
        <div className="h-5 w-3/4 rounded-full bg-blush" />
        <div className="h-3.5 w-1/2 rounded-full bg-blush/80" />
        <div className="h-4 w-1/3 rounded-full bg-blush/80" />
        <div className="flex gap-2 pt-2">
          <div className="h-9 flex-1 rounded-full bg-blush" />
          <div className="h-9 flex-1 rounded-full bg-blush" />
        </div>
      </div>
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-[88vh] bg-wine/90" />
      <div className="mx-auto -mt-10 max-w-5xl px-4">
        <div className="h-24 rounded-3xl bg-white shadow-card" />
      </div>
      <div className="mx-auto max-w-7xl px-4 py-16">
        <div className="h-8 w-56 rounded-full bg-blush" />
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    </div>
  );
}

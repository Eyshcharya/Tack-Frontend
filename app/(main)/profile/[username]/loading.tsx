export default function ProfileViewLoading() {
  return (
    <div className="mx-auto max-w-2xl py-8 px-4">
      <div className="rounded-xl border bg-card p-6 space-y-6 animate-pulse">
        <div className="flex flex-col items-center gap-4">
          <div className="size-28 rounded-full bg-muted" />
          <div className="space-y-2 flex flex-col items-center">
            <div className="h-6 w-36 rounded bg-muted" />
            <div className="h-4 w-24 rounded bg-muted" />
          </div>
          <div className="h-4 w-64 rounded bg-muted" />
        </div>
        <div className="space-y-3">
          <div className="h-4 w-28 rounded bg-muted" />
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-7 w-20 rounded-full bg-muted" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

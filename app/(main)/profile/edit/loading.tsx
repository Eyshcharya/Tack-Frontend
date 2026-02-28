export default function ProfileEditLoading() {
  return (
    <div className="mx-auto max-w-2xl py-8 px-4">
      <div className="rounded-xl border bg-card p-6 space-y-6 animate-pulse">
        <div className="space-y-2">
          <div className="h-6 w-32 rounded bg-muted" />
          <div className="h-4 w-48 rounded bg-muted" />
        </div>
        <div className="flex justify-center">
          <div className="size-28 rounded-full bg-muted" />
        </div>
        <div className="space-y-4">
          <div className="h-9 rounded-md bg-muted" />
          <div className="h-20 rounded-md bg-muted" />
          <div className="h-24 rounded-md bg-muted" />
          <div className="flex gap-3">
            <div className="h-9 flex-1 rounded-md bg-muted" />
            <div className="h-9 flex-1 rounded-md bg-muted" />
          </div>
        </div>
      </div>
    </div>
  );
}

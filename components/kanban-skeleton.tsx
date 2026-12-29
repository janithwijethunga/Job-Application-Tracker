import { STAGES } from "@/lib/stages";

export function KanbanSkeleton() {
  return (
    <main
      id="main"
      aria-busy="true"
      className="page-container-wide flex-1 animate-pulse py-8"
    >
      <p className="sr-only" role="status">
        Loading your board
      </p>
      <div className="h-10 w-64 rounded-lg bg-border" />
      <div className="mt-2 h-5 w-72 max-w-full rounded-lg bg-muted" />
      <div className="mt-8 h-53 rounded-2xl border bg-card lg:h-36" />
      <div className="mt-6 flex gap-4 overflow-hidden">
        {STAGES.map((stage) => (
          <div
            key={stage.name}
            className="h-80 w-72 shrink-0 space-y-2 rounded-2xl bg-muted p-2 lg:w-auto lg:min-w-64 lg:flex-1"
          >
            <div className="m-2 h-5 w-24 rounded-lg bg-border" />
            <div className="h-24 rounded-xl border bg-card" />
            <div className="h-24 rounded-xl border bg-card" />
          </div>
        ))}
      </div>
    </main>
  );
}

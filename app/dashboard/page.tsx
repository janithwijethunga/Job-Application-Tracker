import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import CreateJobApplicationDialog from "@/components/create-job-dialog";
import KanbanBoard from "@/components/kanban-board";
import { KanbanSkeleton } from "@/components/kanban-skeleton";
import { getSession } from "@/lib/auth/auth";
import { getUserBoard, initializeUserBoard } from "@/lib/data/boards";
import { getStage } from "@/lib/stages";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false },
};

async function getBoard(userId: string) {
  "use cache";

  return getUserBoard(userId);
}

async function DashboardPage() {
  const session = await getSession();

  // Validate session before querying
  if (!session?.user) {
    redirect("/sign-in");
  }

  let board = await getBoard(session.user.id);
  if (!board) {
    await initializeUserBoard(session.user.id);
    board = await getUserBoard(session.user.id);
  }

  // Compute live stats from board
  const allColumns = board?.columns || [];
  const totalApplications = allColumns.reduce(
    (acc, col) => acc + (col.jobApplications?.length || 0),
    0,
  );

  const activeInterviews = allColumns
    .filter((col) => /interview|screening|tech/i.test(col.name))
    .reduce((acc, col) => acc + (col.jobApplications?.length || 0), 0);

  const offersReceived = allColumns
    .filter((col) => /offer/i.test(col.name))
    .reduce((acc, col) => acc + (col.jobApplications?.length || 0), 0);

  const sentApplications = allColumns
    .filter((col) => col.name !== "Wish List")
    .reduce((acc, col) => acc + col.jobApplications.length, 0);

  const offerRate =
    sentApplications > 0
      ? `${Math.round((offersReceived / sentApplications) * 100)}%`
      : "0%";

  const stats = [
    { label: "Total jobs", value: totalApplications },
    { label: "Interviewing", value: activeInterviews },
    { label: "Offers", value: offersReceived },
    { label: "Offer rate", value: offerRate },
  ];

  const firstName = session.user.name?.split(" ")[0];
  const firstColumn = allColumns[0];

  return (
    <main id="main" className="page-container-wide flex-1 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tighter sm:text-4xl">
            {firstName ? `Welcome back, ${firstName}` : "Welcome back"}
          </h1>
          <p className="mt-1 text-muted-foreground">
            Drag a job to a new stage when something changes.
          </p>
        </div>
        {board && firstColumn && (
          <CreateJobApplicationDialog
            variant="primary"
            columnId={firstColumn._id}
            columnName={firstColumn.name}
            boardId={board._id}
          />
        )}
      </div>

      <section
        aria-label="Progress"
        className="mt-8 rounded-2xl border bg-card p-5 sm:p-6"
      >
        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label}>
              <dt className="text-sm text-muted-foreground">{stat.label}</dt>
              <dd className="mt-1 text-4xl font-semibold tracking-tighter tabular-nums">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
        {/* Each stage's share of all jobs. The columns below give the counts. */}
        <div
          aria-hidden="true"
          className="mt-6 flex h-2 gap-1 overflow-hidden rounded-full bg-muted"
        >
          {allColumns
            .filter((col) => col.jobApplications.length > 0)
            .map((col) => (
              <span
                key={col._id}
                className={cn("rounded-full", getStage(col.name).dot)}
                style={{ flexGrow: col.jobApplications.length }}
              />
            ))}
        </div>
      </section>

      <div className="mt-6">
        {board ? (
          <KanbanBoard board={board} />
        ) : (
          <div className="rounded-xl border bg-card px-6 py-16 text-center">
            <h2 className="font-semibold">We couldn&apos;t find your board</h2>
            <p className="mt-1 text-muted-foreground">
              Refresh the page to try again.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

export default function Dashboard() {
  return (
    <Suspense fallback={<KanbanSkeleton />}>
      <DashboardPage />
    </Suspense>
  );
}

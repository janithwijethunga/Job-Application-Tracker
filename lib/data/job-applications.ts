import type { Transaction } from "firebase-admin/firestore";
import { collections, db } from "../firebase";

const ORDER_STEP = 100;

export interface JobApplicationFields {
  company: string;
  position: string;
  location?: string;
  notes?: string;
  salary?: string;
  jobUrl?: string;
  tags?: string[];
  description?: string;
}

export interface NewJobApplication extends JobApplicationFields {
  columnId: string;
  boardId: string;
}

export interface JobApplicationUpdates extends Partial<JobApplicationFields> {
  columnId?: string;
  /** Position in the column, counted without the application itself. */
  order?: number;
}

type Result = { id: string; error?: undefined } | { error: string };

/** Ids come from the client, and `doc()` throws on an empty or nested path. */
function isDocId(id: unknown): id is string {
  return typeof id === "string" && id !== "" && !id.includes("/");
}

/** Firestore has no schema, so only these fields are ever copied from input. */
function pickFields(input: Partial<JobApplicationFields>) {
  return {
    company: input.company,
    position: input.position,
    location: input.location,
    notes: input.notes,
    salary: input.salary,
    jobUrl: input.jobUrl,
    tags: input.tags,
    description: input.description,
  };
}

async function getColumnJobs(tx: Transaction, columnId: string) {
  const snap = await tx.get(
    collections.jobApplications.where("columnId", "==", columnId)
  );

  return snap.docs
    .map((doc) => ({
      id: doc.id,
      ref: doc.ref,
      order: (doc.data().order as number) ?? 0,
    }))
    .sort((a, b) => a.order - b.order);
}

export async function createJob(
  userId: string,
  data: NewJobApplication
): Promise<Result> {
  const { boardId, columnId } = data;

  if (!data.company || !data.position || !columnId || !boardId) {
    return { error: "Missing required fields" };
  }
  if (!isDocId(boardId)) return { error: "Board not found" };
  if (!isDocId(columnId)) return { error: "Column not found" };

  return db.runTransaction(async (tx): Promise<Result> => {
    const [board, column] = await tx.getAll(
      collections.boards.doc(boardId),
      collections.columns.doc(columnId)
    );

    if (board.data()?.userId !== userId) return { error: "Board not found" };
    if (column.data()?.boardId !== boardId) return { error: "Column not found" };

    const lastJob = (await getColumnJobs(tx, columnId)).at(-1);
    const now = new Date();
    const ref = collections.jobApplications.doc();

    tx.create(ref, {
      ...pickFields(data),
      tags: data.tags ?? [],
      status: "applied",
      order: lastJob ? lastJob.order + ORDER_STEP : 0,
      columnId,
      boardId,
      userId,
      createdAt: now,
      updatedAt: now,
    });

    return { id: ref.id };
  });
}

export async function updateJob(
  userId: string,
  id: string,
  updates: JobApplicationUpdates
): Promise<Result> {
  if (!isDocId(id)) return { error: "Job application not found" };

  return db.runTransaction(async (tx): Promise<Result> => {
    const ref = collections.jobApplications.doc(id);
    const job = (await tx.get(ref)).data();

    if (!job) return { error: "Job application not found" };
    if (job.userId !== userId) return { error: "Unauthorized" };

    const columnId = updates.columnId || (job.columnId as string);
    const isChangingColumn = columnId !== job.columnId;

    if (isChangingColumn) {
      if (!isDocId(columnId)) return { error: "Column not found" };

      const column = await tx.get(collections.columns.doc(columnId));
      if (column.data()?.boardId !== job.boardId) {
        return { error: "Column not found" };
      }
    }

    const now = new Date();
    let order = job.order as number;

    if (isChangingColumn || updates.order != null) {
      const others = (await getColumnJobs(tx, columnId)).filter(
        (other) => other.id !== id
      );
      const index = Math.min(
        Math.max(updates.order ?? others.length, 0),
        others.length
      );

      order = index * ORDER_STEP;

      // Renumber the column around the application's new position.
      others.forEach((other, i) => {
        const newOrder = (i < index ? i : i + 1) * ORDER_STEP;
        if (newOrder !== other.order) {
          tx.update(other.ref, { order: newOrder, updatedAt: now });
        }
      });
    }

    tx.update(ref, { ...pickFields(updates), columnId, order, updatedAt: now });

    return { id };
  });
}

export async function deleteJob(userId: string, id: string): Promise<Result> {
  if (!isDocId(id)) return { error: "Job application not found" };

  const ref = collections.jobApplications.doc(id);
  const job = (await ref.get()).data();

  if (!job) return { error: "Job application not found" };
  if (job.userId !== userId) return { error: "Unauthorized" };

  await ref.delete();

  return { id };
}

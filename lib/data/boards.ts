import { collections, db } from "../firebase";
import type { Board, Column, JobApplication } from "../models/models.types";

const DEFAULT_BOARD_NAME = "Job Hunt";

const DEFAULT_COLUMNS = [
  "Wish List",
  "Applied",
  "Interviewing",
  "Offer",
  "Rejected",
];

function userBoardQuery(userId: string) {
  return collections.boards
    .where("userId", "==", userId)
    .where("name", "==", DEFAULT_BOARD_NAME)
    .limit(1);
}

/** Creates the user's default board and columns, unless they already exist. */
export async function initializeUserBoard(userId: string): Promise<string> {
  return db.runTransaction(async (tx) => {
    const existing = await tx.get(userBoardQuery(userId));
    if (!existing.empty) return existing.docs[0].id;

    const now = new Date();
    const boardRef = collections.boards.doc();

    tx.create(boardRef, {
      name: DEFAULT_BOARD_NAME,
      userId,
      createdAt: now,
      updatedAt: now,
    });

    DEFAULT_COLUMNS.forEach((name, order) => {
      tx.create(collections.columns.doc(), {
        name,
        order,
        boardId: boardRef.id,
        createdAt: now,
        updatedAt: now,
      });
    });

    return boardRef.id;
  });
}

/** Loads the user's board with its columns and their job applications. */
export async function getUserBoard(userId: string): Promise<Board | null> {
  const boardSnap = await userBoardQuery(userId).get();
  if (boardSnap.empty) return null;

  const boardDoc = boardSnap.docs[0];

  const [columnsSnap, jobsSnap] = await Promise.all([
    collections.columns.where("boardId", "==", boardDoc.id).get(),
    collections.jobApplications.where("boardId", "==", boardDoc.id).get(),
  ]);

  // Sorted here rather than in the query, which would need composite indexes.
  const jobs = jobsSnap.docs
    .map((doc): JobApplication => {
      const data = doc.data();
      return {
        _id: doc.id,
        company: data.company,
        position: data.position,
        location: data.location,
        status: data.status,
        notes: data.notes,
        salary: data.salary,
        jobUrl: data.jobUrl,
        order: data.order,
        columnId: data.columnId,
        tags: data.tags,
        description: data.description,
      };
    })
    .sort((a, b) => a.order - b.order);

  const columns = columnsSnap.docs
    .map((doc): Column => {
      const data = doc.data();
      return {
        _id: doc.id,
        name: data.name,
        order: data.order,
        jobApplications: jobs.filter((job) => job.columnId === doc.id),
      };
    })
    .sort((a, b) => a.order - b.order);

  return { _id: boardDoc.id, name: boardDoc.data().name, columns };
}

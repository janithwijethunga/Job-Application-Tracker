import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../lib/firebase", () => import("./fake-firestore"));

import { createJob, deleteJob, updateJob } from "../lib/data/job-applications";
import { clearDatabase, collections } from "./fake-firestore";

const newJob = {
  company: "Acme",
  position: "Frontend Developer",
  boardId: "board-1",
  columnId: "applied",
};

async function readJob(id: string) {
  return (await collections.jobApplications.doc(id).get()).data();
}

async function addJob(id: string, columnId: string, order: number) {
  await collections.jobApplications.doc(id).set({
    company: id,
    position: "Developer",
    userId: "janith",
    boardId: "board-1",
    columnId,
    order,
  });
}

beforeEach(async () => {
  clearDatabase();
  await collections.boards.doc("board-1").set({ userId: "janith" });
  await collections.boards.doc("board-2").set({ userId: "someone-else" });
  await collections.columns.doc("applied").set({ boardId: "board-1" });
  await collections.columns.doc("offer").set({ boardId: "board-1" });
  await collections.columns.doc("other-board").set({ boardId: "board-2" });
});

describe("createJob", () => {
  it("saves a job for its owner", async () => {
    const result = await createJob("janith", newJob);

    expect(result.error).toBeUndefined();
    expect(await readJob((result as { id: string }).id)).toMatchObject({
      company: "Acme",
      userId: "janith",
      order: 0,
      tags: [],
    });
  });

  it("adds a new job after the last one in the column", async () => {
    await addJob("first", "applied", 0);
    const result = await createJob("janith", newJob);

    expect(await readJob((result as { id: string }).id)).toMatchObject({
      order: 100,
    });
  });

  it("rejects a job without a company", async () => {
    expect(await createJob("janith", { ...newJob, company: "" })).toEqual({
      error: "Missing required fields",
    });
  });

  it("does not let a user add a job to someone else's board", async () => {
    const result = await createJob("janith", { ...newJob, boardId: "board-2" });

    expect(result).toEqual({ error: "Board not found" });
  });
});

describe("updateJob", () => {
  it("moves a job to another column and renumbers that column", async () => {
    await addJob("moving", "applied", 0);
    await addJob("a", "offer", 0);
    await addJob("b", "offer", 100);

    await updateJob("janith", "moving", { columnId: "offer", order: 1 });

    expect(await readJob("a")).toMatchObject({ order: 0 });
    expect(await readJob("moving")).toMatchObject({
      columnId: "offer",
      order: 100,
    });
    expect(await readJob("b")).toMatchObject({ order: 200 });
  });

  it("does not let a user edit someone else's job", async () => {
    await addJob("job", "applied", 0);

    expect(await updateJob("stranger", "job", { company: "Hacked" })).toEqual({
      error: "Unauthorized",
    });
    expect(await readJob("job")).toMatchObject({ company: "job" });
  });

  it("does not move a job to a column on another board", async () => {
    await addJob("job", "applied", 0);

    expect(await updateJob("janith", "job", { columnId: "other-board" })).toEqual(
      { error: "Column not found" }
    );
  });
});

describe("deleteJob", () => {
  it("deletes the owner's job", async () => {
    await addJob("job", "applied", 0);
    await deleteJob("janith", "job");

    expect(await readJob("job")).toBeUndefined();
  });

  it("does not let a user delete someone else's job", async () => {
    await addJob("job", "applied", 0);

    expect(await deleteJob("stranger", "job")).toEqual({
      error: "Unauthorized",
    });
    expect(await readJob("job")).toBeDefined();
  });
});

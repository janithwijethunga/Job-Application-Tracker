"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "../auth/auth";
import {
  createJob,
  deleteJob,
  updateJob,
  type JobApplicationUpdates,
  type NewJobApplication,
} from "../data/job-applications";

export async function createJobApplication(data: NewJobApplication) {
  const session = await getSession();
  if (!session?.user) return { error: "Unauthorized" };

  const result = await createJob(session.user.id, data);
  if (!result.error) revalidatePath("/dashboard");

  return result;
}

export async function updateJobApplication(
  id: string,
  updates: JobApplicationUpdates
) {
  const session = await getSession();
  if (!session?.user) return { error: "Unauthorized" };

  const result = await updateJob(session.user.id, id, updates);
  if (!result.error) revalidatePath("/dashboard");

  return result;
}

export async function deleteJobApplication(id: string) {
  const session = await getSession();
  if (!session?.user) return { error: "Unauthorized" };

  const result = await deleteJob(session.user.id, id);
  if (!result.error) revalidatePath("/dashboard");

  return result;
}

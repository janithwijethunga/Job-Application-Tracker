"use client";

import React, { useState, useEffect } from "react";
import {
  Banknote,
  ExternalLink,
  Loader2,
  MapPin,
  MoreHorizontal,
  NotebookPen,
  Pencil,
  Trash2,
} from "lucide-react";
import { JobApplication, Column } from "@/lib/models/models.types";
import {
  deleteJobApplication,
  updateJobApplication,
} from "@/lib/actions/job-applications";
import { getStage } from "@/lib/stages";
import { cn } from "@/lib/utils";
import { ConfirmDialog } from "./confirm-dialog";
import { FormError } from "./form-error";
import { JobFormFields } from "./job-form-fields";
import { Button, buttonVariants } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

interface JobApplicationCardProps {
  job: JobApplication;
  columns: Column[];
  dragHandleProps?: React.HTMLAttributes<HTMLElement> & {
    ref?: React.Ref<HTMLElement>;
  };
}

function toFormData(job: JobApplication) {
  return {
    company: job.company,
    position: job.position,
    location: job.location || "",
    notes: job.notes || "",
    salary: job.salary || "",
    jobUrl: job.jobUrl || "",
    columnId: job.columnId || "",
    tags: job.tags?.join(", ") || "",
    description: job.description || "",
  };
}

export default function JobApplicationCard({
  job,
  columns,
  dragHandleProps,
}: JobApplicationCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editError, setEditError] = useState("");

  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const [moveError, setMoveError] = useState("");
  const [formData, setFormData] = useState(() => toFormData(job));

  // Keep state updated if props mutate
  useEffect(() => {
    setFormData(toFormData(job));
  }, [job]);

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    setEditError("");
    try {
      const result = await updateJobApplication(job._id, {
        ...formData,
        tags: formData.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter((tag) => tag.length > 0),
      });

      if (!result?.error) {
        setIsEditing(false);
      } else {
        setEditError("We couldn't save your changes. Please try again.");
      }
    } catch (err) {
      console.error("Failed to update job application: ", err);
      setEditError("We couldn't save your changes. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    setIsDeleting(true);
    setDeleteError("");
    try {
      const result = await deleteJobApplication(job._id);
      if (result?.error) {
        console.error("Failed to delete job application:", result.error);
        setDeleteError("We couldn't delete this job. Please try again.");
      } else {
        setIsConfirmingDelete(false);
      }
    } catch (err) {
      console.error("Failed to delete job application: ", err);
      setDeleteError("We couldn't delete this job. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  }

  async function handleMove(newColumnId: string) {
    setMoveError("");
    try {
      const result = await updateJobApplication(job._id, {
        columnId: newColumnId,
      });
      if (result?.error) {
        setMoveError("We couldn't move this job. Please try again.");
      }
    } catch (err) {
      console.error("Failed to move job application: ", err);
      setMoveError("We couldn't move this job. Please try again.");
    }
  }

  const { ref: dragHandleRef, ...dragHandleAttributes } = dragHandleProps ?? {};
  const otherColumns = columns.filter((c) => c._id !== job.columnId);

  return (
    <>
      <div
        ref={dragHandleRef as React.Ref<HTMLDivElement>}
        {...dragHandleAttributes}
        className={cn(
          "rounded-xl border bg-card p-3.5 shadow-card transition-colors select-none hover:border-input focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          dragHandleProps && "cursor-grab"
        )}
      >
        <div className="flex items-start justify-between gap-1">
          <div className="min-w-0 pt-0.5">
            <h3 className="text-sm leading-snug font-semibold wrap-break-word">
              {job.position}
            </h3>
            <p className="mt-0.5 truncate text-sm text-muted-foreground">
              {job.company}
            </p>
          </div>

          <div className="-mt-1 -mr-1.5 flex shrink-0">
            {job.jobUrl && (
              <a
                href={job.jobUrl}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                aria-label={`Open the job posting for ${job.position} in a new tab`}
                className={buttonVariants({
                  variant: "ghost",
                  size: "icon-sm",
                  className: "size-8 text-muted-foreground",
                })}
              >
                <ExternalLink />
              </a>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label={`Actions for ${job.position} at ${job.company}`}
                onClick={(e) => e.stopPropagation()}
                className={buttonVariants({
                  variant: "ghost",
                  size: "icon-sm",
                  className: "size-8 text-muted-foreground",
                })}
              >
                <MoreHorizontal />
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={() => setIsEditing(true)}>
                  <Pencil />
                  Edit
                </DropdownMenuItem>

                {otherColumns.length > 0 && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                      <DropdownMenuLabel>Move to</DropdownMenuLabel>
                      {otherColumns.map((column) => (
                        <DropdownMenuItem
                          key={column._id}
                          onClick={() => handleMove(column._id)}
                        >
                          <span className="flex size-4 items-center justify-center">
                            <span
                              className={cn(
                                "size-2 rounded-full",
                                getStage(column.name).dot
                              )}
                            />
                          </span>
                          {column.name}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuGroup>
                  </>
                )}

                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => setIsConfirmingDelete(true)}
                >
                  <Trash2 />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {job.description && (
          <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
            {job.description}
          </p>
        )}

        {(job.salary || job.location || job.notes) && (
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {job.salary && (
              <span className="flex min-w-0 items-center gap-1.5">
                <Banknote aria-hidden="true" className="size-3.5 shrink-0" />
                <span className="truncate">{job.salary}</span>
              </span>
            )}
            {job.location && (
              <span className="flex min-w-0 items-center gap-1.5">
                <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
                <span className="truncate">{job.location}</span>
              </span>
            )}
            {job.notes && (
              <span className="flex items-center gap-1.5">
                <NotebookPen aria-hidden="true" className="size-3.5" />
                Notes
              </span>
            )}
          </div>
        )}

        {job.tags && job.tags.length > 0 && (
          <ul aria-label="Tags" className="mt-3 flex flex-wrap gap-1.5">
            {job.tags.map((tag, index) => (
              <li
                key={index}
                className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}

        {moveError && (
          <p role="alert" className="mt-3 text-xs text-destructive">
            {moveError}
          </p>
        )}
      </div>

      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Edit job</DialogTitle>
            <DialogDescription>
              {job.position} at {job.company}
            </DialogDescription>
          </DialogHeader>

          <form className="space-y-5" onSubmit={handleUpdate}>
            <JobFormFields
              values={formData}
              onChange={(changes) =>
                setFormData((current) => ({ ...current, ...changes }))
              }
            />
            {editError && <FormError>{editError}</FormError>}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditing(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="animate-spin" />}
                {isSubmitting ? "Saving..." : "Save changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={isConfirmingDelete}
        onOpenChange={setIsConfirmingDelete}
        title="Delete this job?"
        description={`${job.position} at ${job.company} and its notes will be permanently deleted.`}
        confirmLabel="Delete job"
        onConfirm={handleDelete}
        isPending={isDeleting}
        error={deleteError}
      />
    </>
  );
}

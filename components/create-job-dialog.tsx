"use client";

import { useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { createJobApplication } from "@/lib/actions/job-applications";
import { FormError } from "./form-error";
import { JobFormFields, type JobFormValues } from "./job-form-fields";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";

interface CreateJobApplicationDialogProps {
  columnId: string;
  columnName: string;
  boardId: string;
  /** "primary" is the main page action, "column" sits at the foot of a column. */
  variant?: "primary" | "column";
}

const INITIAL_FORM_DATA: JobFormValues = {
  company: "",
  position: "",
  location: "",
  notes: "",
  salary: "",
  jobUrl: "",
  tags: "",
  description: "",
};

export default function CreateJobApplicationDialog({
  columnId,
  columnName,
  boardId,
  variant = "column",
}: CreateJobApplicationDialogProps) {
  const [open, setOpen] = useState<boolean>(false);
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    try {
      const result = await createJobApplication({
        ...formData,
        columnId,
        boardId,
        tags: formData.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter((tag) => tag.length > 0),
      });

      if (!result.error) {
        setFormData(INITIAL_FORM_DATA);
        setOpen(false);
      } else {
        console.error("Failed to create job: ", result.error);
        setError("We couldn't add this job. Please try again.");
      }
    } catch (err) {
      console.error(err);
      setError("We couldn't add this job. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {variant === "primary" ? (
        <DialogTrigger render={<Button />}>
          <Plus />
          Add job
        </DialogTrigger>
      ) : (
        <DialogTrigger
          render={
            <Button
              variant="ghost"
              className="w-full justify-start px-3 text-muted-foreground hover:bg-card"
            />
          }
        >
          <Plus />
          Add job
          <span className="sr-only">to {columnName}</span>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Add a job</DialogTitle>
          <DialogDescription>
            It will be added to {columnName}. You can move it at any time.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-5" onSubmit={handleSubmit}>
          <JobFormFields
            values={formData}
            onChange={(changes) =>
              setFormData((current) => ({ ...current, ...changes }))
            }
          />
          {error && <FormError>{error}</FormError>}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="animate-spin" />}
              {isSubmitting ? "Adding..." : "Add job"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

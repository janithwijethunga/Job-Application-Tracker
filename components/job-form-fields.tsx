"use client";

import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";

export interface JobFormValues {
  company: string;
  position: string;
  location: string;
  salary: string;
  jobUrl: string;
  tags: string;
  description: string;
  notes: string;
}

interface JobFormFieldsProps {
  values: JobFormValues;
  onChange: (changes: Partial<JobFormValues>) => void;
}

/** The fields shared by the add and edit job forms. */
export function JobFormFields({ values, onChange }: JobFormFieldsProps) {
  function bind(field: keyof JobFormValues) {
    return {
      id: field,
      value: values[field],
      onChange: (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
      ) => onChange({ [field]: e.target.value }),
    };
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="company" label="Company" isRequired>
          <Input {...bind("company")} required />
        </Field>
        <Field id="position" label="Position" isRequired>
          <Input {...bind("position")} required />
        </Field>
        <Field id="location" label="Location">
          <Input {...bind("location")} placeholder="Remote or New York, NY" />
        </Field>
        <Field id="salary" label="Salary">
          <Input {...bind("salary")} placeholder="$100k - $120k" />
        </Field>
      </div>
      <Field id="jobUrl" label="Link to job posting">
        <Input {...bind("jobUrl")} type="url" placeholder="https://" />
      </Field>
      <Field id="tags" label="Tags">
        <Input
          {...bind("tags")}
          placeholder="React, TypeScript, Remote"
          aria-describedby="tags-hint"
        />
        <p id="tags-hint" className="text-sm text-muted-foreground">
          Separate tags with commas.
        </p>
      </Field>
      <Field id="description" label="Description">
        <Textarea
          {...bind("description")}
          rows={2}
          placeholder="What the role is about"
        />
      </Field>
      <Field id="notes" label="Notes">
        <Textarea
          {...bind("notes")}
          rows={3}
          placeholder="Recruiter contact, interview details, questions to ask"
        />
      </Field>
    </div>
  );
}

function Field({
  id,
  label,
  isRequired,
  children,
}: {
  id: string;
  label: string;
  isRequired?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>
        <span>
          {label}
          {isRequired && (
            <span aria-hidden="true" className="text-destructive">
              {" "}
              *
            </span>
          )}
        </span>
      </Label>
      {children}
    </div>
  );
}

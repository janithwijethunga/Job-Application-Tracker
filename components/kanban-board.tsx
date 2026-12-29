"use client";

import { Board, Column, JobApplication } from "@/lib/models/models.types";
import CreateJobApplicationDialog from "./create-job-dialog";
import {
  closestCorners,
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import JobApplicationCard from "./job-application-card";
import { useBoard } from "@/lib/hooks/useBoards";
import { getStage } from "@/lib/stages";
import { cn } from "@/lib/utils";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useState, useSyncExternalStore } from "react";
import { CSS } from "@dnd-kit/utilities";
import { FormError } from "./form-error";

interface KanbanBoardProps {
  board: Board;
}

function DroppableColumn({
  column,
  boardId,
  sortedColumns,
  isMounted,
}: {
  column: Column;
  boardId: string;
  sortedColumns: Column[];
  isMounted: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: column._id,
    data: {
      type: "column",
      columnId: column._id,
    },
    disabled: !isMounted,
  });

  const stage = getStage(column.name);
  const sortedJobs =
    column.jobApplications?.slice().sort((a, b) => a.order - b.order) || [];

  return (
    <section
      ref={isMounted ? setNodeRef : undefined}
      aria-label={column.name}
      className={cn(
        "flex min-h-80 w-72 shrink-0 flex-col rounded-2xl bg-muted transition-colors lg:w-auto lg:min-w-64 lg:flex-1 lg:basis-0",
        isOver && "bg-primary-tint ring-2 ring-primary/40 ring-inset",
      )}
    >
      <div className="flex items-center gap-2 px-3 pt-3 pb-1">
        <h2
          className={cn(
            "flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold",
            stage.tint,
          )}
        >
          <span
            aria-hidden="true"
            className={cn("size-2 rounded-full", stage.dot)}
          />
          {column.name}
        </h2>
        <span className="text-sm text-muted-foreground tabular-nums">
          {sortedJobs.length}
          <span className="sr-only"> jobs</span>
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-2">
        {isMounted ? (
          <SortableContext
            items={sortedJobs.map((job) => job._id)}
            strategy={verticalListSortingStrategy}
          >
            {sortedJobs.map((job) => (
              <SortableJobCard
                key={job._id}
                job={{ ...job, columnId: job.columnId || column._id }}
                columns={sortedColumns}
              />
            ))}
          </SortableContext>
        ) : (
          sortedJobs.map((job) => (
            <div key={job._id}>
              <JobApplicationCard
                job={{ ...job, columnId: job.columnId || column._id }}
                columns={sortedColumns}
              />
            </div>
          ))
        )}

        {sortedJobs.length === 0 && (
          <p className="px-2 pt-2 pb-1 text-sm text-muted-foreground">
            {stage.emptyText}
          </p>
        )}

        <CreateJobApplicationDialog
          columnId={column._id}
          columnName={column.name}
          boardId={boardId}
        />
      </div>
    </section>
  );
}

function SortableJobCard({
  job,
  columns,
}: {
  job: JobApplication;
  columns: Column[];
}) {
  const {
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
    setNodeRef,
    setActivatorNodeRef,
  } = useSortable({
    id: job._id,
    data: {
      type: "job",
      job,
    },
    // The card contains its own link and menu, so it can't be a button itself.
    attributes: { role: "group", roleDescription: "draggable job" },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.35 : 1,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <JobApplicationCard
        job={job}
        columns={columns}
        dragHandleProps={{
          ...attributes,
          ...listeners,
          "aria-label": `${job.position} at ${job.company}`,
          // Keyboard dragging only starts from the card, not its menu or link.
          ref: setActivatorNodeRef,
        }}
      />
    </div>
  );
}

export default function KanbanBoard({ board }: KanbanBoardProps) {
  // False on the server and while hydrating, then true.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [activeId, setActiveId] = useState<string | null>(null);
  const { columns, error, moveJob } = useBoard(board);

  const sortedColumns =
    columns?.slice().sort((a, b) => a.order - b.order) || [];

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    // A short press starts a drag, so a swipe can still scroll the board.
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 200,
        tolerance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  async function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id as string);
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    setActiveId(null);

    if (!over || !board._id) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    let draggedJob: JobApplication | null = null;
    let sourceColumn: Column | null = null;
    let sourceIndex = -1;

    for (const column of sortedColumns) {
      const jobs =
        column.jobApplications?.slice().sort((a, b) => a.order - b.order) || [];
      const jobIndex = jobs.findIndex((j) => j._id === activeId);
      if (jobIndex !== -1) {
        draggedJob = jobs[jobIndex];
        sourceColumn = column;
        sourceIndex = jobIndex;
        break;
      }
    }

    if (!draggedJob || !sourceColumn) return;

    const targetColumn = sortedColumns.find((col) => col._id === overId);
    const targetJob = sortedColumns
      .flatMap((col) => col.jobApplications || [])
      .find((job) => job._id === overId);

    let targetColumnId: string;
    let newOrder: number;

    if (targetColumn) {
      targetColumnId = targetColumn._id;
      const jobsInTarget =
        targetColumn.jobApplications
          ?.filter((j) => j._id !== activeId)
          .sort((a, b) => a.order - b.order) || [];
      newOrder = jobsInTarget.length;
    } else if (targetJob) {
      const targetJobColumn = sortedColumns.find((col) =>
        col.jobApplications?.some((j) => j._id === targetJob._id),
      );
      targetColumnId = targetJob.columnId || targetJobColumn?._id || "";
      if (!targetColumnId) return;

      const targetColumnObj = sortedColumns.find(
        (col) => col._id === targetColumnId,
      );
      if (!targetColumnObj) return;

      const allJobsInTargetOriginal =
        targetColumnObj.jobApplications
          ?.slice()
          .sort((a, b) => a.order - b.order) || [];

      const allJobsInTargetFiltered =
        allJobsInTargetOriginal.filter((j) => j._id !== activeId) || [];

      const targetIndexInOriginal = allJobsInTargetOriginal.findIndex(
        (j) => j._id === overId,
      );

      const targetIndexInFiltered = allJobsInTargetFiltered.findIndex(
        (j) => j._id === overId,
      );

      if (targetIndexInFiltered !== -1) {
        if (sourceColumn._id === targetColumnId) {
          if (sourceIndex < targetIndexInOriginal) {
            newOrder = targetIndexInFiltered + 1;
          } else {
            newOrder = targetIndexInFiltered;
          }
        } else {
          newOrder = targetIndexInFiltered;
        }
      } else {
        newOrder = allJobsInTargetFiltered.length;
      }
    } else {
      return;
    }

    if (!targetColumnId) return;

    await moveJob(activeId, targetColumnId, newOrder);
  }

  const activeJob = sortedColumns
    .flatMap((col) => col.jobApplications || [])
    .find((job) => job._id === activeId);

  // `relative` keeps the visually hidden labels inside the scroll area.
  const columnList = (
    <div className="relative -m-1 flex items-stretch gap-4 overflow-x-auto p-1 pb-4">
      {sortedColumns.map((col) => (
        <DroppableColumn
          key={col._id}
          column={col}
          boardId={board._id}
          sortedColumns={sortedColumns}
          isMounted={mounted}
        />
      ))}
    </div>
  );

  // During SSR and initial client hydration, render static HTML without dnd-kit dynamic listeners/aria attributes
  if (!mounted) {
    return columnList;
  }

  return (
    <DndContext
      id={`kanban-dnd-${board._id}`}
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      {error && (
        <div className="mb-4">
          <FormError>{error}</FormError>
        </div>
      )}
      {columnList}

      <DragOverlay dropAnimation={null}>
        {activeJob ? (
          <div className="cursor-grabbing rounded-xl shadow-raised ring-2 ring-primary/30">
            <JobApplicationCard job={activeJob} columns={sortedColumns} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

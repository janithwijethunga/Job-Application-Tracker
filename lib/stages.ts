/** How each board stage looks and reads, on the board and the landing page. */
export interface Stage {
  name: string;
  /** Tailwind class for the small colored dot. */
  dot: string;
  /** Tailwind class for a light badge in the stage color. */
  tint: string;
  description: string;
  emptyText: string;
}

export const STAGES: Stage[] = [
  {
    name: "Wish List",
    dot: "bg-stage-wish-list",
    tint: "bg-stage-wish-list/10",
    description: "Jobs you want to apply for",
    emptyText: "Save jobs you want to apply for.",
  },
  {
    name: "Applied",
    dot: "bg-stage-applied",
    tint: "bg-stage-applied/10",
    description: "Applications you have sent",
    emptyText: "Move a job here once you apply.",
  },
  {
    name: "Interviewing",
    dot: "bg-stage-interviewing",
    tint: "bg-stage-interviewing/10",
    description: "Companies you are talking to",
    emptyText: "Move a job here when you get an interview.",
  },
  {
    name: "Offer",
    dot: "bg-stage-offer",
    tint: "bg-stage-offer/10",
    description: "Offers you have received",
    emptyText: "Your offers will go here.",
  },
  {
    name: "Rejected",
    dot: "bg-stage-rejected",
    tint: "bg-stage-rejected/10",
    description: "Applications that are closed",
    emptyText: "Keep closed applications here.",
  },
];

const FALLBACK_STAGE = {
  dot: "bg-stage-wish-list",
  tint: "bg-stage-wish-list/10",
  emptyText: "No jobs in this stage yet.",
};

export function getStage(name: string): Pick<Stage, "dot" | "tint" | "emptyText"> {
  return STAGES.find((stage) => stage.name === name) ?? FALLBACK_STAGE;
}

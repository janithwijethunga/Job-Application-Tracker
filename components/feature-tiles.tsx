import Image from "next/image";
import { ExternalLink, FileText, GripVertical, MapPin } from "lucide-react";
import { STAGES } from "@/lib/stages";
import { cn } from "@/lib/utils";
import lampPhoto from "@/public/photos/desk-lamp.webp";

function Tile({
  title,
  description,
  className,
  isDark,
  children,
}: {
  title: string;
  description: string;
  className?: string;
  isDark?: boolean;
  children: React.ReactNode;
}) {
  return (
    <li
      className={cn(
        "rise-in flex flex-col overflow-clip rounded-3xl",
        isDark ? "bg-primary-deep text-white" : "border bg-card",
        className
      )}
    >
      <div className="p-6 sm:p-8">
        <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
        <p
          className={cn(
            "mt-2 max-w-md",
            isDark ? "text-white/80" : "text-muted-foreground"
          )}
        >
          {description}
        </p>
      </div>
      {/* Sample pictures of the product, not real data. */}
      <div aria-hidden="true" className="flex flex-1 flex-col justify-end">
        {children}
      </div>
    </li>
  );
}

function SampleJob({
  position,
  company,
  className,
}: {
  position: string;
  company: string;
  className?: string;
}) {
  return (
    <div className={cn("rounded-xl border bg-card p-3 shadow-card", className)}>
      <p className="truncate text-sm font-semibold">{position}</p>
      <p className="truncate text-sm text-muted-foreground">{company}</p>
    </div>
  );
}

const SAMPLE_COLUMNS = [
  { stage: STAGES[0], jobs: [["Web Developer", "Juniper Health"]] },
  { stage: STAGES[1], jobs: [["Software Engineer", "Brightfield"]] },
  { stage: STAGES[2], jobs: [["Platform Engineer", "Oakline"]] },
];

const SAMPLE_BARS = ["100%", "72%", "44%", "20%"];

export function FeatureTiles() {
  return (
    <ul className="grid gap-4 lg:grid-cols-6">
      <Tile
        className="lg:col-span-4"
        title="Drag, drop, done"
        description="Move and reorder jobs with a mouse, by touch, or with the keyboard."
      >
        <div className="relative grid h-64 grid-cols-2 gap-3 px-6 sm:grid-cols-3 sm:px-8">
          {SAMPLE_COLUMNS.map(({ stage, jobs }, index) => (
            <div
              key={stage.name}
              className={cn(
                "rounded-t-2xl bg-muted p-2.5",
                index === 2 && "hidden sm:block"
              )}
            >
              <p className="flex items-center gap-2 px-1 pt-1 pb-2.5 text-sm font-semibold">
                <span className={cn("size-2 rounded-full", stage.dot)} />
                {stage.name}
              </p>
              {jobs.map(([position, company]) => (
                <SampleJob
                  key={position}
                  position={position}
                  company={company}
                />
              ))}
            </div>
          ))}
          <div className="drag-across absolute top-32 left-8 w-[42%] sm:left-10 sm:w-[29%]">
            <div className="flex items-center gap-2 rounded-xl border border-primary bg-card p-3 shadow-raised">
              <GripVertical className="size-4 shrink-0 text-primary" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  Frontend Developer
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  Northwind Labs
                </p>
              </div>
            </div>
          </div>
        </div>
      </Tile>

      <Tile
        isDark
        className="lg:col-span-2"
        title="See your progress"
        description="Total jobs, active interviews, offers, and offer rate, counted for you."
      >
        <div className="space-y-3 px-6 pb-8 sm:px-8">
          {STAGES.slice(0, 4).map((stage, index) => (
            <div key={stage.name}>
              <p className="text-sm text-white/80">{stage.name}</p>
              <div className="mt-1.5 h-2 rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-primary-tint"
                  style={{ width: SAMPLE_BARS[index] }}
                />
              </div>
            </div>
          ))}
        </div>
      </Tile>

      <Tile
        className="lg:col-span-2"
        title="Notes that stay put"
        description="Keep names, interview details, and questions with the job they belong to."
      >
        <div className="mx-6 rounded-t-2xl bg-primary-tint p-5 text-sm leading-relaxed sm:mx-8">
          <p className="font-semibold">Before Thursday</p>
          <p className="mt-1.5">Ask about team size.</p>
          <p>Prepare the portfolio walkthrough.</p>
          <p>Reply to the recruiter.</p>
        </div>
      </Tile>

      <Tile
        className="lg:col-span-2"
        title="Details at a glance"
        description="Salary, location, tags, and the original posting, right on the card."
      >
        <div className="mx-6 rounded-t-2xl border border-b-0 p-5 shadow-card sm:mx-8">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-semibold">UI Engineer</p>
              <p className="text-sm text-muted-foreground">Tidewater Studio</p>
            </div>
            <ExternalLink className="size-4 text-primary" />
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="size-4" />
            Dublin
          </p>
          <div className="mt-3 flex gap-1.5 text-xs font-medium">
            <span className="rounded-md bg-muted px-2 py-1">React</span>
            <span className="rounded-md bg-muted px-2 py-1">
              Design systems
            </span>
          </div>
        </div>
      </Tile>

      <Tile
        className="lg:col-span-2"
        title="Your CV, ready to go"
        description="Upload your latest CV once and download it whenever you need it."
      >
        <div className="relative mt-2 flex h-44 items-end p-5">
          <Image
            src={lampPhoto}
            alt=""
            fill
            placeholder="blur"
            sizes="(max-width: 1024px) 100vw, 360px"
            className="object-cover"
          />
          <div className="relative flex w-full items-center gap-3 rounded-xl bg-card p-3 shadow-raised">
            <FileText className="size-5 shrink-0 text-primary" />
            <p className="truncate text-sm font-medium">my-cv.pdf</p>
          </div>
        </div>
      </Tile>
    </ul>
  );
}

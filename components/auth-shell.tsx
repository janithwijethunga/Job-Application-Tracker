import Image from "next/image";
import { Check } from "lucide-react";
import deskPlantPhoto from "@/public/photos/desk-plant.webp";

const POINTS = [
  "One board for every application",
  "Notes, salary, and links on each job",
  "Interviews and offers counted for you",
];

interface AuthShellProps {
  title: string;
  description: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}

/** Shared layout for the sign-in and sign-up pages. */
export function AuthShell({
  title,
  description,
  children,
  footer,
}: AuthShellProps) {
  return (
    <main
      id="main"
      className="grid flex-1 items-center lg:grid-cols-2 lg:p-6"
    >
      <div className="mx-auto w-full max-w-md px-4 py-12 sm:px-6 lg:order-2">
        <h1 className="text-4xl font-semibold tracking-tighter sm:text-5xl">{title}</h1>
        <p className="mt-3 text-lg text-muted-foreground">{description}</p>
        <div className="mt-8">{children}</div>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          {footer}
        </p>
      </div>

      <div className="relative hidden h-full min-h-160 items-end overflow-hidden rounded-3xl p-6 lg:flex xl:p-8">
        <Image
          src={deskPlantPhoto}
          alt=""
          fill
          loading="eager"
          placeholder="blur"
          sizes="(max-width: 1023px) 1px, 50vw"
          className="object-cover"
        />
        <div className="relative w-full max-w-lg rounded-2xl bg-card p-6 sm:p-8 shadow-raised">
          <p className="text-3xl font-semibold tracking-tighter text-balance">
            Know where every application stands
          </p>
          <ul className="mt-4 space-y-2">
            {POINTS.map((point) => (
              <li key={point} className="flex items-center gap-3">
                <Check aria-hidden="true" className="size-5 text-primary" />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
}

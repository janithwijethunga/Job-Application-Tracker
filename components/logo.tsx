import Image from "next/image";
import { cn } from "@/lib/utils";
import logoMark from "@/public/logo-mark.png";

/** The Jobright mark and name. */
export function Logo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-lg font-semibold tracking-tight text-foreground",
        className
      )}
    >
      <Image src={logoMark} alt="" loading="eager" className="size-7" />
      <span className="max-[359px]:sr-only">Jobright</span>
    </span>
  );
}

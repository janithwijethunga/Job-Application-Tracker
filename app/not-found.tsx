import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main
      id="main"
      className="page-container flex flex-1 flex-col items-center justify-center py-24 text-center"
    >
      <h1 className="text-2xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-2 text-muted-foreground">
        This page doesn&apos;t exist, or it has moved.
      </p>
      <Link href="/" className={buttonVariants({ className: "mt-6" })}>
        Go to the home page
      </Link>
    </main>
  );
}

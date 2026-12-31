import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create an account",
  description:
    "Create a free Jobright account and get a job application board that is ready to use.",
  alternates: { canonical: "/sign-up" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

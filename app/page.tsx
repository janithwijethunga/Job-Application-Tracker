import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FeatureTiles } from "@/components/feature-tiles";
import { Logo } from "@/components/logo";
import ProductPreview from "@/components/product-preview";
import { buttonVariants } from "@/components/ui/button";
import { SITE_DESCRIPTION, SITE_URL } from "@/lib/site";
import { STAGES } from "@/lib/stages";
import { cn } from "@/lib/utils";
import deskPlantPhoto from "@/public/photos/desk-plant.webp";
import notebookPhoto from "@/public/photos/notebook-coffee.webp";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// Tells search engines what this site is: https://schema.org/WebApplication
const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Jobright",
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Any",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  author: {
    "@type": "Person",
    name: "Janith Wijethunga",
    url: "https://janithwijethunga.me",
  },
};

const STEPS = [
  {
    title: "Save jobs in seconds",
    description:
      "Add the company and position, then the salary, location, tags, and link if you have them.",
  },
  {
    title: "Move them as things change",
    description:
      "Drag a card to its next stage when you apply, get an interview, or hear back.",
  },
  {
    title: "See where you stand",
    description:
      "Your dashboard counts your saved jobs, interviews, and offers for you.",
  },
];

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
      />
      <main id="main" className="flex-1">
        {/* Hero */}
        <section className="page-container grid items-end gap-8 pt-14 pb-12 sm:pt-24 sm:pb-16 lg:grid-cols-12">
          <h1 className="text-5xl leading-none font-semibold tracking-tighter sm:text-7xl lg:col-span-8 lg:text-8xl">
            Keep your whole job search on one board
          </h1>
          <div className="lg:col-span-4 lg:pb-2">
            <p className="text-lg text-pretty text-muted-foreground">
              Save job postings, track every stage, and keep your notes
              together. No more messy spreadsheets.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <Link href="/sign-up" className={buttonVariants({ size: "lg" })}>
                Get started free
                <ArrowRight />
              </Link>
              <Link
                href="#how-it-works"
                className={buttonVariants({ variant: "ghost", size: "lg" })}
              >
                How it works
              </Link>
            </div>
          </div>
        </section>

        {/* Product preview */}
        <section aria-label="Product preview" className="page-container">
          <ProductPreview />
        </section>

        {/* Features */}
        <section
          id="features"
          className="page-container scroll-mt-20 py-24 sm:py-32"
        >
          <h2 className="max-w-2xl text-4xl font-semibold tracking-tighter sm:text-6xl">
            Less admin, more applying
          </h2>
          <div className="mt-10 sm:mt-14">
            <FeatureTiles />
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="page-container scroll-mt-20 pb-24 sm:pb-32"
        >
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <Image
              src={notebookPhoto}
              alt="An open notebook and a cup of coffee beside a laptop"
              placeholder="blur"
              sizes="(max-width: 1024px) 100vw, 432px"
              className="h-72 w-full rounded-3xl object-cover sm:h-96 lg:col-span-5 lg:h-full"
            />
            <div className="lg:col-span-7">
              <h2 className="text-4xl font-semibold tracking-tighter sm:text-6xl">
                How it works
              </h2>
              <ol className="mt-8 divide-y border-y sm:mt-10">
                {STEPS.map((step, index) => (
                  <li key={step.title} className="flex gap-6 py-7 sm:gap-10">
                    <span
                      aria-hidden="true"
                      className="text-4xl font-medium tracking-tighter text-primary tabular-nums sm:text-5xl"
                    >
                      {index + 1}
                    </span>
                    <div>
                      <h3 className="text-xl font-semibold tracking-tight">
                        {step.title}
                      </h3>
                      <p className="mt-1.5 text-muted-foreground">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
              <h3 className="mt-8 font-semibold">
                Five stages, ready when you sign up
              </h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {STAGES.map((stage) => (
                  <li
                    key={stage.name}
                    className={cn(
                      "flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium",
                      stage.tint,
                    )}
                  >
                    <span className={cn("size-2 rounded-full", stage.dot)} />
                    {stage.name}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Call to action */}
        <section className="page-container pb-4 sm:pb-8">
          <div className="grid overflow-hidden rounded-3xl bg-primary-deep text-white lg:grid-cols-12">
            <div className="flex flex-col items-start justify-between gap-10 p-8 sm:p-12 lg:col-span-7 lg:min-h-112 lg:p-16">
              <h2 className="text-4xl leading-none font-semibold tracking-tighter sm:text-6xl">
                Ready to organize your job search?
              </h2>
              <div>
                <p className="text-lg text-white/80">
                  Create an account and your board is ready to use.
                </p>
                <Link
                  href="/sign-up"
                  className={buttonVariants({
                    size: "lg",
                    className:
                      "mt-5 bg-white text-primary-deep hover:bg-primary-tint focus-visible:outline-white",
                  })}
                >
                  Get started free
                  <ArrowRight />
                </Link>
              </div>
            </div>
            <Image
              src={deskPlantPhoto}
              alt=""
              placeholder="blur"
              sizes="(max-width: 1024px) 100vw, 454px"
              className="h-64 w-full object-cover sm:h-80 lg:col-span-5 lg:h-full"
            />
          </div>
        </section>
      </main>

      <footer className="page-container flex items-center justify-between gap-3 py-8">
        <Logo className="text-base" />
        <p className="text-sm text-muted-foreground">© 2026 Jobright</p>
      </footer>
    </>
  );
}

"use client";

import Image, { type StaticImageData } from "next/image";
import { Tabs } from "@base-ui/react/tabs";
import boardImage from "@/public/hero-images/preview-board.webp";
import boardMobileImage from "@/public/hero-images/preview-board-mobile.webp";
import addImage from "@/public/hero-images/preview-add.webp";
import addMobileImage from "@/public/hero-images/preview-add-mobile.webp";
import moveImage from "@/public/hero-images/preview-move.webp";
import windowDeskPhoto from "@/public/photos/window-desk.webp";
import moveMobileImage from "@/public/hero-images/preview-move-mobile.webp";

interface Preview {
  value: string;
  label: string;
  alt: string;
  image: StaticImageData;
  mobileImage: StaticImageData;
}

const PREVIEWS: Preview[] = [
  {
    value: "organize",
    label: "Organize applications",
    alt: "The Jobright dashboard with sample jobs sorted into Wish List, Applied, Interviewing, Offer, and Rejected",
    image: boardImage,
    mobileImage: boardMobileImage,
  },
  {
    value: "save",
    label: "Save jobs",
    alt: "The add job form with fields for company, position, location, salary, link, tags, description, and notes",
    image: addImage,
    mobileImage: addMobileImage,
  },
  {
    value: "manage",
    label: "Manage boards",
    alt: "The menu on a job card with options to edit, move to another stage, or delete",
    image: moveImage,
    mobileImage: moveMobileImage,
  },
];

export default function ProductPreview() {
  return (
    <Tabs.Root defaultValue="organize">
      <Tabs.List
        aria-label="Product screenshots"
        className="grid max-w-xl grid-cols-3 gap-1 rounded-xl border bg-muted p-1"
      >
        {PREVIEWS.map(({ value, label }) => (
          <Tabs.Tab
            key={value}
            value={value}
            className="min-h-11 rounded-lg border border-transparent px-2 text-sm leading-tight font-medium text-muted-foreground transition-colors hover:text-foreground data-active:border-border data-active:bg-card data-active:text-foreground data-active:shadow-card"
          >
            {label}
          </Tabs.Tab>
        ))}
      </Tabs.List>

      <div className="relative mt-4 overflow-hidden rounded-3xl p-4 sm:p-10 lg:p-14">
        <Image
          src={windowDeskPhoto}
          alt=""
          fill
          placeholder="blur"
          sizes="(max-width: 1152px) 100vw, 1088px"
          className="object-cover"
        />
        {PREVIEWS.map(({ value, alt, image, mobileImage }) => (
          <Tabs.Panel
            key={value}
            value={value}
            className="relative rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <Image
              src={image}
              alt={alt}
              sizes="(max-width: 1152px) 100vw, 976px"
              className="hidden h-auto w-full rounded-xl border shadow-raised sm:block"
            />
            <Image
              src={mobileImage}
              alt={alt}
              sizes="100vw"
              className="mx-auto h-auto w-full max-w-sm rounded-xl border shadow-raised sm:hidden"
            />
          </Tabs.Panel>
        ))}
      </div>
    </Tabs.Root>
  );
}

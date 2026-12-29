"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, User } from "lucide-react";
import { useSession } from "@/lib/auth/auth-client";
import { cn, getInitials } from "@/lib/utils";
import { Logo } from "./logo";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { buttonVariants } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import SignOutButton from "./ui/sign-out-btn";

export default function Navbar() {
  const { data: session, isPending } = useSession();
  const pathname = usePathname();

  const isAuthPage = pathname === "/sign-in" || pathname === "/sign-up";
  const isHome = pathname === "/";
  const isDashboard = pathname === "/dashboard";
  const user = session?.user;

  return (
    <header
      className={cn(
        "sticky z-40",
        isHome ? "page-container top-3 mt-3" : "top-0 border-b bg-card"
      )}
    >
      <nav
        aria-label="Main"
        className={cn(
          "flex h-16 items-center justify-between gap-2 sm:gap-4",
          isHome
            ? "rounded-2xl border bg-card/90 pr-3 pl-4 shadow-card backdrop-blur-md sm:pl-5"
            : isDashboard
              ? "page-container-wide"
              : isAuthPage
                ? "px-4 sm:px-6"
                : "page-container"
        )}
      >
        <Link href="/" className="flex rounded-lg">
          <Logo />
        </Link>

        {/* The sign-in and sign-up forms link to each other themselves. */}
        {!isPending && !isAuthPage && !user && (
          <div className="flex items-center gap-1 sm:gap-2">
            <Link
              href="/sign-in"
              className={buttonVariants({
                variant: "ghost",
                className: "px-2 sm:px-4",
              })}
            >
              Sign in
            </Link>
            <Link
              href="/sign-up"
              className={buttonVariants({ className: "px-3 sm:px-4" })}
            >
              Get started
            </Link>
          </div>
        )}

        {user && (
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/dashboard"
              aria-current={isDashboard ? "page" : undefined}
              className={cn(
                buttonVariants({ variant: "ghost" }),
                isDashboard && "bg-accent text-accent-foreground"
              )}
            >
              <LayoutDashboard />
              Dashboard
            </Link>

            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label="Account menu"
                className="flex size-10 items-center justify-center rounded-full"
              >
                <Avatar className="size-9 overflow-hidden">
                  {user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.image}
                      alt=""
                      className="size-full object-cover"
                    />
                  ) : (
                    <AvatarFallback className="bg-primary-tint font-medium text-primary-hover">
                      {getInitials(user.name)}
                    </AvatarFallback>
                  )}
                </Avatar>
              </DropdownMenuTrigger>

              <DropdownMenuContent className="w-60" align="end">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="space-y-1 py-2 font-normal">
                    <p className="truncate text-sm font-medium text-foreground">
                      {user.name}
                    </p>
                    <p className="truncate text-xs">{user.email}</p>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem render={<Link href="/profile" />}>
                  <User />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <SignOutButton />
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </nav>
    </header>
  );
}

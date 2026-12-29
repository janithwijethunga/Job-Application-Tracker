"use client";

import { signOut } from "@/lib/auth/auth-client";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { DropdownMenuItem } from "./dropdown-menu";

export default function SignOutButton() {
  const router = useRouter();

  return (
    <DropdownMenuItem
      onClick={async () => {
        const result = await signOut();
        if (result.data) {
          router.push("/sign-in");
        } else {
          alert("We couldn't sign you out. Please try again.");
        }
      }}
    >
      <LogOut />
      Sign out
    </DropdownMenuItem>
  );
}

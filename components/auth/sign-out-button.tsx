"use client";

import posthog from "posthog-js";
import { signOutAction } from "@/app/actions";
import { Button } from "@/components/ui/button";

type SignOutButtonProps = {
  variant?: "secondary" | "outline";
  className?: string;
};

export function SignOutButton({ variant = "secondary", className }: SignOutButtonProps) {
  return (
    <form
      action={signOutAction}
      onSubmit={() => posthog.reset()}
    >
      <Button type="submit" variant={variant} className={className}>
        Atsijungti
      </Button>
    </form>
  );
}

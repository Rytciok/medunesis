"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HeaderAddApiaryButton() {
  const pathname = usePathname();

  if (pathname === "/") {
    return (
      <Button
        type="button"
        size="sm"
        onClick={() => document.getElementById("personalised-insights")?.scrollIntoView({ behavior: "smooth" })}
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        Pridėti bityną
      </Button>
    );
  }

  return (
    <Link href="/hives/new">
      <Button size="sm">
        <Plus className="h-4 w-4" aria-hidden="true" />
        Pridėti bityną
      </Button>
    </Link>
  );
}

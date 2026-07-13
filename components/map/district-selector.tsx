"use client";

import { useRouter } from "next/navigation";
import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { municipalities } from "@/lib/data/municipalities";

export function DistrictSelector({ defaultSlug = "vilnius-district" }: { defaultSlug?: string }) {
  const router = useRouter();

  return (
    <form
      className="flex flex-col gap-3 sm:flex-row"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        router.push(`/district/${data.get("district")}`);
      }}
    >
      <Select name="district" defaultValue={defaultSlug} aria-label="Pasirink savivaldybę">
        {municipalities.map((municipality) => (
          <option key={municipality.slug} value={municipality.slug}>
            {municipality.name}
          </option>
        ))}
      </Select>
      <Button type="submit">
        <MapPin className="h-4 w-4" aria-hidden="true" />
        Tikrinti vietą
      </Button>
    </form>
  );
}

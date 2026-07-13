"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { colonyStrengthLabel } from "@/lib/recommendations/labels";
import type { Apiary, Hive } from "@/lib/recommendations/types";

type SavedApiary = {
  id: string;
  name: string;
  address: string;
  hiveCount: number;
  colonyStrength: "weak" | "medium" | "strong";
  honeySuperCount: string;
};

type ApiaryListProps = {
  initialApiaries: Apiary[];
  initialHives: Hive[];
};

function readSavedApiaries() {
  try {
    return JSON.parse(window.localStorage.getItem("medonesis-apiaries") ?? "[]") as SavedApiary[];
  } catch {
    return [];
  }
}

export function ApiaryList({ initialApiaries, initialHives }: ApiaryListProps) {
  const [savedApiaries, setSavedApiaries] = useState<SavedApiary[]>([]);

  useEffect(() => {
    setSavedApiaries(readSavedApiaries());
  }, []);

  const apiaries = useMemo(() => {
    const saved = savedApiaries.map((apiary) => ({
      ...apiary,
      source: "saved" as const
    }));
    const initial = initialApiaries.map((apiary) => ({
      ...apiary,
      source: "initial" as const
    }));
    return [...saved, ...initial];
  }, [initialApiaries, savedApiaries]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Bitynų sąrašas</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {apiaries.length === 0 ? (
          <p className="text-sm text-muted-foreground">Dar neturi pridėtų bitynų.</p>
        ) : null}

        {apiaries.map((apiary) => {
          const apiaryHives = initialHives.filter((hive) => hive.apiaryId === apiary.id);

          return (
            <div key={apiary.id} className="rounded-md border p-3">
              <div className="space-y-1">
                <p className="font-medium">{apiary.name}</p>
                <p className="text-sm text-muted-foreground">{apiary.address}</p>
                <p className="text-sm text-muted-foreground">Aviliai: {apiary.hiveCount}</p>
              </div>
              <div className="mt-3 grid gap-2">
                {apiary.source === "saved" ? (
                  <div className="rounded-md bg-muted/40 px-3 py-2">
                    <p className="text-sm font-medium">Bendras bityno įvertinimas</p>
                    <p className="text-xs text-muted-foreground">
                      Šeimų stiprumas: {colonyStrengthLabel(apiary.colonyStrength)}
                    </p>
                  </div>
                ) : null}

                {apiaryHives.map((hive) => (
                  <Link key={hive.id} href={`/hives/${hive.id}`} className="block rounded-md bg-muted/40 px-3 py-2 hover:bg-muted">
                    <p className="text-sm font-medium">{hive.name}</p>
                    <p className="text-xs text-muted-foreground">Šeimos stiprumas: {colonyStrengthLabel(hive.colonyStrength)}</p>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

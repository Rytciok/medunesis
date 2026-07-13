import { Apiary, Hive } from "@/lib/recommendations/types";

export const mockApiaries: Apiary[] = [
  {
    id: "apiary-1",
    userId: "dev-user",
    name: "Šiaurinis sodas",
    address: "Bazilijonų g. 3, Vilnius",
    hiveCount: 2,
    municipalitySlug: "vilnius-district",
    notes: "Miesto pakraštys, šalia sodų ir liepų."
  },
  {
    id: "apiary-2",
    userId: "dev-user",
    name: "Pievos kraštas",
    address: "Raudondvario pl. 164A, Kaunas",
    hiveCount: 1,
    municipalitySlug: "kaunas-district",
    notes: "Atvira pieva su baltųjų dobilų plotais."
  }
];

export const mockHives: Hive[] = [
  {
    id: "hive-1",
    userId: "dev-user",
    apiaryId: "apiary-1",
    name: "Šiaurinis sodas 1",
    municipalitySlug: "vilnius-district",
    colonyStrength: "strong",
    hiveType: "Langstroth",
    queenAge: "one_year",
    lastInspectionDate: "2026-06-28",
    lastHarvestDate: "2026-06-10",
    lastSuperAddedDate: "2026-06-22",
    honeySuperCount: 2,
    currentFloweringSource: "Linden",
    notes: "Strong entrance activity on warm days."
  },
  {
    id: "hive-2",
    userId: "dev-user",
    apiaryId: "apiary-2",
    name: "Pievos kraštas 1",
    municipalitySlug: "kaunas-district",
    colonyStrength: "medium",
    hiveType: "Dadant",
    queenAge: "new_this_year",
    lastInspectionDate: "2026-07-06",
    honeySuperCount: 1,
    currentFloweringSource: "White clover"
  }
];

export function getHiveById(id: string) {
  return mockHives.find((hive) => hive.id === id);
}

export function getApiaryById(id: string) {
  return mockApiaries.find((apiary) => apiary.id === id);
}

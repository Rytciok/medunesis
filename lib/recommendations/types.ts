export type Apiary = {
  id: string;
  userId: string;
  name: string;
  address: string;
  hiveCount: number;
  municipalitySlug: string;
  notes?: string;
};

export type Hive = {
  id: string;
  userId: string;
  apiaryId: string;
  name: string;
  municipalitySlug: string;
  colonyStrength: "weak" | "medium" | "strong";
  lastInspectionDate?: string;
  lastHarvestDate?: string;
  lastSuperAddedDate?: string;
  honeySuperCount?: number;
  hiveType?: string;
  queenAge?: "unknown" | "new_this_year" | "one_year" | "two_years_plus";
  currentFloweringSource?: string;
  notes?: string;
};

export type HiveRecommendation = {
  title: string;
  level: "positive" | "neutral" | "warning" | "urgent";
  suggestedAction: string;
  nextCheckWindow: string;
  reasons: string[];
};

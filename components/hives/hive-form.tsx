"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import posthog from "posthog-js";
import { OAuthButtons } from "@/components/auth/oauth-buttons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

type AddressSuggestion = {
  displayName: string;
  latitude?: string;
  longitude?: string;
  placeId: string;
  provider: "google" | "nominatim" | "photon" | "fallback";
};

type AddressSearchStatus = "idle" | "loading" | "success" | "empty" | "error";

type HiveFormProps = {
  isSignedIn?: boolean;
};

type SavedApiary = {
  id: string;
  name: string;
  address: string;
  hiveCount: number;
  colonyStrength: string;
  honeySuperCount: string;
};

const vilniusFallbackAddresses: AddressSuggestion[] = [
  {
    displayName: "Bazilijonų g. 3, Senamiestis, Vilnius, Lietuva",
    latitude: "54.67458",
    longitude: "25.28677",
    placeId: "fallback-bazilijonu-3",
    provider: "fallback"
  },
  {
    displayName: "Gedimino pr. 9, Naujamiestis, Vilnius, Lietuva",
    latitude: "54.68621",
    longitude: "25.28003",
    placeId: "fallback-gedimino-9",
    provider: "fallback"
  },
  {
    displayName: "Šiaurės g., Vilnius, Lietuva",
    latitude: "54.73052",
    longitude: "25.27232",
    placeId: "fallback-siaures",
    provider: "fallback"
  }
];

function createAddressSessionToken() {
  return globalThis.crypto?.randomUUID?.() ?? `address-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function normalizeAddressText(value: string) {
  return value
    .toLocaleLowerCase("lt-LT")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function fallbackAddressSuggestions(query: string) {
  const normalizedQuery = normalizeAddressText(query);
  return vilniusFallbackAddresses.filter((suggestion) =>
    normalizeAddressText(suggestion.displayName).includes(normalizedQuery)
  );
}

function dedupeSuggestions(suggestions: AddressSuggestion[]) {
  const seen = new Set<string>();
  return suggestions.filter((suggestion) => {
    const key = normalizeAddressText(`${suggestion.placeId}-${suggestion.displayName}`);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function saveApiaryDraft(form: HTMLFormElement, address: AddressSuggestion) {
  const formData = new FormData(form);
  const apiary: SavedApiary = {
    id: `apiary-${Date.now()}`,
    name: String(formData.get("apiaryName") ?? "Naujas bitynas"),
    address: address.displayName,
    hiveCount: Number(formData.get("hiveCount") ?? 1),
    colonyStrength: String(formData.get("strength") ?? "medium"),
    honeySuperCount: String(formData.get("honeySupers") ?? "0")
  };

  const storedApiaries = JSON.parse(window.localStorage.getItem("medonesis-apiaries") ?? "[]") as SavedApiary[];
  window.localStorage.setItem("medonesis-apiaries", JSON.stringify([apiary, ...storedApiaries]));
}

export function HiveForm({ isSignedIn = false }: HiveFormProps) {
  const router = useRouter();
  const [showSignupPrompt, setShowSignupPrompt] = useState(false);
  const [addressInput, setAddressInput] = useState("");
  const [selectedAddress, setSelectedAddress] = useState<AddressSuggestion | null>(null);
  const [addressSuggestions, setAddressSuggestions] = useState<AddressSuggestion[]>([]);
  const [isAddressFocused, setIsAddressFocused] = useState(false);
  const [addressError, setAddressError] = useState<string | null>(null);
  const [addressSearchStatus, setAddressSearchStatus] = useState<AddressSearchStatus>("idle");
  const [addressSessionToken, setAddressSessionToken] = useState(createAddressSessionToken);

  const hasGoogleSuggestions = addressSuggestions.some((suggestion) => suggestion.provider === "google");

  const showAddressDropdown =
    isAddressFocused &&
    addressInput.trim().length >= 3 &&
    selectedAddress?.displayName !== addressInput &&
    (addressSuggestions.length > 0 || addressSearchStatus === "loading" || addressSearchStatus === "empty" || addressSearchStatus === "error");

  useEffect(() => {
    if (addressInput.trim().length < 3 || selectedAddress?.displayName === addressInput) {
      setAddressSuggestions([]);
      setAddressSearchStatus("idle");
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => {
      const query = addressInput.trim();
      const localSuggestions = fallbackAddressSuggestions(query);
      setAddressSuggestions(localSuggestions);
      setAddressSearchStatus(localSuggestions.length > 0 ? "success" : "loading");

      fetch(
        `/api/address/search?q=${encodeURIComponent(query)}&sessionToken=${encodeURIComponent(addressSessionToken)}`,
        { signal: controller.signal }
      )
        .then((response) => {
          if (!response.ok) throw new Error("Address search failed");
          return response.json() as Promise<{ suggestions?: AddressSuggestion[] }>;
        })
        .then((data) => {
          const providerSuggestions = data.suggestions ?? [];
          const suggestions = dedupeSuggestions([
            ...providerSuggestions,
            ...localSuggestions
          ]).slice(0, 5);

          setAddressSuggestions(suggestions);
          setAddressSearchStatus(suggestions.length > 0 ? "success" : "empty");
        })
        .catch((error: unknown) => {
          if (error instanceof DOMException && error.name === "AbortError") return;
          setAddressSuggestions(localSuggestions);
          setAddressSearchStatus(localSuggestions.length > 0 ? "success" : "error");
        });
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [addressInput, addressSessionToken, selectedAddress]);

  const confirmAddressSuggestion = async (suggestion: AddressSuggestion) => {
    setAddressError(null);

    if (suggestion.provider !== "google") {
      setAddressInput(suggestion.displayName);
      setSelectedAddress(suggestion);
      setAddressSearchStatus("idle");
      setAddressSuggestions([]);
      setIsAddressFocused(false);
      return;
    }

    setAddressSearchStatus("loading");

    try {
      const response = await fetch(
        `/api/address/details?placeId=${encodeURIComponent(suggestion.placeId)}&sessionToken=${encodeURIComponent(addressSessionToken)}`
      );
      if (!response.ok) throw new Error("Address details failed");

      const data = await response.json() as { suggestion?: AddressSuggestion };
      if (!data.suggestion?.latitude || !data.suggestion.longitude) {
        throw new Error("Address coordinates missing");
      }

      setAddressInput(data.suggestion.displayName);
      setSelectedAddress(data.suggestion);
      setAddressSearchStatus("idle");
      setAddressSuggestions([]);
      setIsAddressFocused(false);
      setAddressSessionToken(createAddressSessionToken());
    } catch {
      setAddressError("Nepavyko patvirtinti adreso. Pasirink kitą pasiūlymą.");
      setAddressSearchStatus("error");
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedAddress || selectedAddress.displayName !== addressInput || !selectedAddress.latitude || !selectedAddress.longitude) {
      setAddressError("Pasirink adresą iš pasiūlymų sąrašo.");
      return;
    }

    if (isSignedIn) {
      const formData = new FormData(event.currentTarget);
      posthog.capture("apiary_added", {
        colony_strength: formData.get("strength"),
        hive_count: Number(formData.get("hiveCount") ?? 1),
        honey_super_count: Number(formData.get("honeySupers") ?? 0),
      });
      saveApiaryDraft(event.currentTarget, selectedAddress);
      router.push("/hives");
      return;
    }

    posthog.capture("apiary_save_prompted_signup");
    setShowSignupPrompt(true);
  };

  return (
    <div className="grid gap-5">
      <form
        onSubmit={handleSubmit}
        className="apiary-form-card mobile-full-bleed grid gap-4 bg-card p-5"
      >
        <div>
          <h2 className="text-xl font-semibold">Pridėti naują bityną</h2>
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium" htmlFor="apiary-name">Bityno pavadinimas</label>
          <Input id="apiary-name" name="apiaryName" placeholder="Pvz., Šiaurinis sodas" required />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <label className="text-sm font-medium" htmlFor="address">Bityno adresas</label>
            <div className="relative">
              <Input
                id="address"
                name="address"
                value={addressInput}
                placeholder="Pvz., Gedimino pr. 9, Vilnius"
                autoComplete="off"
                aria-invalid={addressError ? "true" : "false"}
                aria-describedby={addressError ? "address-error" : undefined}
                onBlur={() => window.setTimeout(() => setIsAddressFocused(false), 150)}
                onChange={(event) => {
                  setAddressInput(event.target.value);
                  setSelectedAddress(null);
                  setAddressError(null);
                }}
                onFocus={() => setIsAddressFocused(true)}
                required
              />
              <input type="hidden" name="addressLatitude" value={selectedAddress?.latitude ?? ""} />
              <input type="hidden" name="addressLongitude" value={selectedAddress?.longitude ?? ""} />
              {showAddressDropdown ? (
                <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 overflow-hidden rounded-md border bg-card shadow-lg">
                  {addressSearchStatus === "loading" ? (
                    <p className="px-3 py-2 text-sm text-muted-foreground">Ieškoma adresų...</p>
                  ) : null}
                  {addressSearchStatus === "empty" ? (
                    <p className="px-3 py-2 text-sm text-muted-foreground">Adresų nerasta</p>
                  ) : null}
                  {addressSearchStatus === "error" ? (
                    <p className="px-3 py-2 text-sm text-destructive">Nepavyko gauti adresų pasiūlymų</p>
                  ) : null}
                  {addressSuggestions.map((suggestion) => (
                    <button
                      key={suggestion.placeId}
                      type="button"
                      className="block w-full px-3 py-2 text-left text-sm leading-5 hover:bg-muted"
                      onMouseDown={(event) => {
                        event.preventDefault();
                        void confirmAddressSuggestion(suggestion);
                      }}
                    >
                      {suggestion.displayName}
                    </button>
                  ))}
                  {hasGoogleSuggestions ? (
                    <p className="border-t px-3 py-1.5 text-[11px] text-muted-foreground">Powered by Google</p>
                  ) : null}
                </div>
              ) : null}
            </div>
            {addressError ? <p id="address-error" className="text-xs text-destructive">{addressError}</p> : null}
          </div>
          <div className="grid gap-2">
            <label className="text-sm font-medium" htmlFor="hive-count">Avilių skaičius</label>
            <Input id="hive-count" name="hiveCount" type="number" min={1} defaultValue={1} required />
          </div>
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium" htmlFor="strength">Bendras šeimų stiprumas</label>
          <Select id="strength" name="strength">
            <option value="weak">Silpnos šeimos - 3-5 rėmeliai bičių, mažai perų</option>
            <option value="medium">Vidutinės šeimos - 6-8 rėmeliai, stabilus perų plotas</option>
            <option value="strong">Stiprios šeimos - 9+ rėmelių, intensyvus skrydis</option>
          </Select>
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium" htmlFor="honey-supers">Medaus korpusai</label>
          <Select id="honey-supers" name="honeySupers">
            <option value="0">0 korpusų</option>
            <option value="1">1 korpusas</option>
            <option value="2">2 korpusai</option>
            <option value="3">3 korpusai</option>
            <option value="4">4 korpusai</option>
            <option value="5">5+ korpusų</option>
          </Select>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <label className="text-sm font-medium" htmlFor="inspection">Paskutinė apžiūra</label>
            <Input id="inspection" name="inspection" type="date" />
          </div>
          <div className="grid gap-2">
            <label className="text-sm font-medium" htmlFor="harvest">Paskutinis medaus ėmimas</label>
            <Input id="harvest" name="harvest" type="date" />
          </div>
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium" htmlFor="notes">Pastabos</label>
          <Textarea id="notes" name="notes" placeholder="Papildomos pastabos apie bityną ar avilius" />
        </div>
        <Button type="submit" className="w-fit">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Pridėti bityną
        </Button>
      </form>

      {showSignupPrompt ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="apiary-signup-title"
        >
          <div className="w-full max-w-md rounded-[16px] bg-card p-5 shadow-xl">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <h2 id="apiary-signup-title" className="text-xl font-semibold">
                  Išsaugok bityną susikūręs paskyrą
                </h2>
                <p className="text-sm leading-6 text-muted-foreground">
                  Susikurk paskyrą ir gauk tikslesnes įžvalgas. Susikurus paskyrą, aktyvuosi nemokama 7 dienų
                  išsibandymo laikotarpį.
                </p>
              </div>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                aria-label="Uždaryti"
                onClick={() => setShowSignupPrompt(false)}
                className="shrink-0"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
            <OAuthButtons nextPath="/hives" />
          </div>
        </div>
      ) : null}
    </div>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api/errors";
import {
  resolveLocation,
  searchLocationArea,
  type ResolvedLocation,
  type SearchArea,
} from "@/lib/api/locations";
import type { components } from "@/types/generated/api";
import {
  isRadiusEditableStrategy,
  locationTypeLabel,
} from "./location-labels";
import { useLocationSearch } from "./use-location-search";

type DiscoveryAnchorIn = components["schemas"]["DiscoveryAnchorIn"];

const RATE_LIMIT_DISABLE_MS = 2000;

export type LocationSelection = {
  discovery_anchor: DiscoveryAnchorIn;
  radius_km: number | null;
  searchArea: SearchArea | null;
};

type LocationPanelProps = {
  /** Display name for the destination center route-start sentence. */
  destinationLabel: string;
  /** Optional seed for the refine field — only a real place label, never a fallback. */
  initialQuery?: string;
  enabled: boolean;
  disabled?: boolean;
  onSelectionChange: (selection: LocationSelection | null) => void;
  onPanelOffChange?: (panelOff: boolean) => void;
};

function toDiscoveryAnchor(
  location: ResolvedLocation,
  query: string,
): DiscoveryAnchorIn {
  return {
    canonical_name: location.canonical_name,
    location_type: location.location_type,
    lat: location.lat,
    lng: location.lng,
    provider: location.provider,
    query: query.trim() || null,
    provider_id: location.provider_id ?? null,
  };
}

function candidateKey(candidate: ResolvedLocation): string {
  return [
    candidate.provider,
    candidate.provider_id ?? "",
    candidate.canonical_name,
    String(candidate.lat),
    String(candidate.lng),
  ].join("|");
}

export function LocationPanel({
  destinationLabel,
  initialQuery = "",
  enabled,
  disabled = false,
  onSelectionChange,
  onPanelOffChange,
}: LocationPanelProps) {
  const [query, setQuery] = useState(initialQuery.trim());
  const [selected, setSelected] = useState<ResolvedLocation | null>(null);
  const [searchArea, setSearchArea] = useState<SearchArea | null>(null);
  const [radiusInput, setRadiusInput] = useState("");
  const [pinLat, setPinLat] = useState("");
  const [pinLng, setPinLng] = useState("");
  const [busy, setBusy] = useState(false);
  const [rateLimited, setRateLimited] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const search = useLocationSearch(query, enabled && !rateLimited);

  useEffect(() => {
    if (!search.isRateLimited) {
      return;
    }
    setRateLimited(true);
    toast.error("Too many location searches. Wait a moment, then try again.");
    const id = window.setTimeout(() => setRateLimited(false), RATE_LIMIT_DISABLE_MS);
    return () => window.clearTimeout(id);
  }, [search.isRateLimited]);

  useEffect(() => {
    onPanelOffChange?.(search.panelOff);
  }, [search.panelOff, onPanelOffChange]);

  useEffect(() => {
    if (search.panelOff) {
      setSelected(null);
      setSearchArea(null);
      onSelectionChange(null);
    }
  }, [search.panelOff, onSelectionChange]);

  const candidates = useMemo(() => {
    const data = search.data;
    if (!data) {
      return [] as ResolvedLocation[];
    }
    if (data.candidates && data.candidates.length > 0) {
      return data.candidates;
    }
    if (data.selected) {
      return [data.selected];
    }
    return [];
  }, [search.data]);

  const radiusEditable = isRadiusEditableStrategy(
    searchArea?.strategy,
    selected?.location_type,
  );

  useEffect(() => {
    if (!selected) {
      onSelectionChange(null);
      return;
    }
    const radiusValue =
      radiusEditable && radiusInput.trim() !== ""
        ? Number(radiusInput)
        : null;
    const radius_km =
      radiusEditable && radiusValue !== null && Number.isFinite(radiusValue)
        ? radiusValue
        : null;
    onSelectionChange({
      discovery_anchor: toDiscoveryAnchor(selected, query),
      radius_km: searchArea?.strategy === "city_boundary" ||
        searchArea?.strategy === "admin_boundary" ||
        searchArea?.strategy === "polygon"
        ? null
        : radius_km ?? searchArea?.radius_km ?? null,
      searchArea,
    });
  }, [
    selected,
    searchArea,
    radiusInput,
    radiusEditable,
    query,
    onSelectionChange,
  ]);

  if (search.panelOff) {
    return null;
  }

  async function confirmCandidate(candidate: ResolvedLocation) {
    setBusy(true);
    setActionError(null);
    try {
      const resolved = await resolveLocation({
        query: query.trim() || candidate.canonical_name,
        provider: candidate.provider,
        provider_id: candidate.provider_id ?? null,
      });
      const confirmed = resolved.selected ?? candidate;
      setSelected(confirmed);
      const area = await searchLocationArea({
        anchor: confirmed,
        radius_km: null,
      });
      setSearchArea(area);
      setRadiusInput(
        area.radius_km !== null && area.radius_km !== undefined
          ? String(area.radius_km)
          : "",
      );
    } catch (error) {
      if (error instanceof ApiError && error.status === 429) {
        setRateLimited(true);
        toast.error("Too many location requests. Wait a moment, then try again.");
        window.setTimeout(() => setRateLimited(false), RATE_LIMIT_DISABLE_MS);
      } else {
        const message =
          error instanceof ApiError
            ? error.message
            : "Couldn’t confirm that place. Try again.";
        setActionError(message);
        toast.error(message);
      }
    } finally {
      setBusy(false);
    }
  }

  async function applyRadius() {
    if (!selected || !radiusEditable) {
      return;
    }
    const parsed = Number(radiusInput);
    if (!Number.isFinite(parsed)) {
      setActionError("Enter a valid radius in kilometers.");
      return;
    }
    setBusy(true);
    setActionError(null);
    try {
      const area = await searchLocationArea({
        anchor: selected,
        radius_km: parsed,
      });
      setSearchArea(area);
      if (area.radius_km !== null && area.radius_km !== undefined) {
        setRadiusInput(String(area.radius_km));
      }
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "Couldn’t preview that search area.";
      setActionError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  }

  async function confirmMapPin() {
    const lat = Number(pinLat);
    const lng = Number(pinLng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      setActionError("Enter valid latitude and longitude for the map pin.");
      return;
    }
    const pin: ResolvedLocation = {
      canonical_name: `Map pin (${lat.toFixed(5)}, ${lng.toFixed(5)})`,
      location_type: "map_pin",
      lat,
      lng,
      provider: "user",
      provider_id: null,
      confidence: 1,
      explanation: "Visitor-entered map pin",
    };
    setBusy(true);
    setActionError(null);
    try {
      const parsedRadius = Number(radiusInput);
      const radius =
        Number.isFinite(parsedRadius) && radiusInput.trim() !== ""
          ? parsedRadius
          : null;
      const area = await searchLocationArea({
        anchor: pin,
        radius_km: radius,
      });
      setSelected(pin);
      setSearchArea(area);
      if (area.radius_km !== null && area.radius_km !== undefined) {
        setRadiusInput(String(area.radius_km));
      }
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "Couldn’t use that map pin.";
      setActionError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  }

  const controlsDisabled = disabled || busy || rateLimited;

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-border/80 bg-muted/30 p-4">
      <div className="space-y-1">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Search focus
        </p>
        <p className="text-sm text-muted-foreground">
          Pick a landmark or area inside this destination. The route still starts
          at the destination center unless you set a trip base later.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="location-query" className="text-sm font-medium">
          Refine place
        </label>
        <Input
          id="location-query"
          type="search"
          value={query}
          disabled={controlsDisabled}
          onChange={(event) => {
            setQuery(event.target.value);
            setSelected(null);
            setSearchArea(null);
          }}
          placeholder="Tiger Hill, monastery, neighborhood…"
        />
      </div>

      {search.isFetching ? (
        <p className="text-sm text-muted-foreground">Searching places…</p>
      ) : null}

      {search.isError ? (
        <div className="flex flex-col gap-2 text-sm">
          <p className="text-destructive" role="alert">
            Couldn’t search locations. Try again.
          </p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={controlsDisabled}
            onClick={() => {
              void search.refetch();
            }}
          >
            Retry
          </Button>
        </div>
      ) : null}

      {candidates.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {candidates.map((candidate) => {
            const active =
              selected !== null &&
              candidateKey(selected) === candidateKey(candidate);
            return (
              <li key={candidateKey(candidate)}>
                <button
                  type="button"
                  disabled={controlsDisabled}
                  className={
                    active
                      ? "w-full rounded-lg border border-primary bg-primary/5 px-3 py-2 text-left text-sm"
                      : "w-full rounded-lg border border-border/80 bg-card px-3 py-2 text-left text-sm hover:border-primary/40"
                  }
                  onClick={() => {
                    void confirmCandidate(candidate);
                  }}
                >
                  <span className="font-medium">{candidate.canonical_name}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    {locationTypeLabel(candidate.location_type)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}

      {search.enabled &&
      !search.isFetching &&
      !search.isError &&
      candidates.length === 0 ? (
        <p className="text-sm text-muted-foreground">No matching places yet.</p>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="map-pin-lat" className="text-sm font-medium">
            Map pin latitude
          </label>
          <Input
            id="map-pin-lat"
            type="text"
            inputMode="decimal"
            value={pinLat}
            disabled={controlsDisabled}
            onChange={(event) => setPinLat(event.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="map-pin-lng" className="text-sm font-medium">
            Map pin longitude
          </label>
          <Input
            id="map-pin-lng"
            type="text"
            inputMode="decimal"
            value={pinLng}
            disabled={controlsDisabled}
            onChange={(event) => setPinLng(event.target.value)}
          />
        </div>
      </div>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={controlsDisabled}
        onClick={() => {
          void confirmMapPin();
        }}
      >
        Use map pin
      </Button>

      {selected ? (
        <div className="space-y-2 rounded-lg border border-border/70 bg-card p-3 text-sm">
          <p>
            <span className="font-medium">Selected focus:</span>{" "}
            {selected.canonical_name} ({locationTypeLabel(selected.location_type)})
          </p>
          <p className="text-muted-foreground">
            Route starts at the destination center
            {destinationLabel.trim()
              ? ` (${destinationLabel.trim()})`
              : ""}
            .
          </p>
          {searchArea ? (
            <div className="space-y-1 text-muted-foreground">
              <p>Search area the server will store (text preview, not a map):</p>
              <p>Strategy: {searchArea.strategy}</p>
              {searchArea.radius_km !== null &&
              searchArea.radius_km !== undefined ? (
                <p>Radius: {searchArea.radius_km} km</p>
              ) : null}
              <p>Fallback used: {searchArea.fallback_used ? "yes" : "no"}</p>
              <p>{searchArea.description}</p>
            </div>
          ) : null}
          {radiusEditable ? (
            <div className="flex flex-wrap items-end gap-2">
              <div className="flex min-w-[8rem] flex-1 flex-col gap-1.5">
                <label htmlFor="location-radius" className="text-sm font-medium">
                  Radius (km)
                </label>
                <Input
                  id="location-radius"
                  type="text"
                  inputMode="decimal"
                  value={radiusInput}
                  disabled={controlsDisabled}
                  onChange={(event) => setRadiusInput(event.target.value)}
                />
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={controlsDisabled}
                onClick={() => {
                  void applyRadius();
                }}
              >
                Update preview
              </Button>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              Radius is fixed for this boundary strategy.
            </p>
          )}
        </div>
      ) : null}

      {actionError ? (
        <p className="text-sm text-destructive" role="alert">
          {actionError}
        </p>
      ) : null}
    </section>
  );
}

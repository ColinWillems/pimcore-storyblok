"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { NormalizedAsset } from "@/types/asset";
import type { AssetsApiResponse } from "@/types/api";
import { AssetCard } from "./AssetCard";

type AssetBrowserProps = {
  onSelect: (asset: NormalizedAsset) => void;
};

const DEFAULT_PAGE_SIZE = 20;

type FetchState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "loaded" };

export function AssetBrowser({ onSelect }: AssetBrowserProps) {
  const [assets, setAssets] = useState<NormalizedAsset[]>([]);
  const [fetchState, setFetchState] = useState<FetchState>({ status: "idle" });
  const [search, setSearch] = useState("");
  const [after, setAfter] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Debounce search to avoid hammering the API on every keystroke
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = setTimeout(() => {
      setDebouncedSearch(search);
    }, 350);
    return () => {
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    };
  }, [search]);

  const loadAssets = useCallback(
    async (searchTerm: string, startAfter: number, append: boolean) => {
      if (append) {
        setIsLoadingMore(true);
      } else {
        setFetchState({ status: "loading" });
        setAssets([]);
      }

      try {
        const params = new URLSearchParams({
          first: String(DEFAULT_PAGE_SIZE),
          after: String(startAfter),
        });
        if (searchTerm) params.set("search", searchTerm);

        const res = await fetch(`/api/pimcore/assets?${params.toString()}`);

        if (!res.ok) {
          const data = (await res.json()) as { error?: string };
          throw new Error(data.error ?? `HTTP ${res.status}`);
        }

        const data = (await res.json()) as AssetsApiResponse;

        setAssets((prev) => (append ? [...prev, ...data.assets] : data.assets));
        setAfter(data.pagination.nextAfter);
        setHasMore(data.pagination.hasMore);
        setFetchState({ status: "loaded" });
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Could not load Pimcore assets";
        if (append) {
          // Do not destroy the existing list on a "load more" error
          setFetchState({ status: "loaded" });
          alert(`Load more failed: ${message}`);
        } else {
          setFetchState({ status: "error", message });
        }
      } finally {
        setIsLoadingMore(false);
      }
    },
    []
  );

  // Initial load + reload when debounced search changes
  useEffect(() => {
    loadAssets(debouncedSearch, 0, false);
  }, [debouncedSearch, loadAssets]);

  function handleLoadMore() {
    loadAssets(debouncedSearch, after, true);
  }

  function handleRetry() {
    loadAssets(debouncedSearch, 0, false);
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Search */}
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-4.35-4.35M17 11A6 6 0 1 0 5 11a6 6 0 0 0 12 0z"
            />
          </svg>
        </div>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by filename or tag…"
          className="w-full rounded-lg border border-gray-200 py-2 pl-9 pr-3 text-sm text-gray-700 placeholder-gray-400 focus:border-sb-blue focus:outline-none focus:ring-1 focus:ring-sb-blue"
        />
      </div>

      {/* States */}
      {fetchState.status === "loading" && (
        <div className="flex items-center justify-center gap-2 py-12 text-sm text-gray-500">
          <Spinner />
          Loading assets…
        </div>
      )}

      {fetchState.status === "error" && (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-red-200 bg-red-50 py-10 text-center">
          <p className="text-sm font-medium text-red-700">
            {fetchState.message}
          </p>
          <button
            type="button"
            onClick={handleRetry}
            className="rounded-lg border border-red-300 bg-white px-4 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
          >
            Retry
          </button>
        </div>
      )}

      {fetchState.status === "loaded" && assets.length === 0 && (
        <div className="flex flex-col items-center gap-2 py-12 text-center text-sm text-gray-400">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-8 w-8"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <p>No assets found{search ? ` for "${search}"` : ""}.</p>
        </div>
      )}

      {/* Grid */}
      {assets.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {assets.map((asset) => (
            <AssetCard key={asset.id} asset={asset} onSelect={onSelect} />
          ))}
        </div>
      )}

      {/* Load more */}
      {hasMore && fetchState.status === "loaded" && (
        <button
          type="button"
          onClick={handleLoadMore}
          disabled={isLoadingMore}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoadingMore ? (
            <>
              <Spinner />
              Loading…
            </>
          ) : (
            "Load more"
          )}
        </button>
      )}
    </div>
  );
}

function Spinner() {
  return (
    <svg
      className="h-4 w-4 animate-spin text-sb-blue"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
      />
    </svg>
  );
}

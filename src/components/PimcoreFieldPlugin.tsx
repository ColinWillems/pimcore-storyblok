"use client";

import { useState } from "react";
import { usePimcoreFieldPlugin } from "@/lib/storyblok/useFieldPlugin";
import { SelectedAsset } from "./SelectedAsset";
import { AssetBrowser } from "./AssetBrowser";
import type { NormalizedAsset, PimcoreAssetField } from "@/types/asset";

export function PimcoreFieldPlugin() {
  const plugin = usePimcoreFieldPlugin();
  const [browserOpen, setBrowserOpen] = useState(false);

  if (plugin.type === "loading") {
    return (
      <div className="flex items-center gap-2 p-3 text-sm text-gray-400">
        <svg
          className="h-4 w-4 animate-spin"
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
        Initializing…
      </div>
    );
  }

  if (plugin.type === "error") {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
        Could not connect to the Storyblok editor. Please reload the page.
      </div>
    );
  }

  const currentValue = plugin.data.content;

  async function handleSelect(asset: NormalizedAsset) {
    const fieldValue: PimcoreAssetField = {
      source: "pimcore",
      id: asset.id,
      path: asset.path,
      url: asset.url,
      thumbnailUrl: asset.thumbnailUrl,
      image1000pxUrl: asset.image1000pxUrl,
      websiteImageArticleUrl: asset.websiteImageArticleUrl,
      galleryThumbnailUrl: asset.galleryThumbnailUrl,
      tags: asset.tags,
      selectedAt: new Date().toISOString(),
    };
    await plugin.actions.setContent(fieldValue);
    setBrowserOpen(false);
  }

  async function handleClear() {
    await plugin.actions.setContent(null);
    setBrowserOpen(false);
  }

  return (
    <div className="flex flex-col gap-3 p-3">
      {/* Currently selected asset */}
      {currentValue ? (
        <div className="flex flex-col gap-2">
          <SelectedAsset asset={currentValue} onClear={handleClear} />
          <button
            type="button"
            onClick={() => setBrowserOpen((o) => !o)}
            className="self-start rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50"
          >
            {browserOpen ? "Close browser" : "Change asset"}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setBrowserOpen(true)}
          className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-200 bg-white py-5 text-sm font-medium text-gray-500 transition-colors hover:border-sb-blue hover:text-sb-blue"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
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
          Select Pimcore asset
        </button>
      )}

      {/* Asset browser panel */}
      {browserOpen && (
        <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Pimcore Assets
            </h2>
            <button
              type="button"
              onClick={() => setBrowserOpen(false)}
              className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              aria-label="Close asset browser"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
          <AssetBrowser onSelect={handleSelect} />
        </div>
      )}
    </div>
  );
}

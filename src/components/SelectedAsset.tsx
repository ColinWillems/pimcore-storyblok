"use client";

import type { PimcoreAssetField } from "@/types/asset";

type SelectedAssetProps = {
  asset: PimcoreAssetField;
  onClear: () => void;
};

function getFilename(path: string | null | undefined): string {
  if (!path) return "Unknown file";
  return path.split("/").pop() ?? path;
}

export function SelectedAsset({ asset, onClear }: SelectedAssetProps) {
  const thumbUrl =
    asset.thumbnailUrl ??
    asset.galleryThumbnailUrl ??
    asset.image1000pxUrl ??
    asset.url;
  const filename = getFilename(asset.path);
  const tags = asset.tags ?? [];

  return (
    <div className="flex items-start gap-3 rounded-lg border border-sb-blue/30 bg-sb-blue/5 p-3">
      {/* Thumbnail */}
      <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded border border-gray-200 bg-gray-100">
        {thumbUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumbUrl}
            alt={filename}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-gray-300">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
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
          </div>
        )}
      </div>

      {/* Info */}
      <div className="min-w-0 flex-1">
        <p
          className="truncate text-sm font-medium text-gray-800"
          title={asset.path ?? undefined}
        >
          {filename}
        </p>
        {asset.path && (
          <p
            className="truncate text-xs text-gray-500"
            title={asset.path}
          >
            {asset.path}
          </p>
        )}
        {tags.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1">
            {tags.map((tag) => (
              <span
                key={tag}
                className="rounded bg-gray-200 px-1.5 py-0.5 text-[10px] text-gray-600"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Clear button */}
      <button
        type="button"
        onClick={onClear}
        className="flex-shrink-0 rounded p-1 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
        aria-label="Remove selected asset"
        title="Remove"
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
  );
}

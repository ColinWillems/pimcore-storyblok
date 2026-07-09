"use client";

import type { NormalizedAsset } from "@/types/asset";

type AssetCardProps = {
  asset: NormalizedAsset;
  onSelect: (asset: NormalizedAsset) => void;
};

function getFilename(path: string): string {
  return path.split("/").pop() ?? path;
}

export function AssetCard({ asset, onSelect }: AssetCardProps) {
  const thumbUrl = asset.thumbnailUrl ?? asset.galleryThumbnailUrl ?? asset.image1000pxUrl ?? asset.url;
  const filename = getFilename(asset.path);

  return (
    <button
      type="button"
      onClick={() => onSelect(asset)}
      className="group relative flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white text-left transition-all hover:border-sb-blue hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-sb-blue"
      title={asset.path}
    >
      {/* Thumbnail */}
      <div className="relative aspect-square w-full overflow-hidden bg-gray-100">
        {thumbUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumbUrl}
            alt={filename}
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-gray-400">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-10 w-10"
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

        {/* Hover overlay */}
        <div className="absolute inset-0 flex items-center justify-center bg-sb-blue/80 opacity-0 transition-opacity group-hover:opacity-100">
          <span className="rounded bg-white px-3 py-1 text-xs font-semibold text-sb-blue">
            Select
          </span>
        </div>
      </div>

      {/* Metadata */}
      <div className="flex flex-col gap-1 p-2">
        <p
          className="truncate text-xs font-medium text-gray-700"
          title={filename}
        >
          {filename}
        </p>
        {asset.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {asset.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-500"
              >
                {tag}
              </span>
            ))}
            {asset.tags.length > 3 && (
              <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-400">
                +{asset.tags.length - 3}
              </span>
            )}
          </div>
        )}
      </div>
    </button>
  );
}

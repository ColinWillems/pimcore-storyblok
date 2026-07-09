import type { NormalizedAsset } from "./asset";

/**
 * Pagination metadata included in list responses.
 */
export type PaginationMeta = {
  first: number;
  after: number;
  nextAfter: number;
  hasMore: boolean;
};

/**
 * Response shape for GET /api/pimcore/assets
 */
export type AssetsApiResponse = {
  assets: NormalizedAsset[];
  pagination: PaginationMeta;
};

/**
 * Response shape for GET /api/pimcore/assets/[id]
 */
export type AssetApiResponse = {
  asset: NormalizedAsset;
};

/**
 * Error response shape returned by all API routes on failure.
 */
export type ApiErrorResponse = {
  error: string;
};

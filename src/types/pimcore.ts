/**
 * Raw GraphQL response types from Pimcore.
 * These mirror the shape returned by the Pimcore GraphQL API before normalization.
 */

export type PimcoreTag = {
  name: string;
};

export type PimcoreAssetNode = {
  id: number;
  fullpath: string;
  websiteImageArticle: string | null;
  image1000px: string | null;
  galleryThumbnail: string | null;
  tags: PimcoreTag[] | null;
};

export type PimcoreAssetEdge = {
  node: PimcoreAssetNode | null;
};

export type PimcoreAssetListingData = {
  getAssetListing: {
    edges: PimcoreAssetEdge[];
  } | null;
};

export type PimcoreAssetListingResponse = {
  data: PimcoreAssetListingData;
  errors?: Array<{ message: string }>;
};

export type PimcoreAssetDetailData = {
  getAsset: PimcoreAssetNode | null;
};

export type PimcoreAssetDetailResponse = {
  data: PimcoreAssetDetailData;
  errors?: Array<{ message: string }>;
};

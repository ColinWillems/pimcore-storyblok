/**
 * Normalized asset shape used throughout the application.
 * Represents a Pimcore asset after normalization from the raw GraphQL response.
 */
export type NormalizedAsset = {
  id: number;
  path: string;
  url: string | null;
  thumbnailUrl: string | null;
  image1000pxUrl: string | null;
  websiteImageArticleUrl: string | null;
  galleryThumbnailUrl: string | null;
  tags: string[];
};

/**
 * The value stored in Storyblok when an editor selects a Pimcore asset.
 * This is what you will receive in your frontend rendering code.
 */
export type PimcoreAssetField = {
  source: "pimcore";
  id: number;
  path?: string | null;
  url?: string | null;
  thumbnailUrl?: string | null;
  image1000pxUrl?: string | null;
  websiteImageArticleUrl?: string | null;
  galleryThumbnailUrl?: string | null;
  tags?: string[] | null;
  selectedAt: string;
};

/**
 * URL variant keys used by the asset URL helper.
 */
export type AssetUrlVariant =
  | "original"
  | "image1000px"
  | "websiteImageArticle"
  | "galleryThumbnail";

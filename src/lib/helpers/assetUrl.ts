import type { PimcoreAssetField, AssetUrlVariant } from "@/types/asset";

/**
 * Resolve the URL for a Pimcore asset stored in a Storyblok field.
 *
 * @param asset  - The value stored in the Storyblok field (PimcoreAssetField),
 *                 or null/undefined when the field is empty.
 * @param variant - Which image variant to prefer. Defaults to "original".
 *   - "original"          → the source CDN URL
 *   - "image1000px"       → 1000 px wide variant
 *   - "websiteImageArticle" → article-optimised crop/resize
 *   - "galleryThumbnail"  → small thumbnail for grids/galleries
 *
 * @returns The resolved URL string, or null if the asset or URL is unavailable.
 *
 * @example
 * // In a Next.js component:
 * const url = getPimcoreAssetUrl(story.content.heroImage, "websiteImageArticle");
 * if (url) return <img src={url} alt="..." />;
 */
export function getPimcoreAssetUrl(
  asset: PimcoreAssetField | null | undefined,
  variant: AssetUrlVariant = "original"
): string | null {
  if (!asset) return null;

  switch (variant) {
    case "image1000px":
      return asset.image1000pxUrl ?? asset.url ?? null;

    case "websiteImageArticle":
      return asset.websiteImageArticleUrl ?? asset.url ?? null;

    case "galleryThumbnail":
      return (
        asset.galleryThumbnailUrl ??
        asset.thumbnailUrl ??
        asset.url ??
        null
      );

    case "original":
    default:
      return (
        asset.url ??
        asset.image1000pxUrl ??
        asset.websiteImageArticleUrl ??
        asset.galleryThumbnailUrl ??
        null
      );
  }
}

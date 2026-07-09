import type { PimcoreAssetNode } from "@/types/pimcore";
import type { NormalizedAsset } from "@/types/asset";

/**
 * Normalize a single raw Pimcore asset node into the stable NormalizedAsset shape.
 * Returns null when the node is missing required fields.
 */
export function normalizeAsset(node: PimcoreAssetNode): NormalizedAsset {
  return {
    id: node.id,
    path: node.fullpath,
    url: node.fullpath ?? null,
    thumbnailUrl: node.galleryThumbnail ?? node.image1000px ?? null,
    image1000pxUrl: node.image1000px ?? null,
    websiteImageArticleUrl: node.websiteImageArticle ?? null,
    galleryThumbnailUrl: node.galleryThumbnail ?? null,
    tags: node.tags?.map((t) => t.name).filter(Boolean) ?? [],
  };
}

/**
 * Normalize an array of raw Pimcore asset nodes, dropping any null nodes.
 */
export function normalizeAssets(
  nodes: Array<PimcoreAssetNode | null | undefined>
): NormalizedAsset[] {
  return nodes
    .filter((n): n is PimcoreAssetNode => n != null)
    .map(normalizeAsset);
}

/**
 * Filter normalized assets by a search string.
 * Matches against the asset path (filename) and tag names.
 * This is a client-side fallback; replace with Pimcore-side filtering when available.
 */
export function filterAssets(
  assets: NormalizedAsset[],
  search: string
): NormalizedAsset[] {
  const term = search.trim().toLowerCase();
  if (!term) return assets;

  return assets.filter((asset) => {
    const matchesPath = asset.path.toLowerCase().includes(term);
    const matchesTag = asset.tags.some((tag) =>
      tag.toLowerCase().includes(term)
    );
    return matchesPath || matchesTag;
  });
}

import { describe, it, expect } from "vitest";
import {
  normalizeAsset,
  normalizeAssets,
  filterAssets,
} from "../src/lib/pimcore/normalize";
import type { PimcoreAssetNode } from "../src/types/pimcore";

const fullNode: PimcoreAssetNode = {
  id: 170253,
  fullpath: "/Niko/products/hero.jpg",
  websiteImageArticle: "https://cdn.example.com/hero-article.jpg",
  image1000px: "https://cdn.example.com/hero-1000.jpg",
  galleryThumbnail: "https://cdn.example.com/hero-thumb.jpg",
  tags: [{ name: "product" }, { name: "hero" }],
};

const minimalNode: PimcoreAssetNode = {
  id: 1,
  fullpath: "/Niko/simple.png",
  websiteImageArticle: null,
  image1000px: null,
  galleryThumbnail: null,
  tags: null,
};

describe("normalizeAsset", () => {
  it("maps all fields from a full node", () => {
    const result = normalizeAsset(fullNode);

    expect(result.id).toBe(170253);
    expect(result.path).toBe("/Niko/products/hero.jpg");
    expect(result.url).toBe("/Niko/products/hero.jpg");
    expect(result.websiteImageArticleUrl).toBe(
      "https://cdn.example.com/hero-article.jpg"
    );
    expect(result.image1000pxUrl).toBe("https://cdn.example.com/hero-1000.jpg");
    expect(result.galleryThumbnailUrl).toBe(
      "https://cdn.example.com/hero-thumb.jpg"
    );
    expect(result.tags).toEqual(["product", "hero"]);
  });

  it("uses galleryThumbnail as thumbnailUrl when available", () => {
    const result = normalizeAsset(fullNode);
    expect(result.thumbnailUrl).toBe("https://cdn.example.com/hero-thumb.jpg");
  });

  it("falls back to image1000px for thumbnailUrl when galleryThumbnail is null", () => {
    const node: PimcoreAssetNode = {
      ...fullNode,
      galleryThumbnail: null,
    };
    const result = normalizeAsset(node);
    expect(result.thumbnailUrl).toBe("https://cdn.example.com/hero-1000.jpg");
  });

  it("returns null thumbnail when both gallery and 1000px are null", () => {
    const result = normalizeAsset(minimalNode);
    expect(result.thumbnailUrl).toBeNull();
  });

  it("returns empty tags array when tags is null", () => {
    const result = normalizeAsset(minimalNode);
    expect(result.tags).toEqual([]);
  });

  it("returns null CDN URLs when all thumbnail fields are null", () => {
    const result = normalizeAsset(minimalNode);
    expect(result.websiteImageArticleUrl).toBeNull();
    expect(result.image1000pxUrl).toBeNull();
    expect(result.galleryThumbnailUrl).toBeNull();
  });
});

describe("normalizeAssets", () => {
  it("normalizes an array of nodes", () => {
    const result = normalizeAssets([fullNode, minimalNode]);
    expect(result).toHaveLength(2);
    expect(result[0].id).toBe(170253);
    expect(result[1].id).toBe(1);
  });

  it("drops null nodes", () => {
    const result = normalizeAssets([null, fullNode, undefined, minimalNode]);
    expect(result).toHaveLength(2);
  });

  it("returns empty array for empty input", () => {
    expect(normalizeAssets([])).toEqual([]);
  });
});

describe("filterAssets", () => {
  const assets = [
    normalizeAsset(fullNode),
    normalizeAsset(minimalNode),
    normalizeAsset({
      ...fullNode,
      id: 2,
      fullpath: "/Niko/banners/spring.jpg",
      tags: [{ name: "banner" }, { name: "season" }],
    }),
  ];

  it("returns all assets when search is empty", () => {
    expect(filterAssets(assets, "")).toHaveLength(3);
    expect(filterAssets(assets, "   ")).toHaveLength(3);
  });

  it("filters by path substring (case-insensitive)", () => {
    const result = filterAssets(assets, "HERO");
    expect(result).toHaveLength(1);
    expect(result[0].path).toBe("/Niko/products/hero.jpg");
  });

  it("filters by tag name", () => {
    const result = filterAssets(assets, "banner");
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(2);
  });

  it("returns empty array when nothing matches", () => {
    expect(filterAssets(assets, "xyznonexistent")).toEqual([]);
  });

  it("matches partial tag name", () => {
    const result = filterAssets(assets, "prod");
    expect(result).toHaveLength(1);
    expect(result[0].tags).toContain("product");
  });
});

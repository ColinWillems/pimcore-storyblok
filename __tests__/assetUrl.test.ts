import { describe, it, expect } from "vitest";
import { getPimcoreAssetUrl } from "../src/lib/helpers/assetUrl";
import type { PimcoreAssetField } from "../src/types/asset";

const fullAsset: PimcoreAssetField = {
  source: "pimcore",
  id: 170253,
  path: "/Niko/products/hero.jpg",
  url: "https://cdn.example.com/hero.jpg",
  thumbnailUrl: "https://cdn.example.com/hero-thumb.jpg",
  image1000pxUrl: "https://cdn.example.com/hero-1000.jpg",
  websiteImageArticleUrl: "https://cdn.example.com/hero-article.jpg",
  galleryThumbnailUrl: "https://cdn.example.com/hero-gallery.jpg",
  tags: ["product"],
  selectedAt: "2026-07-09T00:00:00.000Z",
};

describe("getPimcoreAssetUrl", () => {
  describe("null / undefined input", () => {
    it("returns null for null", () => {
      expect(getPimcoreAssetUrl(null)).toBeNull();
    });

    it("returns null for undefined", () => {
      expect(getPimcoreAssetUrl(undefined)).toBeNull();
    });
  });

  describe("variant: original (default)", () => {
    it("returns url when present", () => {
      expect(getPimcoreAssetUrl(fullAsset)).toBe(
        "https://cdn.example.com/hero.jpg"
      );
    });

    it("falls back to image1000px when url is missing", () => {
      const asset: PimcoreAssetField = { ...fullAsset, url: null };
      expect(getPimcoreAssetUrl(asset, "original")).toBe(
        "https://cdn.example.com/hero-1000.jpg"
      );
    });

    it("falls back to websiteImageArticle when url and image1000px are missing", () => {
      const asset: PimcoreAssetField = {
        ...fullAsset,
        url: null,
        image1000pxUrl: null,
      };
      expect(getPimcoreAssetUrl(asset, "original")).toBe(
        "https://cdn.example.com/hero-article.jpg"
      );
    });

    it("falls back to galleryThumbnail as last resort", () => {
      const asset: PimcoreAssetField = {
        ...fullAsset,
        url: null,
        image1000pxUrl: null,
        websiteImageArticleUrl: null,
      };
      expect(getPimcoreAssetUrl(asset, "original")).toBe(
        "https://cdn.example.com/hero-gallery.jpg"
      );
    });

    it("returns null when no URLs are available", () => {
      const asset: PimcoreAssetField = {
        ...fullAsset,
        url: null,
        image1000pxUrl: null,
        websiteImageArticleUrl: null,
        galleryThumbnailUrl: null,
      };
      expect(getPimcoreAssetUrl(asset, "original")).toBeNull();
    });
  });

  describe("variant: image1000px", () => {
    it("returns image1000pxUrl when present", () => {
      expect(getPimcoreAssetUrl(fullAsset, "image1000px")).toBe(
        "https://cdn.example.com/hero-1000.jpg"
      );
    });

    it("falls back to url when image1000pxUrl is missing", () => {
      const asset: PimcoreAssetField = {
        ...fullAsset,
        image1000pxUrl: null,
      };
      expect(getPimcoreAssetUrl(asset, "image1000px")).toBe(
        "https://cdn.example.com/hero.jpg"
      );
    });

    it("returns null when both image1000pxUrl and url are missing", () => {
      const asset: PimcoreAssetField = {
        ...fullAsset,
        image1000pxUrl: null,
        url: null,
      };
      expect(getPimcoreAssetUrl(asset, "image1000px")).toBeNull();
    });
  });

  describe("variant: websiteImageArticle", () => {
    it("returns websiteImageArticleUrl when present", () => {
      expect(getPimcoreAssetUrl(fullAsset, "websiteImageArticle")).toBe(
        "https://cdn.example.com/hero-article.jpg"
      );
    });

    it("falls back to url when websiteImageArticleUrl is missing", () => {
      const asset: PimcoreAssetField = {
        ...fullAsset,
        websiteImageArticleUrl: null,
      };
      expect(getPimcoreAssetUrl(asset, "websiteImageArticle")).toBe(
        "https://cdn.example.com/hero.jpg"
      );
    });
  });

  describe("variant: galleryThumbnail", () => {
    it("returns galleryThumbnailUrl when present", () => {
      expect(getPimcoreAssetUrl(fullAsset, "galleryThumbnail")).toBe(
        "https://cdn.example.com/hero-gallery.jpg"
      );
    });

    it("falls back to thumbnailUrl when galleryThumbnailUrl is missing", () => {
      const asset: PimcoreAssetField = {
        ...fullAsset,
        galleryThumbnailUrl: null,
      };
      expect(getPimcoreAssetUrl(asset, "galleryThumbnail")).toBe(
        "https://cdn.example.com/hero-thumb.jpg"
      );
    });

    it("falls back to url when both gallery and thumbnail are missing", () => {
      const asset: PimcoreAssetField = {
        ...fullAsset,
        galleryThumbnailUrl: null,
        thumbnailUrl: null,
      };
      expect(getPimcoreAssetUrl(asset, "galleryThumbnail")).toBe(
        "https://cdn.example.com/hero.jpg"
      );
    });
  });
});

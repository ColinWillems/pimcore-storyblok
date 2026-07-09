"use client";

import {
  useFieldPlugin as useFieldPluginBase,
  type FieldPluginResponse,
} from "@storyblok/field-plugin/react";
import type { PimcoreAssetField } from "@/types/asset";

/**
 * Thin type-safe wrapper around the Storyblok Field Plugin SDK hook.
 *
 * The `content` value is typed as `PimcoreAssetField | null` to match what
 * this plugin stores. `actions.setContent` accepts the same union so callers
 * can pass `null` to clear the selection.
 *
 * Usage:
 *   const plugin = usePimcoreFieldPlugin();
 *   if (plugin.type !== "loaded") return null;
 *   const current = plugin.data.content;          // PimcoreAssetField | null
 *   plugin.actions.setContent(selectedAsset);     // save
 *   plugin.actions.setContent(null);              // clear
 */
export function usePimcoreFieldPlugin(): FieldPluginResponse<PimcoreAssetField | null> {
  return useFieldPluginBase<PimcoreAssetField | null>({
    validateContent: (content: unknown) => {
      if (content === null || content === undefined) {
        return { content: null };
      }
      if (
        typeof content === "object" &&
        content !== null &&
        "source" in content &&
        (content as Record<string, unknown>).source === "pimcore" &&
        "id" in content
      ) {
        return { content: content as PimcoreAssetField };
      }
      // Unrecognised value — treat as empty to avoid crashing the editor
      return {
        content: null,
        error: `Unexpected field value: ${JSON.stringify(content)}`,
      };
    },
  });
}

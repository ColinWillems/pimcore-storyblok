"use client";

import { PimcoreFieldPlugin } from "@/components/PimcoreFieldPlugin";

/**
 * Entry point for the Storyblok field plugin.
 *
 * This page runs inside an iframe embedded in the Storyblok Visual Editor.
 * The @storyblok/field-plugin SDK connects via postMessage automatically
 * when the page loads inside the editor. When accessed directly in a browser
 * (outside the editor), the plugin will remain in "loading" state — this is
 * expected behaviour for field plugins.
 */
export default function FieldPluginPage() {
  return <PimcoreFieldPlugin />;
}

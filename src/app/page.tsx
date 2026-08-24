"use client";

import { PimcoreFieldPlugin } from "@/components/PimcoreFieldPlugin";

/**
 * Entry point for the Storyblok field plugin.
 *
 * This page runs inside an iframe embedded in the Storyblok Visual Editor
 * (or the plugin sandbox). The @storyblok/field-plugin SDK connects via
 * postMessage when the iframe URL includes Storyblok's `uid` and `host`
 * query params. Opened as a top-level tab, the picker still works in
 * local development mode but does not save to a story.
 */
export default function FieldPluginPage() {
  return <PimcoreFieldPlugin />;
}

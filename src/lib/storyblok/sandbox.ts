"use client";

const SANDBOX_BASE = "https://plugin-sandbox.storyblok.com/field-plugin/";

/**
 * Storyblok Plugin Sandbox URL that iframes the current origin.
 * The sandbox is HTTPS; browsers allow it to embed http://localhost.
 */
export function getStoryblokSandboxUrl(): string {
  if (typeof window === "undefined") return SANDBOX_BASE;
  const params = new URLSearchParams({
    url: `${window.location.origin}/`,
  });
  return `${SANDBOX_BASE}?${params.toString()}`;
}

export function isEmbeddedInParentWindow(): boolean {
  return typeof window !== "undefined" && window.parent !== window;
}

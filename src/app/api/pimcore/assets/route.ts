import { NextRequest, NextResponse } from "next/server";
import { fetchAssetListing } from "@/lib/pimcore/client";
import {
  PimcoreConfigError,
  PimcoreNetworkError,
} from "@/lib/pimcore/client";
import { normalizeAssets, filterAssets } from "@/lib/pimcore/normalize";
import type { AssetsApiResponse, ApiErrorResponse } from "@/types/api";

const DEFAULT_FIRST = 20;
const MAX_FIRST = 100;

export async function GET(
  request: NextRequest
): Promise<NextResponse<AssetsApiResponse | ApiErrorResponse>> {
  const { searchParams } = request.nextUrl;

  // --- Parse and validate query parameters ---
  const firstRaw = searchParams.get("first");
  const afterRaw = searchParams.get("after");
  const search = searchParams.get("search")?.trim() ?? "";

  const firstParsed = firstRaw !== null ? parseInt(firstRaw, 10) : DEFAULT_FIRST;
  const afterParsed = afterRaw !== null ? parseInt(afterRaw, 10) : 0;

  if (isNaN(firstParsed) || firstParsed < 1) {
    return NextResponse.json(
      { error: "Invalid 'first' parameter: must be a positive integer" },
      { status: 400 }
    );
  }
  if (isNaN(afterParsed) || afterParsed < 0) {
    return NextResponse.json(
      { error: "Invalid 'after' parameter: must be a non-negative integer" },
      { status: 400 }
    );
  }

  const first = Math.min(firstParsed, MAX_FIRST);
  const after = afterParsed;

  // --- Fetch from Pimcore ---
  // When search is provided, we fetch a larger batch so in-process filtering
  // can return a useful number of results. This logic is isolated here and can
  // be replaced with Pimcore-side filtering once the schema supports it.
  const fetchFirst = search ? MAX_FIRST : first;

  try {
    const response = await fetchAssetListing(fetchFirst, after);

    const edges = response.data.getAssetListing?.edges ?? [];
    const nodes = edges.map((e) => e.node);
    const allAssets = normalizeAssets(nodes);

    // In-process search filter (fallback until Pimcore exposes a search param)
    const filteredAssets = search
      ? filterAssets(allAssets, search)
      : allAssets;

    // When search is active, pagination is approximate (we filtered in-process)
    const pagedAssets = search ? filteredAssets.slice(0, first) : filteredAssets;

    const hasMore = search
      ? filteredAssets.length > first
      : allAssets.length === fetchFirst;

    const body: AssetsApiResponse = {
      assets: pagedAssets,
      pagination: {
        first,
        after,
        nextAfter: after + pagedAssets.length,
        hasMore,
      },
    };

    return NextResponse.json(body);
  } catch (err) {
    if (err instanceof PimcoreConfigError) {
      return NextResponse.json(
        { error: "Server configuration error" },
        { status: 500 }
      );
    }
    if (err instanceof PimcoreNetworkError) {
      return NextResponse.json(
        { error: "Could not reach the asset service. Please try again." },
        { status: 502 }
      );
    }
    return NextResponse.json(
      { error: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}

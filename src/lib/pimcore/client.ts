// This file must only ever run on the server.
// The "server-only" import will cause a build error if it is accidentally
// imported into a client component or browser bundle.
import "server-only";

import type {
  PimcoreAssetListingResponse,
  PimcoreAssetDetailResponse,
} from "@/types/pimcore";
import { GET_ASSET_LISTING, GET_ASSET } from "./queries";

class PimcoreConfigError extends Error {
  readonly status = 500;
  constructor(message: string) {
    super(message);
    this.name = "PimcoreConfigError";
  }
}

class PimcoreNetworkError extends Error {
  readonly status = 502;
  constructor(message: string) {
    super(message);
    this.name = "PimcoreNetworkError";
  }
}

export { PimcoreConfigError, PimcoreNetworkError };

function getConfig(): { endpoint: string; apiKey: string } {
  const endpoint = process.env.PIMCORE_GRAPHQL_ENDPOINT;
  const apiKey = process.env.PIMCORE_GRAPHQL_API_KEY;

  if (!endpoint) {
    throw new PimcoreConfigError(
      "PIMCORE_GRAPHQL_ENDPOINT environment variable is not set"
    );
  }
  if (!apiKey) {
    throw new PimcoreConfigError(
      "PIMCORE_GRAPHQL_API_KEY environment variable is not set"
    );
  }

  return { endpoint, apiKey };
}

async function graphqlRequest<T>(
  query: string,
  variables: Record<string, unknown>
): Promise<T> {
  const { endpoint, apiKey } = getConfig();

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": apiKey,
      },
      body: JSON.stringify({ query, variables }),
      // Do not cache by default; API routes handle their own caching strategy.
      cache: "no-store",
    });
  } catch (err) {
    throw new PimcoreNetworkError(
      `Could not reach Pimcore GraphQL endpoint: ${err instanceof Error ? err.message : "unknown error"}`
    );
  }

  if (!response.ok) {
    throw new PimcoreNetworkError(
      `Pimcore GraphQL responded with HTTP ${response.status}`
    );
  }

  const json = (await response.json()) as T & {
    errors?: Array<{ message: string }>;
  };

  if (json.errors && json.errors.length > 0) {
    throw new PimcoreNetworkError(
      `Pimcore GraphQL error: ${json.errors.map((e) => e.message).join(", ")}`
    );
  }

  return json;
}

/**
 * Fetch a paginated list of assets from Pimcore.
 */
export async function fetchAssetListing(
  first: number,
  after: number
): Promise<PimcoreAssetListingResponse> {
  return graphqlRequest<PimcoreAssetListingResponse>(GET_ASSET_LISTING, {
    first,
    after,
  });
}

/**
 * Fetch a single asset by its numeric Pimcore ID.
 */
export async function fetchAssetById(
  id: number
): Promise<PimcoreAssetDetailResponse> {
  return graphqlRequest<PimcoreAssetDetailResponse>(GET_ASSET, { id });
}

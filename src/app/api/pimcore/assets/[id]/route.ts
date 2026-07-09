import { NextRequest, NextResponse } from "next/server";
import { fetchAssetById } from "@/lib/pimcore/client";
import {
  PimcoreConfigError,
  PimcoreNetworkError,
} from "@/lib/pimcore/client";
import { normalizeAsset } from "@/lib/pimcore/normalize";
import type { AssetApiResponse, ApiErrorResponse } from "@/types/api";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<AssetApiResponse | ApiErrorResponse>> {
  const { id: idRaw } = await params;
  const id = parseInt(idRaw, 10);

  if (isNaN(id) || id < 1) {
    return NextResponse.json(
      { error: "Invalid asset ID: must be a positive integer" },
      { status: 400 }
    );
  }

  try {
    const response = await fetchAssetById(id);
    const node = response.data.getAsset;

    if (!node) {
      return NextResponse.json({ error: "Asset not found" }, { status: 404 });
    }

    const asset = normalizeAsset(node);

    return NextResponse.json({ asset });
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

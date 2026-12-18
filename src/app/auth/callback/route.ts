import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const raw = url.searchParams.get("next") ?? "/dashboard";
  // Only allow same-site relative paths (blocks https://evil.com and //evil.com)
  const next =
    raw.startsWith("/") && !raw.startsWith("//") && !raw.startsWith("/\\")
      ? raw
      : "/dashboard";
  return NextResponse.redirect(new URL(next, url.origin));
}

import { NextResponse } from "next/server";
import { getResults } from "@/lib/poll-server";

export const dynamic = "force-dynamic";

/** Live results: ?constituency=<id> (or ?county=<id>) for an area, none for Kenya. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  try {
    const results = await getResults({
      constituency: url.searchParams.get("constituency"),
      county: url.searchParams.get("county"),
    });
    if (!results) return NextResponse.json({ enabled: false }, { status: 200 });
    return NextResponse.json(
      { enabled: true, ...results },
      { headers: { "Cache-Control": "public, max-age=0, s-maxage=10, stale-while-revalidate=30" } },
    );
  } catch (err) {
    console.error("[poll/results] failed", err);
    return NextResponse.json({ error: "Could not load results." }, { status: 500 });
  }
}

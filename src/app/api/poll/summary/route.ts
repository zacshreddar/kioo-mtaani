import { NextResponse } from "next/server";
import { getSummary } from "@/lib/poll-server";

export const dynamic = "force-dynamic";

/** Counts and presidential leader per county and constituency, for the map. */
export async function GET() {
  try {
    const summary = await getSummary();
    if (!summary) return NextResponse.json({ enabled: false });
    return NextResponse.json(
      { enabled: true, ...summary },
      { headers: { "Cache-Control": "public, max-age=0, s-maxage=10, stale-while-revalidate=30" } },
    );
  } catch (err) {
    console.error("[poll/summary] failed", err);
    return NextResponse.json({ error: "Could not load the map." }, { status: 500 });
  }
}

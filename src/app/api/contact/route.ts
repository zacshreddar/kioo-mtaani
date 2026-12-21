import { NextResponse } from "next/server";
import { db } from "@/db";
import { messages } from "@/db/schema";

function str(value: unknown, max = 400) {
  return String(value ?? "").trim().slice(0, max);
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const name = str(body.name, 160);
  const contact = str(body.contact, 200);
  const text = str(body.body ?? body.message, 4000);

  if (!name || !contact || !text) {
    return NextResponse.json(
      { error: "Name, contact and message are all required." },
      { status: 400 },
    );
  }

  try {
    await db.insert(messages).values({ name, contact, body: text });
  } catch (err) {
    console.error("[api/contact] insert failed", err);
    return NextResponse.json(
      { error: "We couldn't send that. Please email kioomtaani@gmail.com." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}

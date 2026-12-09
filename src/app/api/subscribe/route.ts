import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export const dynamic = "force-dynamic";

// Footer newsletter sign-up → `shanya_subscribers`.
export async function POST(req: Request) {
  try {
    const { email } = await req.json();
    const clean = String(email || "").trim().toLowerCase();
    if (clean.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({ error: "Sign-ups are not available right now." }, { status: 503 });
    }
    const { error } = await supabaseAdmin
      .from("shanya_subscribers")
      .upsert({ email: clean }, { onConflict: "email", ignoreDuplicates: true });
    if (error) throw new Error(error.message);
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error("subscribe error:", err);
    return NextResponse.json({ error: "Could not sign you up right now. Please try again later." }, { status: 500 });
  }
}

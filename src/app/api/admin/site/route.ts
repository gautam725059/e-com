import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminRequest } from "@/lib/adminAuth";
import { getSiteContent, saveSiteContent } from "@/lib/siteContent";

export const dynamic = "force-dynamic";

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });

// Current banners / posters / videos / category tiles / reviews.
export async function GET(req: Request) {
  if (!(await isAdminRequest(req))) return unauthorized();
  return NextResponse.json({ content: await getSiteContent() });
}

// Save them. The body is sanitised server-side; anything malformed is dropped.
export async function PUT(req: Request) {
  if (!(await isAdminRequest(req))) return unauthorized();
  try {
    const body = await req.json();
    const content = await saveSiteContent(body?.content);
    // Every storefront page reads this in the root layout — refresh them all.
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, content });
  } catch (err: any) {
    console.error("site content save error:", err);
    return NextResponse.json({ error: err?.message || "Could not save." }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/adminAuth";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export const dynamic = "force-dynamic";

const BUCKET = "product-images";

// Banners and videos are too big to send through a serverless function, so the
// admin browser uploads straight to Supabase Storage using a one-time signed
// URL issued here (only after the admin password checks out).
const TYPES: Record<string, { ext: string; kind: "image" | "video" }> = {
  "image/jpeg": { ext: "jpg", kind: "image" },
  "image/png": { ext: "png", kind: "image" },
  "image/webp": { ext: "webp", kind: "image" },
  "image/avif": { ext: "avif", kind: "image" },
  "video/mp4": { ext: "mp4", kind: "video" },
  "video/webm": { ext: "webm", kind: "video" },
};
const MAX_BYTES = { image: 10 * 1024 * 1024, video: 50 * 1024 * 1024 };

export async function POST(req: Request) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      { error: "Uploads need SUPABASE_SERVICE_ROLE_KEY in your environment." },
      { status: 503 }
    );
  }

  try {
    const { name, type, size } = await req.json();
    const t = TYPES[String(type)];
    if (!t) {
      return NextResponse.json(
        { error: "Please upload a JPG, PNG, WEBP or AVIF image, or an MP4 / WEBM video." },
        { status: 400 }
      );
    }
    const max = MAX_BYTES[t.kind];
    if (!Number.isFinite(size) || size <= 0 || size > max) {
      return NextResponse.json(
        { error: `${t.kind === "video" ? "Video" : "Image"} is too large (max ${max / 1024 / 1024} MB).` },
        { status: 400 }
      );
    }

    const slug =
      String(name || "")
        .replace(/\.[^.]+$/, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 40) || t.kind;
    const objectPath = `site/${Date.now()}-${slug}.${t.ext}`;

    const { data, error } = await supabaseAdmin.storage.from(BUCKET).createSignedUploadUrl(objectPath);
    if (error || !data) {
      console.error("signed upload url failed:", error);
      return NextResponse.json(
        { error: "Could not start the upload. Is the 'product-images' bucket created?", detail: error?.message },
        { status: 500 }
      );
    }

    const { data: pub } = supabaseAdmin.storage.from(BUCKET).getPublicUrl(objectPath);
    return NextResponse.json({ bucket: BUCKET, path: data.path, token: data.token, url: pub.publicUrl });
  } catch (err: any) {
    console.error("upload-url error:", err);
    return NextResponse.json({ error: "Could not start the upload.", detail: err?.message }, { status: 500 });
  }
}

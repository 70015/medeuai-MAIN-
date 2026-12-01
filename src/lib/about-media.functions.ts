import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const IMAGE_FIELDS = [
  "founder_image_url",
  "cofounder_image_url",
  "cover_image_url",
  "logo_url",
  "vision_image_url",
  "mission_image_url",
  "seo_og_image",
] as const;

function toPath(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const m = raw.match(/about-media\/(.+)$/);
  if (m?.[1]) return m[1].split("?")[0] ?? null;
  return /^https?:\/\//i.test(raw) ? null : raw;
}

// Public: signs only files that the published About page actually references.
export const getAboutImageUrl = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ path: z.string().min(1).max(500) }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row } = await supabaseAdmin
      .from("about_content")
      .select([...IMAGE_FIELDS, "gallery_images"].join(","))
      .eq("is_published", true)
      .maybeSingle();
    if (!row) return { url: null };
    const r = row as unknown as Record<string, unknown>;
    const allowed = new Set<string>();
    for (const f of IMAGE_FIELDS) {
      const p = toPath(r[f] as string | null);
      if (p) allowed.add(p);
    }
    for (const g of (r["gallery_images"] as string[] | null) ?? []) {
      const p = toPath(g);
      if (p) allowed.add(p);
    }
    if (!allowed.has(data.path)) return { url: null };
    const { data: signed } = await supabaseAdmin.storage
      .from("about-media")
      .createSignedUrl(data.path, 60 * 60 * 24);
    return { url: signed?.signedUrl ?? null };
  });

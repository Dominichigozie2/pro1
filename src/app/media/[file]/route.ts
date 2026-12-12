import { readMedia } from "@/lib/storage";

export async function GET(_req: Request, ctx: { params: Promise<{ file: string }> }) {
  const { file } = await ctx.params;
  const media = await readMedia(file);
  if (!media) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(media.buf), {
    headers: {
      "Content-Type": media.type,
      "Cache-Control": "public, max-age=31536000, immutable",
      "Last-Modified": media.mtime.toUTCString(),
      "X-Content-Type-Options": "nosniff",
    },
  });
}

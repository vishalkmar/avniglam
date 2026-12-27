import { buildLlmsTxt } from "@/lib/seo/llms";

/** GET /llms.txt — the business summary for AI assistants (see lib/seo/llms.js). */
export async function GET() {
  return new Response(await buildLlmsTxt(), {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400" },
  });
}

import { llmsFullTxt } from '@/lib/llms';
import { getBlogGuides } from '@/lib/blog-guides';

/** /llms-full.txt for AI answer engines. ISR: new blog posts appear within 5 minutes. */
export const revalidate = 300;

export async function GET() {
  return new Response(llmsFullTxt(await getBlogGuides()), {
    headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=300' },
  });
}

import { VercelRequest, VercelResponse } from '@vercel/node';
import { scrapeUrl } from '../src/lib/firecrawl-scraper';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { url, includeScreenshot = false } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    console.log('[scrape-url] Scraping:', url);

    const result = await scrapeUrl(url, { includeScreenshot });

    console.log('[scrape-url] Scraping complete:', {
      url: result.url,
      title: result.title,
      contentLength: result.content.length,
    });

    return res.status(200).json({
      success: true,
      data: result,
    });

  } catch (error) {
    console.error('[scrape-url] Error:', error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to scrape URL',
    });
  }
}

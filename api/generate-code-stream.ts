import { VercelRequest, VercelResponse } from '@vercel/node';
import { createScraper } from '../src/lib/firecrawl-scraper';

const DEFAULT_MODEL = process.env.AI_GATEWAY_MODEL || 'openai/gpt-4.1-nano';
const GATEWAY_URL = process.env.AI_GATEWAY_URL || 'https://ai-gateway.vercel.sh/v1/chat/completions';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { prompt, model = DEFAULT_MODEL, scrapeUrl } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const apiKey = process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_AI_GATEWAY_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'AI Gateway API key not configured' });
    }

    console.log('[generate-code-stream] Starting code generation:', { prompt, model, scrapeUrl });

    // If URL provided, scrape it first
    let scrapedContent = '';
    if (scrapeUrl) {
      try {
        console.log('[generate-code-stream] Scraping URL:', scrapeUrl);
        const scraper = createScraper();
        const result = await scraper.scrapeForCodeGeneration(scrapeUrl);
        scrapedContent = `\n\nScraped Content from ${scrapeUrl}:\n${result.content}\n\nIdentified Components: ${result.components.join(', ')}\n${result.styles}`;
        console.log('[generate-code-stream] Scraping complete, content length:', result.content.length);
      } catch (error) {
        console.error('[generate-code-stream] Scraping failed:', error);
        scrapedContent = `\n\nNote: Failed to scrape ${scrapeUrl}. Proceeding with prompt only.`;
      }
    }

    const systemPrompt = `You are an expert React developer. Generate clean, modern React code for Vite applications with Tailwind CSS. Return complete, runnable code files.`;

    // Set response headers for streaming
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    // Call AI Gateway with streaming
    const response = await fetch(GATEWAY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.7,
        stream: true,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `${prompt}${scrapedContent}` },
        ],
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`AI Gateway error: ${error}`);
    }

    // Stream response to client
    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('Response body is not readable');
    }

    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      
      if (done) {
        res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
        break;
      }

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          
          if (data === '[DONE]') {
            continue;
          }

          try {
            const parsed = JSON.parse(data);
            const content = parsed.choices?.[0]?.delta?.content;
            
            if (content) {
              res.write(`data: ${JSON.stringify({ type: 'chunk', content })}\n\n`);
            }
          } catch (e) {
            // Ignore JSON parse errors for incomplete chunks
          }
        }
      }
    }

    res.end();

  } catch (error) {
    console.error('[generate-code-stream] Error:', error);
    res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Failed to generate code' 
    });
  }
}

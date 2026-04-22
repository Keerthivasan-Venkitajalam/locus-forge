import { VercelRequest, VercelResponse } from '@vercel/node';
import { streamText } from 'ai';
import { getAIModel, AI_CONFIGS } from '../src/lib/ai-providers';
import { createScraper } from '../src/lib/firecrawl-scraper';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { prompt, provider = 'anthropic', model = 'claude-3-5-sonnet-20241022', scrapeUrl } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    console.log('[generate-code-stream] Starting code generation:', { prompt, provider, model, scrapeUrl });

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

    // Build enhanced prompt with scraped content
    const enhancedPrompt = `${prompt}${scrapedContent}`;

    // Get AI model
    const aiModel = getAIModel(provider as any, model);

    // Set response headers for streaming
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    // Stream the AI response
    const result = await streamText({
      model: aiModel,
      prompt: enhancedPrompt,
      temperature: AI_CONFIGS.codeGeneration.temperature,
      maxTokens: AI_CONFIGS.codeGeneration.maxTokens,
    });

    // Stream to client
    for await (const chunk of result.textStream) {
      res.write(`data: ${JSON.stringify({ type: 'chunk', content: chunk })}\n\n`);
    }

    res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
    res.end();

  } catch (error) {
    console.error('[generate-code-stream] Error:', error);
    res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Failed to generate code' 
    });
  }
}

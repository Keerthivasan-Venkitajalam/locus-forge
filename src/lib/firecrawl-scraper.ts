/**
 * Firecrawl URL Scraper
 * Scrapes websites and extracts content for AI code generation
 */

import FirecrawlApp from '@mendable/firecrawl-js';

export interface ScrapeResult {
  url: string;
  title: string;
  content: string;
  markdown: string;
  html: string;
  metadata: {
    title?: string;
    description?: string;
    keywords?: string;
    ogImage?: string;
  };
  screenshot?: string;
}

export interface ScrapeOptions {
  includeScreenshot?: boolean;
  waitFor?: number;
  timeout?: number;
}

/**
 * Firecrawl Scraper Class
 */
export class FirecrawlScraper {
  private app: FirecrawlApp;

  constructor() {
    const apiKey = process.env.FIRECRAWL_API_KEY;
    if (!apiKey) {
      throw new Error('FIRECRAWL_API_KEY is not configured');
    }

    this.app = new FirecrawlApp({ apiKey });
  }

  /**
   * Scrape a single URL
   */
  async scrapeUrl(url: string, options: ScrapeOptions = {}): Promise<ScrapeResult> {
    try {
      const result = await this.app.scrapeUrl(url, {
        formats: ['markdown', 'html'],
        waitFor: options.waitFor || 0,
        timeout: options.timeout || 30000,
      });

      if (!result.success) {
        throw new Error('Failed to scrape URL');
      }

      // Handle different response structures
      const data = result as any;
      return {
        url,
        title: data.metadata?.title || data.data?.metadata?.title || '',
        content: data.markdown || data.data?.markdown || '',
        markdown: data.markdown || data.data?.markdown || '',
        html: data.html || data.data?.html || '',
        metadata: {
          title: data.metadata?.title || data.data?.metadata?.title,
          description: data.metadata?.description || data.data?.metadata?.description,
          keywords: data.metadata?.keywords || data.data?.metadata?.keywords,
          ogImage: data.metadata?.ogImage || data.data?.metadata?.ogImage,
        },
        screenshot: options.includeScreenshot ? (data.screenshot || data.data?.screenshot) : undefined,
      };
    } catch (error) {
      console.error('Failed to scrape URL:', error);
      throw new Error(`Failed to scrape ${url}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Scrape a URL and extract structured data for code generation
   */
  async scrapeForCodeGeneration(url: string): Promise<{
    content: string;
    structure: string;
    components: string[];
    styles: string;
  }> {
    const result = await this.scrapeUrl(url);

    // Extract structure from markdown
    const structure = this.extractStructure(result.markdown);
    
    // Identify components
    const components = this.identifyComponents(result.markdown);
    
    // Extract styling information
    const styles = this.extractStyles(result.html);

    return {
      content: result.markdown,
      structure,
      components,
      styles,
    };
  }

  /**
   * Extract page structure from markdown
   */
  private extractStructure(markdown: string): string {
    const lines = markdown.split('\n');
    const structure: string[] = [];

    for (const line of lines) {
      // Extract headers
      if (line.startsWith('#')) {
        structure.push(line);
      }
    }

    return structure.join('\n');
  }

  /**
   * Identify potential React components from content
   */
  private identifyComponents(markdown: string): string[] {
    const components: Set<string> = new Set();

    // Common UI components
    if (markdown.includes('button') || markdown.includes('Button')) {
      components.add('Button');
    }
    if (markdown.includes('nav') || markdown.includes('navigation')) {
      components.add('Navigation');
    }
    if (markdown.includes('hero') || markdown.includes('Hero')) {
      components.add('Hero');
    }
    if (markdown.includes('footer') || markdown.includes('Footer')) {
      components.add('Footer');
    }
    if (markdown.includes('card') || markdown.includes('Card')) {
      components.add('Card');
    }
    if (markdown.includes('form') || markdown.includes('Form')) {
      components.add('Form');
    }
    if (markdown.includes('feature') || markdown.includes('Feature')) {
      components.add('Features');
    }
    if (markdown.includes('testimonial') || markdown.includes('Testimonial')) {
      components.add('Testimonials');
    }
    if (markdown.includes('pricing') || markdown.includes('Pricing')) {
      components.add('Pricing');
    }
    if (markdown.includes('logo') || markdown.includes('Logo')) {
      components.add('Logo');
    }

    return Array.from(components);
  }

  /**
   * Extract styling information from HTML
   */
  private extractStyles(html: string): string {
    // Extract color scheme
    const colors: string[] = [];
    const colorRegex = /#[0-9A-Fa-f]{6}|rgb\([^)]+\)|rgba\([^)]+\)/g;
    const matches = html.match(colorRegex);
    
    if (matches) {
      colors.push(...new Set(matches).values());
    }

    return `Colors: ${colors.slice(0, 10).join(', ')}`;
  }

  /**
   * Take a screenshot of a URL
   */
  async screenshot(url: string): Promise<string> {
    const result = await this.scrapeUrl(url, { includeScreenshot: true });
    return result.screenshot || '';
  }
}

/**
 * Create a new Firecrawl scraper instance
 */
export function createScraper(): FirecrawlScraper {
  return new FirecrawlScraper();
}

/**
 * Quick scrape function
 */
export async function scrapeUrl(url: string, options?: ScrapeOptions): Promise<ScrapeResult> {
  const scraper = createScraper();
  return scraper.scrapeUrl(url, options);
}

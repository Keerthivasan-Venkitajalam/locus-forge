/**
 * AI Stream Service
 * Handles real-time AI code generation with streaming
 */

export interface AIStreamOptions {
  prompt: string;
  provider?: 'anthropic' | 'openai' | 'google' | 'groq';
  model?: string;
  scrapeUrl?: string;
  onChunk?: (chunk: string) => void;
  onComplete?: (fullResponse: string) => void;
  onError?: (error: Error) => void;
}

export class AIStreamService {
  private apiBaseUrl: string;

  constructor(apiBaseUrl: string = '') {
    this.apiBaseUrl = apiBaseUrl || window.location.origin;
  }

  /**
   * Stream AI code generation
   */
  async streamCodeGeneration(options: AIStreamOptions): Promise<void> {
    const {
      prompt,
      provider = 'anthropic',
      model = 'claude-3-5-sonnet-20241022',
      scrapeUrl,
      onChunk,
      onComplete,
      onError,
    } = options;

    try {
      const response = await fetch(`${this.apiBaseUrl}/api/generate-code-stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt,
          provider,
          model,
          scrapeUrl,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Response body is not readable');
      }

      const decoder = new TextDecoder();
      let fullResponse = '';

      while (true) {
        const { done, value } = await reader.read();
        
        if (done) {
          break;
        }

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              
              if (data.type === 'chunk' && data.content) {
                fullResponse += data.content;
                onChunk?.(data.content);
              } else if (data.type === 'done') {
                onComplete?.(fullResponse);
                return;
              }
            } catch (e) {
              // Ignore JSON parse errors for incomplete chunks
            }
          }
        }
      }

      onComplete?.(fullResponse);

    } catch (error) {
      console.error('[AIStreamService] Error:', error);
      onError?.(error instanceof Error ? error : new Error('Unknown error'));
    }
  }

  /**
   * Scrape URL for code generation context
   */
  async scrapeUrl(url: string): Promise<{
    title: string;
    content: string;
    metadata: Record<string, any>;
  }> {
    const response = await fetch(`${this.apiBaseUrl}/api/scrape-url`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ url }),
    });

    if (!response.ok) {
      throw new Error(`Failed to scrape URL: ${response.status}`);
    }

    const result = await response.json();
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to scrape URL');
    }

    return result.data;
  }

  /**
   * Create E2B sandbox
   */
  async createSandbox(): Promise<{
    sandboxId: string;
    previewUrl: string;
  }> {
    const response = await fetch(`${this.apiBaseUrl}/api/create-sandbox`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
    });

    if (!response.ok) {
      throw new Error(`Failed to create sandbox: ${response.status}`);
    }

    const result = await response.json();
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to create sandbox');
    }

    return {
      sandboxId: result.sandboxId,
      previewUrl: result.previewUrl,
    };
  }
}

/**
 * Create AI stream service instance
 */
export function createAIStreamService(apiBaseUrl?: string): AIStreamService {
  return new AIStreamService(apiBaseUrl);
}

import { useState, useCallback } from 'react';
import { createAIStreamService } from '@/services/AIStreamService';
import { useSettingsStore } from '@/store/settingsStore';

export interface UseAIStreamOptions {
  onChunk?: (chunk: string) => void;
  onComplete?: (fullResponse: string) => void;
  onError?: (error: Error) => void;
}

export function useAIStream(options: UseAIStreamOptions = {}) {
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [response, setResponse] = useState<string>('');
  const apiBaseUrl = useSettingsStore((s) => s.apiBaseUrl);

  const streamCode = useCallback(async (
    prompt: string,
    scrapeUrl?: string,
    provider?: 'anthropic' | 'openai' | 'google' | 'groq',
    model?: string
  ) => {
    setIsStreaming(true);
    setError(null);
    setResponse('');

    const service = createAIStreamService(apiBaseUrl);

    try {
      await service.streamCodeGeneration({
        prompt,
        scrapeUrl,
        provider,
        model,
        onChunk: (chunk) => {
          setResponse((prev) => prev + chunk);
          options.onChunk?.(chunk);
        },
        onComplete: (fullResponse) => {
          setIsStreaming(false);
          options.onComplete?.(fullResponse);
        },
        onError: (err) => {
          setError(err);
          setIsStreaming(false);
          options.onError?.(err);
        },
      });
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      setIsStreaming(false);
      options.onError?.(error);
    }
  }, [apiBaseUrl, options]);

  const scrapeUrl = useCallback(async (url: string) => {
    const service = createAIStreamService(apiBaseUrl);
    return service.scrapeUrl(url);
  }, [apiBaseUrl]);

  const createSandbox = useCallback(async () => {
    const service = createAIStreamService(apiBaseUrl);
    return service.createSandbox();
  }, [apiBaseUrl]);

  const reset = useCallback(() => {
    setIsStreaming(false);
    setError(null);
    setResponse('');
  }, []);

  return {
    isStreaming,
    error,
    response,
    streamCode,
    scrapeUrl,
    createSandbox,
    reset,
  };
}

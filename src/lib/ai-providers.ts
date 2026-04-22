/**
 * AI Provider Configuration
 * Supports multiple AI providers: Anthropic, OpenAI, Google, Groq
 */

import { anthropic } from '@ai-sdk/anthropic';
import { openai } from '@ai-sdk/openai';
import { google } from '@ai-sdk/google';
import { groq } from '@ai-sdk/groq';

export type AIProvider = 'anthropic' | 'openai' | 'google' | 'groq';

export interface AIConfig {
  provider: AIProvider;
  model: string;
  temperature?: number;
  maxTokens?: number;
}

/**
 * Get AI model instance based on provider and model name
 */
export function getAIModel(provider: AIProvider, modelName: string) {
  switch (provider) {
    case 'anthropic':
      return anthropic(modelName);
    case 'openai':
      return openai(modelName);
    case 'google':
      return google(modelName);
    case 'groq':
      return groq(modelName);
    default:
      throw new Error(`Unsupported AI provider: ${provider}`);
  }
}

/**
 * Default AI configurations for different use cases
 */
export const AI_CONFIGS = {
  codeGeneration: {
    provider: 'anthropic' as AIProvider,
    model: 'claude-3-5-sonnet-20241022',
    temperature: 0.7,
    maxTokens: 4096,
  },
  codeAnalysis: {
    provider: 'openai' as AIProvider,
    model: 'gpt-4-turbo-preview',
    temperature: 0.3,
    maxTokens: 2048,
  },
  urlScraping: {
    provider: 'anthropic' as AIProvider,
    model: 'claude-3-5-sonnet-20241022',
    temperature: 0.5,
    maxTokens: 2048,
  },
} as const;

/**
 * Get available AI providers based on environment variables
 */
export function getAvailableProviders(): AIProvider[] {
  const providers: AIProvider[] = [];
  
  if (process.env.ANTHROPIC_API_KEY) providers.push('anthropic');
  if (process.env.OPENAI_API_KEY) providers.push('openai');
  if (process.env.GEMINI_API_KEY) providers.push('google');
  if (process.env.GROQ_API_KEY) providers.push('groq');
  
  return providers;
}

/**
 * Check if at least one AI provider is configured
 */
export function hasAIProvider(): boolean {
  return getAvailableProviders().length > 0;
}

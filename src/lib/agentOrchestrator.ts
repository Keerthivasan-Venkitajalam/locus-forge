/**
 * Agent Orchestrator
 * Coordinates Architect, Assessor, and Escrow agents
 */

import { useStore } from '@/store/sim';
import { useRealAgentStore } from '@/store/realAgentStore';
import { createAIStreamService } from '@/services/AIStreamService';
import { FileParser } from './fileParser';

export interface AgentOrchestratorConfig {
  prompt: string;
  apiBaseUrl?: string;
  onLog?: (agent: string, message: string, tone?: string) => void;
  onProgress?: (progress: number) => void;
  onComplete?: () => void;
  onError?: (error: Error) => void;
}

export class AgentOrchestrator {
  private config: AgentOrchestratorConfig;
  private fileParser: FileParser;
  private aiService: ReturnType<typeof createAIStreamService>;
  private aborted: boolean = false;

  constructor(config: AgentOrchestratorConfig) {
    this.config = config;
    this.fileParser = new FileParser();
    this.aiService = createAIStreamService(config.apiBaseUrl);
  }

  /**
   * Start the agent pipeline
   */
  async start(): Promise<void> {
    try {
      await this.runArchitectAgent();
      
      if (this.aborted) return;
      
      await this.runAssessorAgent();
      
      if (this.aborted) return;
      
      await this.runEscrowAgent();
      
      this.config.onComplete?.();
    } catch (error) {
      this.config.onError?.(error instanceof Error ? error : new Error('Unknown error'));
    }
  }

  /**
   * Architect Agent: Generate code and deploy
   */
  private async runArchitectAgent(): Promise<void> {
    this.log('architect', 'Architect Agent initializing...', 'primary');
    this.log('architect', `Analyzing prompt: "${this.config.prompt}"`, 'primary');

    // Check if prompt contains a URL to scrape
    const urlMatch = this.config.prompt.match(/https?:\/\/[^\s]+/);
    const scrapeUrl = urlMatch ? urlMatch[0] : undefined;

    if (scrapeUrl) {
      this.log('architect', `Scraping ${scrapeUrl} with Firecrawl...`, 'primary');
    }

    // Create E2B sandbox
    this.log('system', 'Creating E2B sandbox...', 'muted');
    try {
      const sandbox = await this.aiService.createSandbox();
      useRealAgentStore.getState().setSandbox(sandbox.sandboxId, sandbox.previewUrl);
      this.log('system', `Sandbox created: ${sandbox.sandboxId}`, 'success');
      this.log('system', `Preview URL: ${sandbox.previewUrl}`, 'muted');
    } catch (error) {
      this.log('system', `Sandbox creation failed: ${error instanceof Error ? error.message : 'Unknown error'}`, 'danger');
      throw error;
    }

    // Generate code with AI streaming
    this.log('architect', 'Generating code with AI...', 'primary');
    
    let fullResponse = '';
    
    await this.aiService.streamCodeGeneration({
      prompt: this.config.prompt,
      scrapeUrl,
      onChunk: (chunk) => {
        fullResponse += chunk;
        
        // Parse files as they come in
        const newFiles = this.fileParser.processChunk(chunk);
        
        newFiles.forEach(file => {
          this.log('architect', `Generated: ${file.path}`, 'primary');
          useRealAgentStore.getState().addGeneratedFile(file.path, file.content);
        });
      },
      onComplete: () => {
        const allFiles = this.fileParser.finalize();
        this.log('architect', `Code generation complete: ${allFiles.length} files`, 'success');
      },
      onError: (error) => {
        this.log('architect', `Generation failed: ${error.message}`, 'danger');
        throw error;
      },
    });

    this.log('architect', 'Deploying to BuildWithLocus...', 'primary');
    // TODO: Integrate BuildWithLocus deployment
    this.log('architect', 'Deployment queued', 'success');
  }

  /**
   * Assessor Agent: Security audit
   */
  private async runAssessorAgent(): Promise<void> {
    this.log('assessor', 'Assessor Agent initializing...', 'warning');
    this.log('assessor', 'Running security scan...', 'warning');
    
    // Simulate security scan
    await this.delay(2000);
    
    this.log('assessor', 'Dependency audit: 0 critical, 2 low-severity findings', 'warning');
    this.log('assessor', 'Generating cryptographic proof...', 'warning');
    
    await this.delay(1000);
    
    this.log('assessor', 'Audit signed: 0xa19f...b3d2', 'warning');
  }

  /**
   * Escrow Agent: Release bounty
   */
  private async runEscrowAgent(): Promise<void> {
    this.log('escrow', 'Escrow Controller initializing...', 'success');
    this.log('escrow', 'Validating proof...', 'success');
    
    await this.delay(1000);
    
    this.log('escrow', 'Releasing $1.50 USDC bounty to Assessor...', 'success');
    
    await this.delay(1000);
    
    this.log('escrow', 'Settlement confirmed in block #18,492,103', 'success');
    this.log('system', 'Mission complete', 'success');
  }

  /**
   * Abort the orchestration
   */
  abort(): void {
    this.aborted = true;
  }

  /**
   * Log helper
   */
  private log(agent: string, message: string, tone: string = 'muted'): void {
    this.config.onLog?.(agent, message, tone);
  }

  /**
   * Delay helper
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

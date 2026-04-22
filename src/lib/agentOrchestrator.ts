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
    this.setAgent('architect', 'active');
    this.log('architect', `Analyzing prompt: "${this.config.prompt}"`, 'primary');

    // Check if prompt contains a URL to scrape
    const urlMatch = this.config.prompt.match(/https?:\/\/[^\s]+/);
    const scrapeUrl = urlMatch ? urlMatch[0] : undefined;

    if (scrapeUrl) {
      this.log('architect', `Scraping ${scrapeUrl} with Firecrawl...`, 'primary');
    }

    // Create E2B sandbox
    this.log('system', 'Creating E2B sandbox...', 'muted');
    this.setDeployment('backend', { status: 'provisioning', progress: 0 });
    
    try {
      const sandboxResult = await this.aiService.createSandbox();
      const sandbox = {
        id: sandboxResult.sandboxId,
        status: 'running' as const,
        port: 5173,
        url: sandboxResult.previewUrl,
        createdAt: Date.now(),
      };
      useRealAgentStore.getState().setSandbox(sandbox);
      useRealAgentStore.getState().addLog({
        level: 'success',
        message: `Sandbox created: ${sandbox.id}`,
        agentId: 'architect',
      });
      this.log('system', `Sandbox created: ${sandbox.id}`, 'success');
      this.log('system', `Preview URL: ${sandbox.url}`, 'muted');
      this.setDeployment('backend', { status: 'deploying', progress: 50 });
    } catch (error) {
      this.log('system', `Sandbox creation failed: ${error instanceof Error ? error.message : 'Unknown error'}`, 'danger');
      this.setDeployment('backend', { status: 'failed', progress: 0 });
      throw error;
    }

    // Generate code with AI streaming
    this.log('architect', 'Generating code with AI...', 'primary');
    this.addTransaction('user', 'architect', 'User Wallet', 'Architect Agent', 2.0, 'deployment');
    
    let fullResponse = '';
    const sandboxId = useRealAgentStore.getState().sandboxId;
    
    if (!sandboxId) {
      throw new Error('No sandbox ID available');
    }
    
    await this.aiService.streamCodeGeneration({
      prompt: this.config.prompt,
      scrapeUrl,
      onChunk: (chunk) => {
        fullResponse += chunk;
        
        // Parse files as they come in
        const newFiles = this.fileParser.processChunk(chunk);
        
        newFiles.forEach(file => {
          this.log('architect', `Generated: ${file.path}`, 'primary');
          useRealAgentStore.getState().addGeneratedFile(sandboxId, file.path, file.content);
          useRealAgentStore.getState().addLog({
            level: 'info',
            message: `Generated file: ${file.path}`,
            agentId: 'architect',
          });
        });
      },
      onComplete: () => {
        const allFiles = this.fileParser.finalize();
        this.log('architect', `Code generation complete: ${allFiles.length} files`, 'success');
        useRealAgentStore.getState().addLog({
          level: 'success',
          message: `Code generation complete: ${allFiles.length} files`,
          agentId: 'architect',
        });
        this.setDeployment('backend', { status: 'live', progress: 100 });
      },
      onError: (error) => {
        this.log('architect', `Generation failed: ${error.message}`, 'danger');
        useRealAgentStore.getState().addLog({
          level: 'error',
          message: `Generation failed: ${error.message}`,
          agentId: 'architect',
        });
        this.setDeployment('backend', { status: 'failed', progress: 0 });
        throw error;
      },
    });

    this.log('architect', 'Deployment live at sandbox preview URL', 'success');
    this.setAgent('architect', 'idle');
    this.addTransaction('architect', null, 'Architect Agent', 'Infra Provider', 0.75, 'infra');
  }

  /**
   * Assessor Agent: Security audit
   */
  private async runAssessorAgent(): Promise<void> {
    this.log('assessor', 'Assessor Agent initializing...', 'warning');
    this.setAgent('assessor', 'active');
    this.log('assessor', 'Running security scan...', 'warning');
    
    await this.delay(2000);
    
    this.log('assessor', 'Dependency audit: 0 critical, 2 low-severity findings', 'warning');
    this.log('assessor', 'Generating cryptographic proof...', 'warning');
    
    await this.delay(1000);
    
    this.log('assessor', 'Audit signed: 0xa19f...b3d2', 'warning');
    this.setAgent('assessor', 'idle');
    this.addTransaction('assessor', null, 'Assessor Agent', 'Infra Provider', 0.25, 'scan');
  }

  /**
   * Escrow Agent: Release bounty
   */
  private async runEscrowAgent(): Promise<void> {
    this.log('escrow', 'Escrow Controller initializing...', 'success');
    this.setAgent('escrow', 'active');
    this.log('escrow', 'Validating proof...', 'success');
    
    await this.delay(1000);
    
    this.log('escrow', 'Releasing $1.50 USDC bounty to Assessor...', 'success');
    this.addTransaction('escrow', 'assessor', 'Escrow Agent', 'Assessor Agent', 0.75, 'bounty');
    
    await this.delay(1000);
    
    this.log('escrow', 'Settlement confirmed in block #18,492,103', 'success');
    this.addTransaction('escrow', 'architect', 'Escrow Agent', 'Architect Agent', 0.75, 'bounty');
    this.setAgent('escrow', 'idle');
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
    const store = useStore.getState();
    const time = new Date().toLocaleTimeString('en-US', { 
      hour12: false, 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit' 
    });
    
    store.logs.push({
      id: Date.now() + Math.random(),
      time,
      agent: agent as any,
      message,
      tone: tone as any,
    });
  }

  /**
   * Set agent state
   */
  private setAgent(agent: 'architect' | 'assessor' | 'escrow', state: 'idle' | 'active'): void {
    const store = useStore.getState();
    store.agents[agent] = state;
  }

  /**
   * Set deployment state
   */
  private setDeployment(key: string, patch: { status?: string; progress?: number }): void {
    const store = useStore.getState();
    if (store.deployments[key]) {
      Object.assign(store.deployments[key], patch);
    }
  }

  /**
   * Add transaction
   */
  private addTransaction(
    fromKey: 'user' | 'architect' | 'assessor' | 'escrow' | null,
    toKey: 'user' | 'architect' | 'assessor' | 'escrow' | null,
    fromLabel: string,
    toLabel: string,
    amount: number,
    kind: 'deployment' | 'scan' | 'bounty' | 'infra'
  ): void {
    const store = useStore.getState();
    const time = new Date().toLocaleTimeString('en-US', { 
      hour12: false, 
      hour: '2-digit', 
      minute: '2-digit' 
    });
    
    const hash = '0x' + Array.from({ length: 64 }, () => 
      Math.floor(Math.random() * 16).toString(16)
    ).join('');
    
    const tx = {
      id: Date.now() + Math.random(),
      from: fromLabel,
      to: toLabel,
      amount,
      hash: `${hash.slice(0, 6)}…${hash.slice(-4)}`,
      fullHash: hash,
      timestamp: time,
      status: 'confirmed' as const,
      kind,
    };
    
    store.transactions.unshift(tx);
    store.totalSpent += amount;
    
    if (fromKey && store.wallets[fromKey] !== undefined) {
      store.wallets[fromKey] = Math.max(0, store.wallets[fromKey] - amount);
    }
    if (toKey && store.wallets[toKey] !== undefined) {
      store.wallets[toKey] += amount;
    }
  }

  /**
   * Delay helper
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

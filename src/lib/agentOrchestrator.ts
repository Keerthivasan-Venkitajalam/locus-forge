/**
 * Agent Orchestrator
 * Coordinates Architect, Assessor, and Escrow agents
 */

import { useStore } from '@/store/sim';
import { useRealAgentStore } from '@/store/realAgentStore';
import { createAIStreamService } from '@/services/AIStreamService';
import { FileParser } from './fileParser';
import { selectStructuralContext, formatContextForPrompt } from './context-selector';
import { runSecurityAudit, fuzzAPI } from './assessorAgent';
import { releaseBounty, validateAuditProof, calculateBounty, getAgentWallet } from './escrowAgent';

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

    let structuralContext = '';
    if (scrapeUrl) {
      this.log('architect', `Scraping ${scrapeUrl} with Firecrawl...`, 'primary');
      
      try {
        // Scrape with Firecrawl
        const scrapeResponse = await fetch(`${this.config.apiBaseUrl || ''}/api/scrape-url`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: scrapeUrl }),
        });
        
        if (scrapeResponse.ok) {
          const { markdown } = await scrapeResponse.json();
          
          // Use context selector to extract structural elements
          const context = selectStructuralContext(markdown);
          structuralContext = formatContextForPrompt(context);
          
          this.log('architect', `Extracted structure: ${context.headings.length} headings, ${context.navItems.length} nav items, ${context.colors.length} colors`, 'primary');
        }
      } catch (error) {
        this.log('architect', `Scraping failed: ${error instanceof Error ? error.message : 'Unknown error'}`, 'warning');
      }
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
    
    const sandboxId = useRealAgentStore.getState().sandboxId;
    
    if (!sandboxId) {
      throw new Error('No sandbox ID available');
    }
    
    // Enhance prompt with structural context
    const enhancedPrompt = structuralContext 
      ? `${this.config.prompt}\n\n${structuralContext}`
      : this.config.prompt;
    
    await this.aiService.streamCodeGeneration({
      prompt: enhancedPrompt,
      scrapeUrl,
      onChunk: (chunk) => {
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
    
    const sandboxId = useRealAgentStore.getState().sandboxId;
    if (!sandboxId) {
      throw new Error('No sandbox ID for assessment');
    }

    // Get generated files
    const generatedFiles = useRealAgentStore.getState().generatedFiles[sandboxId] || [];
    const filesMap: Record<string, string> = {};
    generatedFiles.forEach(f => {
      filesMap[f.path] = f.content;
    });

    // Run security audit
    this.log('assessor', 'Running security scan...', 'warning');
    const auditReport = await runSecurityAudit(filesMap);
    
    this.log('assessor', `Found ${auditReport.findings.length} security findings`, 'warning');
    
    // Log findings by severity
    const criticalCount = auditReport.findings.filter(f => f.severity === 'critical').length;
    const highCount = auditReport.findings.filter(f => f.severity === 'high').length;
    const mediumCount = auditReport.findings.filter(f => f.severity === 'medium').length;
    const lowCount = auditReport.findings.filter(f => f.severity === 'low').length;
    
    this.log('assessor', `Dependency audit: ${criticalCount} critical, ${highCount} high, ${mediumCount} medium, ${lowCount} low-severity findings`, 'warning');
    
    // API fuzzing (if sandbox URL is available)
    const sandbox = useRealAgentStore.getState().sandboxes.find(s => s.id === sandboxId);
    if (sandbox?.url) {
      this.log('assessor', 'Running API fuzzing tests...', 'warning');
      const apiFindings = await fuzzAPI(sandbox.url);
      auditReport.findings.push(...apiFindings);
      
      if (apiFindings.length > 0) {
        this.log('assessor', `API fuzzing found ${apiFindings.length} potential vulnerabilities`, 'warning');
      }
    }
    
    this.log('assessor', 'Generating cryptographic proof...', 'warning');
    this.log('assessor', `Audit signed: ${auditReport.signature}`, 'warning');
    this.log('assessor', `Security score: ${auditReport.score}/100`, 'warning');
    
    // Store audit report
    useRealAgentStore.getState().addLog({
      level: 'warning',
      message: `Security audit complete: ${auditReport.findings.length} findings, score ${auditReport.score}/100`,
      agentId: 'assessor',
    });
    
    this.setAgent('assessor', 'idle');
    this.addTransaction('assessor', null, 'Assessor Agent', 'Infra Provider', 0.25, 'scan');
    
    // Store audit report for escrow agent
    (this as any).auditReport = auditReport;
  }

  /**
   * Escrow Agent: Release bounty
   */
  private async runEscrowAgent(): Promise<void> {
    this.log('escrow', 'Escrow Controller initializing...', 'success');
    this.setAgent('escrow', 'active');
    
    // Get audit report from assessor
    const auditReport = (this as any).auditReport;
    if (!auditReport) {
      this.log('escrow', 'No audit report available', 'danger');
      return;
    }
    
    this.log('escrow', 'Validating proof...', 'success');
    
    // Validate audit proof
    const isValid = validateAuditProof(
      auditReport.signature,
      auditReport.findings,
      auditReport.score
    );
    
    if (!isValid) {
      this.log('escrow', 'Invalid audit proof - bounty not released', 'danger');
      this.setAgent('escrow', 'idle');
      return;
    }
    
    // Calculate bounty amount
    const bountyAmount = calculateBounty(auditReport.findings, auditReport.score);
    this.log('escrow', `Releasing $${bountyAmount} USDC bounty to Assessor...`, 'success');
    
    try {
      // Get agent wallet addresses
      const assessorAddress = getAgentWallet('assessor');
      const escrowAddress = getAgentWallet('escrow');
      
      // Release bounty on-chain
      const result = await releaseBounty({
        from: escrowAddress,
        to: assessorAddress,
        amount: bountyAmount,
        reason: `Security audit bounty - ${auditReport.findings.length} findings, score ${auditReport.score}/100`,
      });
      
      this.log('escrow', `Transaction confirmed: ${result.txHash}`, 'success');
      this.log('escrow', `Block: ${result.blockNumber}`, 'success');
      this.log('escrow', `BaseScan: ${result.explorerUrl}`, 'success');
      
      // Add real transaction
      this.addTransaction('escrow', 'assessor', 'Escrow Agent', 'Assessor Agent', parseFloat(bountyAmount), 'bounty', result.txHash);
      
      useRealAgentStore.getState().addLog({
        level: 'success',
        message: `Bounty released: ${result.txHash}`,
        agentId: 'escrow',
      });
    } catch (error) {
      this.log('escrow', `Bounty release failed: ${error instanceof Error ? error.message : 'Unknown error'}`, 'danger');
      this.log('escrow', 'Falling back to simulated transaction', 'warning');
      
      // Fallback to simulated transaction if on-chain fails
      this.addTransaction('escrow', 'assessor', 'Escrow Agent', 'Assessor Agent', parseFloat(bountyAmount), 'bounty');
    }
    
    // Release bounty to architect
    this.log('escrow', 'Releasing deployment bounty to Architect...', 'success');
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
    kind: 'deployment' | 'scan' | 'bounty' | 'infra',
    realTxHash?: string
  ): void {
    const store = useStore.getState();
    const time = new Date().toLocaleTimeString('en-US', { 
      hour12: false, 
      hour: '2-digit', 
      minute: '2-digit' 
    });
    
    // Use real transaction hash if provided, otherwise generate random
    const hash = realTxHash || ('0x' + Array.from({ length: 64 }, () => 
      Math.floor(Math.random() * 16).toString(16)
    ).join(''));
    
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

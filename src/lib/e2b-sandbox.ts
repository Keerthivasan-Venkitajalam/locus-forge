/**
 * E2B Sandbox Manager
 * Handles creation, management, and execution of E2B sandboxes
 */

import { Sandbox } from 'e2b';

export interface SandboxConfig {
  template?: string;
  timeout?: number;
  metadata?: Record<string, string>;
}

export interface SandboxFile {
  path: string;
  content: string;
}

export interface SandboxExecutionResult {
  stdout: string;
  stderr: string;
  exitCode: number;
}

/**
 * E2B Sandbox Manager Class
 */
export class E2BSandboxManager {
  private sandbox: Sandbox | null = null;
  private sandboxId: string | null = null;

  /**
   * Create a new E2B sandbox
   */
  async createSandbox(config: SandboxConfig = {}): Promise<string> {
    try {
      const apiKey = process.env.E2B_API_KEY;
      if (!apiKey) {
        throw new Error('E2B_API_KEY is not configured');
      }

      this.sandbox = await Sandbox.create(
        config.template || 'base',
        {
          apiKey,
          timeoutMs: config.timeout || 300000, // 5 minutes default
          metadata: config.metadata,
        }
      );

      this.sandboxId = this.sandbox.sandboxId;
      return this.sandboxId;
    } catch (error) {
      console.error('Failed to create E2B sandbox:', error);
      throw new Error(`Failed to create sandbox: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Write files to the sandbox
   */
  async writeFiles(files: SandboxFile[]): Promise<void> {
    if (!this.sandbox) {
      throw new Error('Sandbox not initialized');
    }

    try {
      for (const file of files) {
        await this.sandbox.files.write(file.path, file.content);
      }
    } catch (error) {
      console.error('Failed to write files to sandbox:', error);
      throw new Error(`Failed to write files: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Execute a command in the sandbox
   */
  async executeCommand(command: string): Promise<SandboxExecutionResult> {
    if (!this.sandbox) {
      throw new Error('Sandbox not initialized');
    }

    try {
      const result = await this.sandbox.commands.run(command);
      return {
        stdout: result.stdout,
        stderr: result.stderr,
        exitCode: result.exitCode,
      };
    } catch (error) {
      console.error('Failed to execute command in sandbox:', error);
      throw new Error(`Failed to execute command: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Install npm packages in the sandbox
   */
  async installPackages(packages: string[]): Promise<SandboxExecutionResult> {
    if (packages.length === 0) {
      return { stdout: '', stderr: '', exitCode: 0 };
    }

    const packageList = packages.join(' ');
    return this.executeCommand(`npm install ${packageList}`);
  }

  /**
   * Start a development server (Vite, Next.js, etc.)
   */
  async startDevServer(command: string = 'npm run dev'): Promise<void> {
    if (!this.sandbox) {
      throw new Error('Sandbox not initialized');
    }

    try {
      // Start the dev server in the background
      await this.sandbox.commands.run(command, { background: true });
    } catch (error) {
      console.error('Failed to start dev server:', error);
      throw new Error(`Failed to start dev server: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get the sandbox preview URL
   */
  getPreviewUrl(port: number = 5173): string {
    if (!this.sandboxId) {
      throw new Error('Sandbox not initialized');
    }

    return `https://${this.sandboxId}-${port}.e2b.dev`;
  }

  /**
   * Read a file from the sandbox
   */
  async readFile(path: string): Promise<string> {
    if (!this.sandbox) {
      throw new Error('Sandbox not initialized');
    }

    try {
      return await this.sandbox.files.read(path);
    } catch (error) {
      console.error('Failed to read file from sandbox:', error);
      throw new Error(`Failed to read file: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * List files in the sandbox
   */
  async listFiles(path: string = '/'): Promise<string[]> {
    if (!this.sandbox) {
      throw new Error('Sandbox not initialized');
    }

    try {
      const files = await this.sandbox.files.list(path);
      return files.map(f => f.path);
    } catch (error) {
      console.error('Failed to list files in sandbox:', error);
      throw new Error(`Failed to list files: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Kill the sandbox
   */
  async killSandbox(): Promise<void> {
    if (!this.sandbox) {
      return;
    }

    try {
      await this.sandbox.kill();
      this.sandbox = null;
      this.sandboxId = null;
    } catch (error) {
      console.error('Failed to kill sandbox:', error);
      throw new Error(`Failed to kill sandbox: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get sandbox ID
   */
  getSandboxId(): string | null {
    return this.sandboxId;
  }

  /**
   * Check if sandbox is active
   */
  isActive(): boolean {
    return this.sandbox !== null;
  }
}

/**
 * Create a new sandbox instance
 */
export async function createSandbox(config?: SandboxConfig): Promise<E2BSandboxManager> {
  const manager = new E2BSandboxManager();
  await manager.createSandbox(config);
  return manager;
}

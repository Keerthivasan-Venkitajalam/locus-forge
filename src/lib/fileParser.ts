/**
 * File Parser
 * Parses AI-generated code stream into structured file objects
 */

export interface ParsedFile {
  path: string;
  content: string;
  language: string;
}

export interface FileParserState {
  files: ParsedFile[];
  currentFile: ParsedFile | null;
  buffer: string;
}

/**
 * Parse AI code stream into files
 * Handles markdown code blocks with file paths
 */
export class FileParser {
  private state: FileParserState = {
    files: [],
    currentFile: null,
    buffer: '',
  };

  /**
   * Process a chunk of AI response
   */
  processChunk(chunk: string): ParsedFile[] {
    this.state.buffer += chunk;
    const newFiles: ParsedFile[] = [];

    // Look for file markers: ```language:path/to/file.ext
    const fileBlockRegex = /```(\w+):([^\n]+)\n([\s\S]*?)```/g;
    let match;

    while ((match = fileBlockRegex.exec(this.state.buffer)) !== null) {
      const [fullMatch, language, path, content] = match;
      
      const file: ParsedFile = {
        path: path.trim(),
        content: content.trim(),
        language: language.trim(),
      };

      // Check if this file already exists
      const existingIndex = this.state.files.findIndex(f => f.path === file.path);
      if (existingIndex >= 0) {
        this.state.files[existingIndex] = file;
      } else {
        this.state.files.push(file);
      }

      newFiles.push(file);

      // Remove processed block from buffer
      this.state.buffer = this.state.buffer.replace(fullMatch, '');
    }

    return newFiles;
  }

  /**
   * Get all parsed files
   */
  getFiles(): ParsedFile[] {
    return this.state.files;
  }

  /**
   * Reset parser state
   */
  reset(): void {
    this.state = {
      files: [],
      currentFile: null,
      buffer: '',
    };
  }

  /**
   * Finalize parsing and return all files
   */
  finalize(): ParsedFile[] {
    // Process any remaining buffer
    if (this.state.buffer.trim()) {
      this.processChunk('');
    }
    return this.getFiles();
  }
}

/**
 * Extract file path from various formats
 */
export function extractFilePath(line: string): string | null {
  // Format: // path/to/file.ext
  const commentMatch = line.match(/^\/\/\s*(.+\.\w+)/);
  if (commentMatch) return commentMatch[1].trim();

  // Format: # path/to/file.ext
  const hashMatch = line.match(/^#\s*(.+\.\w+)/);
  if (hashMatch) return hashMatch[1].trim();

  // Format: File: path/to/file.ext
  const fileMatch = line.match(/^File:\s*(.+\.\w+)/);
  if (fileMatch) return fileMatch[1].trim();

  return null;
}

/**
 * Detect language from file extension
 */
export function detectLanguage(path: string): string {
  const ext = path.split('.').pop()?.toLowerCase();
  
  const languageMap: Record<string, string> = {
    'js': 'javascript',
    'jsx': 'javascript',
    'ts': 'typescript',
    'tsx': 'typescript',
    'py': 'python',
    'rb': 'ruby',
    'go': 'go',
    'rs': 'rust',
    'java': 'java',
    'c': 'c',
    'cpp': 'cpp',
    'cs': 'csharp',
    'php': 'php',
    'html': 'html',
    'css': 'css',
    'scss': 'scss',
    'json': 'json',
    'yaml': 'yaml',
    'yml': 'yaml',
    'md': 'markdown',
    'sh': 'bash',
  };

  return languageMap[ext || ''] || 'text';
}

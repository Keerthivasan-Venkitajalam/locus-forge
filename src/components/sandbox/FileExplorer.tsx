import { useState } from 'react';
import { FileCode, Folder, FolderOpen, ChevronRight, ChevronDown } from 'lucide-react';

interface FileNode {
  path: string;
  content: string;
}

interface FileExplorerProps {
  files: FileNode[];
  sandboxId: string;
}

interface FileTreeNode {
  name: string;
  path: string;
  type: 'file' | 'folder';
  children?: FileTreeNode[];
  content?: string;
}

function buildFileTree(files: FileNode[]): FileTreeNode[] {
  const root: FileTreeNode[] = [];
  
  files.forEach(file => {
    const parts = file.path.split('/');
    let currentLevel = root;
    
    parts.forEach((part, index) => {
      const isFile = index === parts.length - 1;
      const existingNode = currentLevel.find(node => node.name === part);
      
      if (existingNode) {
        if (!isFile && existingNode.children) {
          currentLevel = existingNode.children;
        }
      } else {
        const newNode: FileTreeNode = {
          name: part,
          path: parts.slice(0, index + 1).join('/'),
          type: isFile ? 'file' : 'folder',
          children: isFile ? undefined : [],
          content: isFile ? file.content : undefined,
        };
        
        currentLevel.push(newNode);
        
        if (!isFile && newNode.children) {
          currentLevel = newNode.children;
        }
      }
    });
  });
  
  return root;
}

function FileTreeItem({ node, depth = 0 }: { node: FileTreeNode; depth?: number }) {
  const [isOpen, setIsOpen] = useState(depth === 0);
  const [showContent, setShowContent] = useState(false);
  
  const handleClick = () => {
    if (node.type === 'folder') {
      setIsOpen(!isOpen);
    } else {
      setShowContent(!showContent);
    }
  };
  
  return (
    <div>
      <div
        className="flex items-center gap-2 py-1.5 px-2 hover:bg-gray-800 rounded cursor-pointer"
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
        onClick={handleClick}
      >
        {node.type === 'folder' ? (
          <>
            {isOpen ? (
              <ChevronDown className="w-4 h-4 text-gray-500" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-500" />
            )}
            {isOpen ? (
              <FolderOpen className="w-4 h-4 text-blue-400" />
            ) : (
              <Folder className="w-4 h-4 text-blue-400" />
            )}
          </>
        ) : (
          <>
            <div className="w-4" />
            <FileCode className="w-4 h-4 text-gray-400" />
          </>
        )}
        <span className="text-sm text-gray-300">{node.name}</span>
      </div>
      
      {node.type === 'folder' && isOpen && node.children && (
        <div>
          {node.children.map((child, idx) => (
            <FileTreeItem key={idx} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
      
      {node.type === 'file' && showContent && node.content && (
        <div
          className="mt-2 mb-4 mx-2 bg-gray-950 rounded border border-gray-700 p-4"
          style={{ marginLeft: `${depth * 16 + 8}px` }}
        >
          <pre className="text-xs text-gray-300 overflow-x-auto">
            <code>{node.content}</code>
          </pre>
        </div>
      )}
    </div>
  );
}

export default function FileExplorer({ files }: FileExplorerProps) {
  const fileTree = buildFileTree(files);
  
  if (files.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <FileCode className="w-12 h-12 mx-auto mb-4 opacity-50" />
        <p>No files generated yet</p>
      </div>
    );
  }
  
  return (
    <div className="space-y-1">
      <div className="mb-4 pb-2 border-b border-gray-800">
        <h3 className="text-sm font-semibold text-gray-400">
          Generated Files ({files.length})
        </h3>
      </div>
      {fileTree.map((node, idx) => (
        <FileTreeItem key={idx} node={node} />
      ))}
    </div>
  );
}

import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Loader2, FileCode, Terminal, Eye } from 'lucide-react';
import { useRealAgentStore } from '@/store/realAgentStore';
import SandboxPreview from '@/components/sandbox/SandboxPreview';
import FileExplorer from '@/components/sandbox/FileExplorer';
import CodeApplicationProgress from '@/components/sandbox/CodeApplicationProgress';
import HMRErrorDetector from '@/components/sandbox/HMRErrorDetector';

export default function SandboxEngine() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const sandboxId = searchParams.get('sandboxId');
  
  const { sandboxes, generatedFiles, logs } = useRealAgentStore();
  const [activeTab, setActiveTab] = useState<'preview' | 'files' | 'logs'>('preview');
  const [applicationState, setApplicationState] = useState<any>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const sandbox = sandboxes.find(s => s.id === sandboxId);

  useEffect(() => {
    if (!sandboxId) {
      navigate('/app/console');
    }
  }, [sandboxId, navigate]);

  const handleErrorDetected = (errors: Array<{ type: string; message: string; package?: string }>) => {
    console.log('HMR Errors detected:', errors);
    // Handle errors - could show notification or auto-fix
  };

  if (!sandbox) {
    return (
      <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading sandbox...</p>
        </div>
      </div>
    );
  }

  const sandboxFiles = sandboxId ? generatedFiles[sandboxId] || [] : [];
  const sandboxLogs = logs.filter(log => 
    (sandboxId && log.message.includes(sandboxId)) || log.agentId === 'architect'
  );

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <div className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-[1800px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/app/console')}
                className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-xl font-bold">Sandbox Engine</h1>
                <p className="text-sm text-gray-400">
                  {sandbox.status === 'running' ? '🟢' : '🔴'} {sandbox.id}
                </p>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex items-center gap-2 bg-gray-800/50 rounded-lg p-1">
              <button
                onClick={() => setActiveTab('preview')}
                className={`px-4 py-2 rounded-md transition-colors flex items-center gap-2 ${
                  activeTab === 'preview'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Eye className="w-4 h-4" />
                Preview
              </button>
              <button
                onClick={() => setActiveTab('files')}
                className={`px-4 py-2 rounded-md transition-colors flex items-center gap-2 ${
                  activeTab === 'files'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <FileCode className="w-4 h-4" />
                Files ({sandboxFiles.length})
              </button>
              <button
                onClick={() => setActiveTab('logs')}
                className={`px-4 py-2 rounded-md transition-colors flex items-center gap-2 ${
                  activeTab === 'logs'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Terminal className="w-4 h-4" />
                Logs ({sandboxLogs.length})
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-[1800px] mx-auto px-6 py-6">
        {/* Code Application Progress */}
        {applicationState && (
          <div className="mb-4">
            <CodeApplicationProgress state={applicationState} />
          </div>
        )}

        {/* Tab Content */}
        {activeTab === 'preview' && (
          <div>
            <SandboxPreview
              sandboxId={sandbox.id}
              port={sandbox.port}
              type="vite"
              isLoading={sandbox.status === 'starting'}
              iframeRef={iframeRef}
            />
            <HMRErrorDetector
              iframeRef={iframeRef}
              onErrorDetected={handleErrorDetected}
            />
          </div>
        )}

        {activeTab === 'files' && (
          <div className="bg-gray-900 rounded-lg border border-gray-800 p-6">
            <FileExplorer files={sandboxFiles} sandboxId={sandbox.id} />
          </div>
        )}

        {activeTab === 'logs' && (
          <div className="bg-gray-900 rounded-lg border border-gray-800 p-6">
            <div className="space-y-2">
              {sandboxLogs.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No logs yet</p>
              ) : (
                sandboxLogs.map((log, idx) => (
                  <div
                    key={idx}
                    className="font-mono text-sm p-3 bg-gray-800 rounded border border-gray-700"
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-gray-500 text-xs">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </span>
                      <span className={`text-xs font-semibold ${
                        log.level === 'error' ? 'text-red-400' :
                        log.level === 'warning' ? 'text-yellow-400' :
                        log.level === 'success' ? 'text-green-400' :
                        'text-blue-400'
                      }`}>
                        [{log.level.toUpperCase()}]
                      </span>
                      <span className="text-gray-300 flex-1">{log.message}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

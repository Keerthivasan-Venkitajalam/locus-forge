import { VercelRequest, VercelResponse } from '@vercel/node';
import { createSandbox } from '../src/lib/e2b-sandbox';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { template = 'base', timeout = 300000, metadata = {} } = req.body;

    console.log('[create-sandbox] Creating E2B sandbox:', { template, timeout });

    // Create sandbox
    const manager = await createSandbox({
      template,
      timeout,
      metadata,
    });

    const sandboxId = manager.getSandboxId();
    const previewUrl = manager.getPreviewUrl();

    console.log('[create-sandbox] Sandbox created:', { sandboxId, previewUrl });

    // Initialize with Vite React app
    console.log('[create-sandbox] Setting up Vite React app...');
    
    // Create package.json
    await manager.writeFiles([
      {
        path: '/home/user/app/package.json',
        content: JSON.stringify({
          name: 'sandbox-app',
          version: '1.0.0',
          type: 'module',
          scripts: {
            dev: 'vite --host',
            build: 'vite build',
          },
          dependencies: {
            react: '^18.2.0',
            'react-dom': '^18.2.0',
          },
          devDependencies: {
            '@vitejs/plugin-react': '^4.0.0',
            vite: '^4.3.9',
            tailwindcss: '^3.3.0',
            postcss: '^8.4.31',
            autoprefixer: '^10.4.16',
          },
        }, null, 2),
      },
      {
        path: '/home/user/app/vite.config.js',
        content: `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
  }
})`,
      },
      {
        path: '/home/user/app/index.html',
        content: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Sandbox App</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>`,
      },
      {
        path: '/home/user/app/src/main.jsx',
        content: `import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)`,
      },
      {
        path: '/home/user/app/src/App.jsx',
        content: `function App() {
  return (
    <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Sandbox Ready</h1>
        <p className="text-gray-400">Start building your React app!</p>
      </div>
    </div>
  )
}

export default App`,
      },
      {
        path: '/home/user/app/src/index.css',
        content: `@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}`,
      },
    ]);

    // Install dependencies
    console.log('[create-sandbox] Installing dependencies...');
    await manager.executeCommand('cd /home/user/app && npm install');

    // Start dev server
    console.log('[create-sandbox] Starting Vite dev server...');
    await manager.startDevServer('cd /home/user/app && npm run dev');

    // Wait for server to be ready
    await new Promise(resolve => setTimeout(resolve, 5000));

    return res.status(200).json({
      success: true,
      sandboxId,
      previewUrl,
      message: 'Sandbox created and Vite app initialized',
    });

  } catch (error) {
    console.error('[create-sandbox] Error:', error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to create sandbox',
    });
  }
}

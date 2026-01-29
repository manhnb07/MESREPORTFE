import { defineConfig, loadEnv } from 'vite';
import fs from 'fs';
import path from 'path';
import react from '@vitejs/plugin-react';
import jsconfigPaths from 'vite-jsconfig-paths';
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  // this sets a default port to 3000
  const PORT = `${'3000'}`;

  return {
    server: {
      // this ensures that the browser opens upon server start
      open: true,
      port: PORT,
      host: '0.0.0.0', // Allow access from all interfaces
      strictPort: true,
      proxy: {
        // Avoid CORS in dev by proxying API calls through Vite (same-origin in the browser)
        '/api': {
          target: 'http://192.168.60.146:8080',
          changeOrigin: true,
          secure: false
        }
      },
      https: (() => {
        try {
          const keyPath = path.resolve(process.cwd(), '192.168.60.118+2-key.pem');
          const certPath = path.resolve(process.cwd(), '192.168.60.118+2.pem');
          if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
            return {
              key: fs.readFileSync(keyPath),
              cert: fs.readFileSync(certPath)
            };
          }
        } catch (e) {}
        return undefined; // fallback to HTTP if certs are missing
      })()
    },
    define: {
      global: 'window'
    },
    hmr: {
      overlay: false
    },
    resolve: {
      //     alias: [
      //       {
      //         find: /^~(.+)/,
      //         replacement: path.join(process.cwd(), 'node_modules/$1')
      //       },
      //       {
      //         find: /^src(.+)/,
      //         replacement: path.join(process.cwd(), 'src/$1')
      //       }
      //     ]
    },
    preview: {
      // this ensures that the browser opens upon preview start
      open: true,
      port: PORT
    },
    base: '/',
    plugins: [
      react(), 
      jsconfigPaths(),
      tailwindcss(),
    ]
  };
});

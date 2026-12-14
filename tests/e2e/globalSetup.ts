import { mergeConfig, preview } from 'vite';
import viteConfig from '../../vite.config';

export default async function startBuiltPreview(): Promise<() => Promise<void>> {
  const server = await preview(mergeConfig(viteConfig, {
    preview: { host: '127.0.0.1', port: 4174, strictPort: true },
  }));
  return () => new Promise((resolve, reject) => {
    server.httpServer.close((error) => error ? reject(error) : resolve());
  });
}

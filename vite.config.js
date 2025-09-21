import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    lib: {
      entry: 'src/index.js',
      name: 'TFWidgetsCore',
      fileName: (format) => format === 'es' ? 'tf-widgets-core.esm.js' : 'tf-widgets-core.min.js',
      formats: ['umd', 'es']
    }
  },
  server: {
    open: true,
    port: 3001
  }
});
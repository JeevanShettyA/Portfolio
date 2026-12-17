import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        fullstack: resolve(__dirname, 'full-stack/index.html'),
        iotEdgeAi: resolve(__dirname, 'iot-edge-ai/index.html'),
        coreSystems: resolve(__dirname, 'core-systems/index.html'),
        aiMlResearch: resolve(__dirname, 'ai-ml-research/index.html'),
      },
    },
  },
});

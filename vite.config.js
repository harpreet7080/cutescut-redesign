import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  server: {
    port: 3000,
    open: false
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        services: resolve(__dirname, 'services.html'),
        makeup: resolve(__dirname, 'makeup.html'),
        courses: resolve(__dirname, 'courses.html'),
        certificate: resolve(__dirname, 'certificate.html')
      }
    }
  }
});

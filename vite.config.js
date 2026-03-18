/* eslint-disable no-undef */
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from "path";

// https://vitejs.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      // '@': resolve(__dirname, './src'),
      // apis: resolve(__dirname, "./src/apis"),
      assets: resolve(__dirname, "./src/assets"),
      // components: resolve(__dirname, "./src/components"),
      // layouts: resolve(__dirname, "./src/layouts"),
      // pages: resolve(__dirname, "./src/pages"),
      // utils: resolve(__dirname, "./src/utils"),
      // store: resolve(__dirname, "./src/store"),
    },
  },
  plugins: [react()],
  server: {
    // port: 3036

    // jalankan host untuk akses computer client
    // host: '0.0.0.0',
    port: 7528,
    // buka proxy jika membutuhkan region data
    // proxy: {
    //     '/api/region': {
    //         target: 'https://wilayah.id',
    //         changeOrigin: true,
    //         rewrite: (path)=>path.replace(/^\/api\/region/, '/api'),
    //         secure: false
    //     }
    // }
  },
  preview: {
    port: 7528
  }
})

// export default defineConfig({
//   resolve: {
//     alias: {
//       // '@': resolve(__dirname, './src'),
//       apis: resolve(__dirname, "./src/apis"),
//       assets: resolve(__dirname, "./src/assets"),
//       components: resolve(__dirname, "./src/components"),
//       layouts: resolve(__dirname, "./src/layouts"),
//       pages: resolve(__dirname, "./src/pages"),
//       utils: resolve(__dirname, "./src/utils"),
//       store: resolve(__dirname, "./src/store"),
//     },
//   },
//   plugins: [react()],
//   server: {
//     port: 3036
//   },
//   preview: {
//     port: 9525
//   }
// })
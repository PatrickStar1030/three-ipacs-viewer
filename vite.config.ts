import { defineConfig } from 'vite'
import { resolve } from 'path'

export default defineConfig({
  root: '.',
  publicDir: 'data',
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  build: {
    outDir: 'build',
    assetsDir: 'assets',
    sourcemap: false,
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
        pure_funcs: ['console.log', 'console.info']
      }
    },
    emptyOutDir: false,
    copyPublicDir: false,
    lib: {
      entry: 'src/index.ts',
      name: 'D3PolygonMeshViewer',
      fileName: (format: string) => format === 'umd' ? 'd3-polygon-mesh-viewer.umd.js' : 'd3-polygon-mesh-viewer.es.js',
      formats: ['es', 'umd']
    },
    rollupOptions: {
      external: [],
      output: {
        globals: {}
      }
    }
  },
  server: {
    port: 3000,
    open: true,
    host: true
  },
  preview: {
    port: 8080,
    open: true
  },
  optimizeDeps: {
    include: [
      'three', 
      'dat.gui', 
      'three/addons/controls/ArcballControls.js', 
      'three/addons/loaders/STLLoader.js', 
      'three/addons/environments/RoomEnvironment.js'
    ]
  },

})

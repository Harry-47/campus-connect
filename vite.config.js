import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

// In production Vercel runs api/*.js as serverless functions.
// In `npm run dev` this plugin runs the same handlers inside Vite, with Vercel-style req/res helpers.
function localApi() {
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use('/api', async (req, res, next) => {
        const route = req.url.split('?')[0].replace(/^\/+/, '')
        if (!/^[a-z-]+$/.test(route)) return next()
        try {
          let body = ''
          for await (const chunk of req) body += chunk
          req.body = body ? JSON.parse(body) : {}
          res.status = (code) => ((res.statusCode = code), res)
          res.json = (obj) => {
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify(obj))
          }
          const { default: handler } = await server.ssrLoadModule(`/api/${route}.js`)
          await handler(req, res)
        } catch (err) {
          res.statusCode = 500
          res.end(JSON.stringify({ error: err.message }))
        }
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  // Make .env (including server-only GEMINI_* keys) visible to the local API handlers.
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''))
  return {
    plugins: [react(), tailwindcss(), localApi()],
    resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
  }
})

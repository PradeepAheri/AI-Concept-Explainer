import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { answerFollowup, explainTopic, GeminiError } from './server/gemini.js'

export default defineConfig(({ mode }) => {
  const apiKey = loadEnv(mode, process.cwd(), '').GEMINI_API_KEY

  return {
    plugins: [
      react(),
      {
        name: 'local-gemini-api',
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            const route = req.url?.split('?')[0]
            if (route !== '/api/explain' && route !== '/api/followup') return next()
            if (req.method !== 'POST') {
              res.statusCode = 405
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ error: 'Method not allowed' }))
              return
            }

            let body: unknown
            try {
              let rawBody = ''
              for await (const chunk of req) rawBody += chunk
              body = JSON.parse(rawBody)
            } catch {
              res.statusCode = 400
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ error: 'Invalid JSON request body.' }))
              return
            }

            try {
              const result = route === '/api/explain'
                ? await explainTopic(body, apiKey)
                : await answerFollowup(body, apiKey)

              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify(result))
            } catch (error) {
              res.setHeader('Content-Type', 'application/json')
              if (error instanceof GeminiError) {
                res.statusCode = error.status
                res.end(JSON.stringify({ error: error.message, code: error.code }))
                return
              }
              console.error('Local Gemini API failed unexpectedly.')
              res.statusCode = 502
              res.end(JSON.stringify({ error: 'Gemini could not complete the request. Please retry.' }))
            }
          })
        },
      },
    ],
  }
})

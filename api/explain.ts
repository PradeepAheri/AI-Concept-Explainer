import type { VercelRequest, VercelResponse } from '@vercel/node'
import { explainTopic, GeminiError } from '../server/gemini.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.status(204).end()
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  try {
    return res.status(200).json(await explainTopic(req.body))
  } catch (error) {
    if (error instanceof GeminiError) {
      return res.status(error.status).json({ error: error.message, code: error.code })
    }
    console.error('Gemini explanation failed unexpectedly.')
    return res.status(502).json({ error: 'Gemini could not complete the explanation. Please retry.' })
  }
}

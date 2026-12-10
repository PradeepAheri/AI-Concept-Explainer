type JsonRecord = Record<string, unknown>

export class GeminiError extends Error {
  readonly status: number
  readonly code: string

  constructor(
    message: string,
    status: number,
    code: string,
  ) {
    super(message)
    this.name = 'GeminiError'
    this.status = status
    this.code = code
  }
}

const isRecord = (value: unknown): value is JsonRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

async function generateText(
  prompt: string,
  generationConfig: JsonRecord,
  apiKey = process.env.GEMINI_API_KEY,
) {
  if (!apiKey) {
    throw new GeminiError(
      'Gemini is not configured. Set GEMINI_API_KEY in the server environment.',
      503,
      'GEMINI_NOT_CONFIGURED',
    )
  }

  let response: Response
  try {
    response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig,
        }),
      },
    )
  } catch {
    throw new GeminiError(
      'Could not reach Gemini. Check the server network connection and try again.',
      502,
      'GEMINI_NETWORK_ERROR',
    )
  }

  const data: unknown = await response.json().catch(() => null)
  const errorInfo = isRecord(data) && isRecord(data.error) ? data.error : null
  const providerMessage =
    errorInfo && typeof errorInfo.message === 'string' ? errorInfo.message : ''

  if (!response.ok) {
    if (response.status === 403) {
      throw new GeminiError(
        'Google denied this Gemini key. Create an authorization key bound to a service account with Gemini API access, then update GEMINI_API_KEY in Vercel.',
        503,
        'GEMINI_AUTHORIZATION_REQUIRED',
      )
    }
    if (response.status === 401 || response.status === 400) {
      throw new GeminiError(
        'Google rejected the Gemini key or request. Check the key and confirm Gemini API is enabled for its project.',
        502,
        'GEMINI_KEY_OR_REQUEST_INVALID',
      )
    }
    if (response.status === 429) {
      throw new GeminiError(
        'Gemini rate limit or quota reached. Check the project quota and try again.',
        429,
        'GEMINI_QUOTA_EXCEEDED',
      )
    }
    throw new GeminiError(
      providerMessage || `Gemini request failed with HTTP ${response.status}.`,
      502,
      'GEMINI_REQUEST_FAILED',
    )
  }

  if (!isRecord(data) || !Array.isArray(data.candidates)) {
    throw new GeminiError('Gemini returned an invalid response.', 502, 'GEMINI_INVALID_RESPONSE')
  }

  const candidate = data.candidates[0]
  const content = isRecord(candidate) && isRecord(candidate.content) ? candidate.content : null
  const parts = content && Array.isArray(content.parts) ? content.parts : []
  const text = parts
    .map((part) => (isRecord(part) && typeof part.text === 'string' ? part.text : ''))
    .join('')
    .trim()

  if (!text) {
    throw new GeminiError(
      'Gemini returned no text for this request. Try rephrasing the topic or question.',
      502,
      'GEMINI_EMPTY_RESPONSE',
    )
  }

  return text
}

const readString = (body: JsonRecord, key: string, fallback = '') =>
  typeof body[key] === 'string' ? body[key].trim() : fallback

export async function explainTopic(body: unknown, apiKey?: string) {
  if (!isRecord(body)) {
    throw new GeminiError('Request body must be a JSON object.', 400, 'INVALID_REQUEST')
  }

  const topic = readString(body, 'topic')
  const level = readString(body, 'level', 'Beginner')
  const language = readString(body, 'language', 'English')

  if (topic.length < 2 || topic.length > 200) {
    throw new GeminiError('Topic must contain 2 to 200 characters.', 400, 'INVALID_TOPIC')
  }
  if (!['Beginner', 'Intermediate', 'Advanced'].includes(level)) {
    throw new GeminiError('Invalid learning level.', 400, 'INVALID_LEVEL')
  }
  if (language.length < 2 || language.length > 60) {
    throw new GeminiError('Language must contain 2 to 60 characters.', 400, 'INVALID_LANGUAGE')
  }

  const prompt = `You are an expert educational tutor for AI Concept Explainer.
Topic: ${topic}
Learning Level: ${level}
Preferred Language: ${language}
Return valid JSON only, with keys topic, level, definition, explanation, key_points, working_steps, real_world_examples, advantages, disadvantages, summary, quiz.
quiz must contain five objects with question, options (4 strings), correct_answer, explanation. Use accurate information and adapt to the learning level. If a topic is ambiguous, briefly state the interpretation you are using.`

  const text = await generateText(
    prompt,
    { responseMimeType: 'application/json', temperature: 0.4 },
    apiKey,
  )

  try {
    return JSON.parse(text) as unknown
  } catch {
    throw new GeminiError('Gemini returned malformed lesson JSON. Please retry.', 502, 'GEMINI_INVALID_JSON')
  }
}

export async function answerFollowup(body: unknown, apiKey?: string) {
  if (!isRecord(body)) {
    throw new GeminiError('Request body must be a JSON object.', 400, 'INVALID_REQUEST')
  }

  const question = readString(body, 'question')
  const topic = readString(body, 'topic', 'General')
  const level = readString(body, 'level', 'Beginner')
  const context = readString(body, 'context')

  if (question.length < 2 || question.length > 2000) {
    throw new GeminiError('Question must contain 2 to 2000 characters.', 400, 'INVALID_QUESTION')
  }

  const prompt = `You are an educational tutor explaining follow-up questions for an app.
Topic: ${topic || 'General'}
Learning Level: ${level}
Lesson context: ${context}
Question: ${question}
Answer in clear, accurate language that matches the learner's level. Keep the response concise and structured.`

  const answer = await generateText(prompt, { temperature: 0.4 }, apiKey)
  return { answer }
}

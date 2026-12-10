import { useEffect, useState, type FormEvent } from 'react'
import {
  AlertCircle, ArrowLeft, Bookmark, BookOpen, BrainCircuit, Check, ChevronRight, Clock3,
  GraduationCap, History as HistoryIcon, Home, Languages, Library, LogOut, Mail, Menu,
  MessageCircle, Moon, Phone, Send, Sparkles, Sun, Trash2, Trophy, Volume2,
} from 'lucide-react'
import type { User } from '@supabase/supabase-js'
import './App.css'
import { supabase } from './lib/supabase'

type Level = 'Beginner' | 'Intermediate' | 'Advanced'
type QuizQuestion = { question: string; options: string[]; correct_answer: string; explanation: string }
type Lesson = {
  topic: string
  level: Level
  definition: string
  explanation: string
  key_points: string[]
  working_steps: string[]
  real_world_examples: string[]
  advantages: string[]
  disadvantages: string[]
  summary: string
  quiz: QuizQuestion[]
}

const popularTopics = [
  { name: 'Photosynthesis', meta: 'Biology', icon: 'P', tone: 'green' },
  { name: 'Calculus', meta: 'Mathematics', icon: 'C', tone: 'blue' },
  { name: 'Quantum Physics', meta: 'Physics', icon: 'Q', tone: 'violet' },
]

type ConceptTemplate = Omit<Lesson, 'topic' | 'level'>
type SearchHistoryEntry = { id: string; query: string; level: Level; created_at: string }

const conceptLibrary: Record<string, ConceptTemplate> = {
  photosynthesis: {
    definition: 'Photosynthesis is the process plants use to convert sunlight, water, and carbon dioxide into glucose for energy and oxygen for the atmosphere.',
    explanation: 'Inside chloroplasts, chlorophyll absorbs light. That energy helps split water and powers reactions that join carbon dioxide into sugar molecules.',
    key_points: ['Chlorophyll absorbs light', 'Water and carbon dioxide are inputs', 'Glucose stores energy', 'Oxygen is released'],
    working_steps: ['Roots absorb water and transport it to leaves.', 'Leaves take in carbon dioxide through tiny pores called stomata.', 'Chlorophyll captures light energy in chloroplasts.', 'Light energy converts water and carbon dioxide into glucose and oxygen.'],
    real_world_examples: ['A leaf acts like a tiny solar-powered food factory.', 'Forests absorb carbon dioxide and release oxygen through photosynthesis.'],
    advantages: ['Produces food for plants', 'Adds oxygen to the atmosphere', 'Removes carbon dioxide'],
    disadvantages: ['Slows when light or water is limited', 'Does not work the same way in every environment'],
    summary: 'Plants use light energy to turn water and carbon dioxide into glucose and release oxygen.',
    quiz: [
      { question: 'Which pigment mainly absorbs light for photosynthesis?', options: ['Melanin', 'Chlorophyll', 'Keratin', 'Hemoglobin'], correct_answer: 'Chlorophyll', explanation: 'Chlorophyll captures light energy in chloroplasts.' },
      { question: 'Which gas do plants take in for photosynthesis?', options: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'], correct_answer: 'Carbon dioxide', explanation: 'Plants use carbon dioxide as a carbon source to build sugar.' },
      { question: 'What is the main sugar produced by photosynthesis?', options: ['Glucose', 'Sucrose', 'Fructose', 'Lactose'], correct_answer: 'Glucose', explanation: 'Glucose stores chemical energy created using light.' },
      { question: 'Where does most photosynthesis occur?', options: ['Roots', 'Flowers', 'Leaves', 'Seeds'], correct_answer: 'Leaves', explanation: 'Leaves contain many chloroplast-rich cells.' },
      { question: 'What gas is released during photosynthesis?', options: ['Oxygen', 'Carbon dioxide', 'Methane', 'Nitrogen'], correct_answer: 'Oxygen', explanation: 'Oxygen is released from water molecules during the process.' },
    ],
  },
  pointer: {
    definition: 'A pointer is a variable that stores the memory address of another variable.',
    explanation: 'Instead of holding a value directly, a pointer holds the location where that value is stored. Dereferencing a pointer means following the address to read or change the value.',
    key_points: ['Pointers store addresses', 'The dereference operator accesses the value', 'Pointers enable dynamic memory', 'An invalid pointer can cause crashes'],
    working_steps: ['A variable is stored in a memory location.', 'A pointer variable stores that location\'s address.', 'The pointer is dereferenced to reach the value.', 'The program reads or modifies the value through the address.'],
    real_world_examples: ['A house address tells you where a person lives, similar to a pointer.', 'In C++, linked-list nodes use pointers to connect to the next node.'],
    advantages: ['Efficiently passes and manipulates data', 'Supports dynamic memory and linked structures'],
    disadvantages: ['Can cause dangling pointers', 'Requires careful memory management'],
    summary: 'A pointer is an address reference to a variable or memory location, and dereferencing reads or changes the value there.',
    quiz: [
      { question: 'What does a pointer store?', options: ['A value', 'A memory address', 'A file name', 'A loop'], correct_answer: 'A memory address', explanation: 'Pointers hold addresses of variables or objects.' },
      { question: 'What does dereferencing a pointer do?', options: ['Deletes memory', 'Accesses the pointed-to value', 'Creates a loop', 'Compiles code'], correct_answer: 'Accesses the pointed-to value', explanation: 'Dereferencing follows the address to the stored value.' },
      { question: 'A pointer with no valid address may be called what?', options: ['Null or dangling', 'Array', 'Struct', 'Constant'], correct_answer: 'Null or dangling', explanation: 'A null or dangling pointer does not safely refer to valid memory.' },
      { question: 'Which use is common for pointers?', options: ['Linked lists', 'CSS styling', 'Audio playback only', 'Text fonts'], correct_answer: 'Linked lists', explanation: 'Linked-list nodes commonly use pointers to connect nodes.' },
      { question: 'Which symbol commonly dereferences a pointer in C/C++?', options: ['*', '#', '@', '%'], correct_answer: '*', explanation: 'The * operator dereferences a pointer in C and C++.' },
    ],
  },
  'machine learning': {
    definition: 'Machine learning is a method where computers learn patterns from data and use those patterns to make predictions or decisions.',
    explanation: 'Instead of being given every rule directly, a model compares predictions with correct examples, calculates error, and adjusts its parameters during training.',
    key_points: ['Training uses examples', 'Features describe the inputs', 'Models learn parameters', 'Testing measures generalization'],
    working_steps: ['Collect and prepare data.', 'Choose and train a model.', 'Measure error on validation data.', 'Test the model and improve or retrain it.'],
    real_world_examples: ['Email spam filters learn to classify messages.', 'Recommendation systems predict products or videos a user may enjoy.'],
    advantages: ['Handles patterns too complex for manual rules', 'Improves as more useful data becomes available'],
    disadvantages: ['Can learn biased patterns', 'Needs sufficient and representative data'],
    summary: 'Machine learning learns patterns from data, adjusts a model, and uses the result to predict outcomes for new inputs.',
    quiz: [
      { question: 'What does a machine learning model learn from?', options: ['Hardware only', 'Data patterns', 'Screen colors', 'Browser history only'], correct_answer: 'Data patterns', explanation: 'Models adjust using patterns in training data.' },
      { question: 'What is overfitting?', options: ['Learning data too specifically', 'Running code slowly', 'Deleting the dataset', 'Using too little memory'], correct_answer: 'Learning data too specifically', explanation: 'Overfit models memorize training patterns instead of generalizing.' },
      { question: 'What is supervised learning?', options: ['Learning from labeled examples', 'Learning without examples', 'Learning from hardware', 'Learning only from text'], correct_answer: 'Learning from labeled examples', explanation: 'Supervised training uses known input-output examples.' },
      { question: 'Why is a test set used?', options: ['To measure unseen performance', 'To train faster', 'To hide data', 'To replace a model'], correct_answer: 'To measure unseen performance', explanation: 'Testing estimates how well a model generalizes.' },
      { question: 'Which is a machine learning task?', options: ['Image classification', 'Changing a file extension', 'Restarting a device', 'Formatting storage'], correct_answer: 'Image classification', explanation: 'Classification predicts a label for an input image.' },
    ],
  },
  calculus: {
    definition: 'Calculus studies continuous change using derivatives and accumulation using integrals.',
    explanation: 'A derivative describes an instantaneous rate of change, while an integral describes accumulation over an interval.',
    key_points: ['Derivatives measure change', 'Integrals measure accumulation', 'Limits define the foundations', 'Both concepts are deeply connected'],
    working_steps: ['Define a function and the quantity being studied.', 'Use a limit to find its rate of change or area.', 'Apply derivative or integral rules.', 'Interpret the result in context.'],
    real_world_examples: ['Derivatives help calculate vehicle acceleration.', 'Integrals help find the area under a speed-time graph.'],
    advantages: ['Models motion and growth', 'Supports engineering and scientific calculation'],
    disadvantages: ['Requires practice with functions and algebra', 'Real-world models can be idealized'],
    summary: 'Calculus uses derivatives for rates of change and integrals for accumulated quantities.',
    quiz: [
      { question: 'What does a derivative measure?', options: ['Accumulated area', 'Instantaneous change', 'Only distance', 'A fixed value'], correct_answer: 'Instantaneous change', explanation: 'A derivative gives a rate of change.' },
      { question: 'What does an integral represent in geometry?', options: ['Slope only', 'Accumulated area', 'A point', 'A matrix'], correct_answer: 'Accumulated area', explanation: 'A definite integral computes signed area or accumulation.' },
      { question: 'What basic concept underlies calculus?', options: ['Limits', 'Hashing', 'Encryption', 'Networking'], correct_answer: 'Limits', explanation: 'Limits define derivatives and integrals precisely.' },
      { question: 'Derivative of x² is?', options: ['x', '2x', 'x²', '2'], correct_answer: '2x', explanation: 'The power rule gives 2x.' },
      { question: 'Calculus can model which situation?', options: ['Changing velocity', 'Static file formatting', 'Fixed clock colors', 'Only arithmetic'], correct_answer: 'Changing velocity', explanation: 'Derivatives model changing velocity and acceleration.' },
    ],
  },
  'quantum physics': {
    definition: 'Quantum physics describes matter and energy at atomic and subatomic scales, where particles can behave as particles and waves.',
    explanation: 'Quantum states use probability rather than a single definite result. Measurements give outcomes according to a probability distribution.',
    key_points: ['Particles have wave-like behavior', 'Energy can be quantized', 'Measurement affects observation', 'Uncertainty limits some measurements'],
    working_steps: ['Represent a system by a quantum state.', 'Use probabilities to describe possible outcomes.', 'Apply quantum equations to evolve the state.', 'Measure to obtain an outcome.'],
    real_world_examples: ['Semiconductors rely on quantum behavior.', 'Quantum concepts help explain lasers and atomic spectra.'],
    advantages: ['Explains atomic-scale phenomena', 'Powers modern electronics and lasers'],
    disadvantages: ['Contrary to everyday intuition', 'Precise interpretation remains subtle'],
    summary: 'Quantum physics describes microscopic systems through probability, quantized states, and wave-particle behavior.',
    quiz: [
      { question: 'Quantum physics mainly studies?', options: ['Atomic-scale systems', 'Only planets', 'Large buildings', 'Ocean tides'], correct_answer: 'Atomic-scale systems', explanation: 'Quantum effects are most important at atomic scales.' },
      { question: 'What describes possible quantum outcomes?', options: ['Probability', 'A certainty for every result', 'Only geometry', 'Only temperature'], correct_answer: 'Probability', explanation: 'Quantum states describe probability distributions.' },
      { question: 'Which device relies on quantum effects?', options: ['Semiconductor', 'Mechanical lever', 'Wooden ruler', 'Plain spring'], correct_answer: 'Semiconductor', explanation: 'Semiconductor behavior depends on quantum physics.' },
      { question: 'Wave-particle duality means?', options: ['Matter has only waves', 'Matter can show particle and wave behavior', 'Particles cannot move', 'Light is always solid'], correct_answer: 'Matter can show particle and wave behavior', explanation: 'Quantum objects show particle and wave properties.' },
      { question: 'A quantum state describes?', options: ['A probability system', 'A fixed visible path only', 'A classical spreadsheet', 'A memory address'], correct_answer: 'A probability system', explanation: 'A quantum state encodes possible measurement outcomes.' },
    ],
  },
}

const normalizeTopic = (topic: string) => topic.trim().toLowerCase().replace(/[?!.]/g, '')
const toIndianPhoneNumber = (value: string) => {
  const digits = value.replace(/\D/g, '')
  const mobileNumber = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits
  return /^[6-9]\d{9}$/.test(mobileNumber) ? `+91${mobileNumber}` : null
}
const getOtpSendError = (method: 'email' | 'phone', message: string) => {
  if (method === 'phone' && /unsupported phone provider/i.test(message)) {
    return 'Phone OTP is not configured for this project. Enable Supabase Phone sign-in and configure an SMS provider such as Twilio with its credentials in Supabase.'
  }
  if (/rate limit|too many requests/i.test(message)) {
    return method === 'email'
      ? 'Supabase built-in email delivery is limited to 2 emails per hour on this project. Configure custom SMTP to raise the quota; your mail provider limits still apply.'
      : 'The SMS sending limit was reached. Wait before retrying or review Supabase and SMS-provider quotas; they cannot be bypassed.'
  }
  return `Could not send a ${method === 'email' ? 'sign-in email' : 'phone code'}: ${message}`
}

const getCuratedLesson = (topic: string, level: Level): Lesson | null => {
  const key = normalizeTopic(topic)
  const template = conceptLibrary[key] ||
    conceptLibrary[Object.keys(conceptLibrary).find((name) => key.includes(name)) ?? '']
  return template ? { topic, level, ...template } : null
}

const isLesson = (value: unknown): value is Lesson => {
  if (typeof value !== 'object' || value === null) return false
  const data = value as Record<string, unknown>
  return typeof data.topic === 'string' &&
    ['Beginner', 'Intermediate', 'Advanced'].includes(String(data.level)) &&
    typeof data.definition === 'string' &&
    typeof data.explanation === 'string' &&
    typeof data.summary === 'string' &&
    ['key_points', 'working_steps', 'real_world_examples', 'advantages', 'disadvantages', 'quiz']
      .every((key) => Array.isArray(data[key]))
}

const errorMessage = (value: unknown, fallback: string) => {
  if (typeof value === 'object' && value !== null && 'error' in value && typeof value.error === 'string') {
    return value.error
  }
  return fallback
}

function App() {
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('ai-concept-explainer-theme') === 'dark')
  const [topic, setTopic] = useState('')
  const [level, setLevel] = useState<Level>('Beginner')
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [loading, setLoading] = useState(false)
  const [aiError, setAiError] = useState('')
  const [saved, setSaved] = useState<Lesson[]>([])
  const [searchHistory, setSearchHistory] = useState<SearchHistoryEntry[]>([])
  const [user, setUser] = useState<User | null>(null)
  const [authLoading, setAuthLoading] = useState(Boolean(supabase))
  const [authMethod, setAuthMethod] = useState<'email' | 'phone'>('email')
  const [authContact, setAuthContact] = useState('')
  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [authBusy, setAuthBusy] = useState(false)
  const [authError, setAuthError] = useState('')
  const [authNotice, setAuthNotice] = useState('')
  const [dataError, setDataError] = useState('')
  const [showSaved, setShowSaved] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [followUp, setFollowUp] = useState('')
  const [chat, setChat] = useState<string[]>([])

  useEffect(() => {
    localStorage.setItem('ai-concept-explainer-theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  useEffect(() => {
    const client = supabase
    if (!client) return

    let active = true
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => {
      if (!active) return
      const sessionUser = session?.user ?? null
      setUser(sessionUser)
      setAuthLoading(false)
      if (!sessionUser) {
        setSaved([])
        setSearchHistory([])
        setLesson(null)
        setShowSaved(false)
        setShowHistory(false)
        setChat([])
        setAnswers({})
      }
    })
    void client.auth.getSession().then(({ data, error }) => {
      if (!active) return
      if (error) setAuthError(`Could not restore your sign-in: ${error.message}`)
      setUser(data.session?.user ?? null)
      setAuthLoading(false)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const userId = user?.id
  useEffect(() => {
    const client = supabase
    if (!client || !userId) return

    let active = true
    void (async () => {
      const [savedResult, historyResult] = await Promise.all([
        client.from('saved_concepts')
          .select('lesson')
          .eq('user_id', userId)
          .order('created_at', { ascending: false }),
        client.from('search_history')
          .select('id, query, level, created_at')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(100),
      ])
      if (!active) return
      const loadErrors: string[] = []
      if (savedResult.error) loadErrors.push(`Could not load saved concepts: ${savedResult.error.message}`)
      else setSaved((savedResult.data ?? []).map((row) => row.lesson as Lesson))
      if (historyResult.error) loadErrors.push(`Could not load search history: ${historyResult.error.message}`)
      else setSearchHistory((historyResult.data ?? []) as SearchHistoryEntry[])
      setDataError(loadErrors.join(' '))
    })()
    return () => {
      active = false
    }
  }, [userId])

  const sendOtp = async () => {
    const client = supabase
    if (!client) return
    const contact = authContact.trim()
    if (authMethod === 'phone' && !toIndianPhoneNumber(contact)) {
      setAuthError('Enter a valid 10-digit Indian mobile number starting with 6 through 9.')
      return
    }
    if (authMethod === 'email' && !contact) {
      setAuthError('Enter your email address.')
      return
    }

    setAuthBusy(true)
    setAuthError('')
    setAuthNotice('')
    try {
      let result
      if (authMethod === 'email') {
        result = await client.auth.signInWithOtp({
            email: contact,
            options: { shouldCreateUser: true, emailRedirectTo: window.location.origin },
          })
      } else {
        const phoneNumber = toIndianPhoneNumber(contact)
        if (!phoneNumber) {
          setAuthError('Enter a valid 10-digit Indian mobile number starting with 6 through 9.')
          return
        }
        result = await client.auth.signInWithOtp({
            phone: phoneNumber,
            options: { shouldCreateUser: true },
          })
      }
      if (result.error) {
        setAuthError(getOtpSendError(authMethod, result.error.message))
        return
      }
      setOtpSent(true)
      setAuthNotice(authMethod === 'email'
        ? 'Check your email for a one-time sign-in link. A numeric email code requires custom SMTP and an OTP template in Supabase.'
        : 'Check your phone for the one-time code.')
    } catch (error) {
      setAuthError(`Could not send a sign-in code: ${error instanceof Error ? error.message : 'Unexpected error.'}`)
    } finally {
      setAuthBusy(false)
    }
  }

  const continueAsGuest = async () => {
    const client = supabase
    if (!client) return
    const contact = authContact.trim()
    if (authMethod === 'email' && !contact) {
      setAuthError('Enter an email address to continue as a guest.')
      return
    }
    if (authMethod === 'phone' && !toIndianPhoneNumber(contact)) {
      setAuthError('Enter a valid 10-digit Indian mobile number starting with 6 through 9.')
      return
    }

    setAuthBusy(true)
    setAuthError('')
    setAuthNotice('')
    try {
      const { data, error } = await client.auth.signInAnonymously()
      if (error) {
        setAuthError(`Could not start guest access: ${error.message}`)
        return
      }
      if (!data.session?.user) {
        setAuthError('Guest access did not return a session. Please try again.')
        return
      }
      setUser(data.session.user)
    } catch (error) {
      setAuthError(`Could not start guest access: ${error instanceof Error ? error.message : 'Unexpected error.'}`)
    } finally {
      setAuthBusy(false)
    }
  }

  const verifyOtp = async () => {
    const client = supabase
    if (!client) return
    const token = otp.trim()
    if (!token) {
      setAuthError('Enter the one-time code from your message.')
      return
    }

    setAuthBusy(true)
    setAuthError('')
    try {
      let result
      if (authMethod === 'email') {
        result = await client.auth.verifyOtp({ email: authContact.trim(), token, type: 'email' })
      } else {
        const phoneNumber = toIndianPhoneNumber(authContact)
        if (!phoneNumber) {
          setAuthError('Enter a valid 10-digit Indian mobile number starting with 6 through 9.')
          return
        }
        result = await client.auth.verifyOtp({ phone: phoneNumber, token, type: 'sms' })
      }
      if (result.error) {
        setAuthError(`Code verification failed: ${result.error.message}`)
        return
      }
      if (!result.data.session?.user) {
        setAuthError('The code was accepted, but no signed-in session was returned. Please request a new code.')
        return
      }
      setUser(result.data.session.user)
      setOtpSent(false)
      setOtp('')
    } catch (error) {
      setAuthError(`Code verification failed: ${error instanceof Error ? error.message : 'Unexpected error.'}`)
    } finally {
      setAuthBusy(false)
    }
  }

  const explain = async (selectedTopic = topic) => {
    const cleanTopic = selectedTopic.trim()
    if (!cleanTopic) return
    const client = supabase
    if (!client || !user) {
      setAuthError('Sign in with email or phone to search and save your learning history.')
      return
    }
    setLoading(true)
    setAiError('')
    setDataError('')
    setLesson(null)
    setShowSaved(false)
    setShowHistory(false)
    setAnswers({})
    setChat([])
    const { data: historyItem, error: historyError } = await client
      .from('search_history')
      .insert({ user_id: user.id, query: cleanTopic, level })
      .select('id, query, level, created_at')
      .single()
    if (historyError) {
      setDataError(`This search could not be saved to your history: ${historyError.message}`)
    } else {
      setSearchHistory((items) => [historyItem as SearchHistoryEntry, ...items].slice(0, 100))
    }
    try {
      const response = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: cleanTopic, level, language: 'English' }),
      })
      const data: unknown = await response.json().catch(() => null)
      if (!response.ok) {
        throw new Error(errorMessage(data, `Gemini request failed (HTTP ${response.status}).`))
      }
      if (!isLesson(data)) throw new Error('Gemini returned an incomplete lesson. Please retry.')
      setLesson(data)
    } catch (error) {
      const curated = getCuratedLesson(cleanTopic, level)
      setLesson(curated)
      const detail = error instanceof Error ? error.message : 'Unexpected error while contacting Gemini.'
      setAiError(curated
        ? `Gemini is unavailable: ${detail} Showing the built-in lesson for this topic instead.`
        : `Gemini is unavailable: ${detail}`)
    } finally {
      setLoading(false)
    }
  }

  const saveLesson = async () => {
    if (!lesson || !user) return
    const client = supabase
    if (!client) return
    setDataError('')
    const { error } = await client.from('saved_concepts').upsert(
      { user_id: user.id, topic: lesson.topic, level: lesson.level, lesson },
      { onConflict: 'user_id,topic' },
    )
    if (error) {
      setDataError(`Could not save this concept: ${error.message}`)
      return
    }
    setSaved((items) => [lesson, ...items.filter((item) => item.topic !== lesson.topic)])
  }

  const clearSearchHistory = async () => {
    const client = supabase
    if (!client || !user || !window.confirm('Clear all of your saved search history?')) return
    setDataError('')
    const { error } = await client.from('search_history').delete().eq('user_id', user.id)
    if (error) {
      setDataError(`Could not clear search history: ${error.message}`)
      return
    }
    setSearchHistory([])
  }

  const signOut = async () => {
    const client = supabase
    if (!client) return
    setDataError('')
    const { error } = await client.auth.signOut()
    if (error) setDataError(`Could not sign out: ${error.message}`)
  }

  const sendFollowUp = async () => {
    if (!followUp.trim() || !lesson) return
    const question = followUp
    setChat((items) => [...items, `You: ${question}`, 'AI: Thinking...'])
    setFollowUp('')

    try {
      const response = await fetch('/api/followup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          topic: lesson.topic,
          level: lesson.level,
          context: `${lesson.definition} ${lesson.explanation} ${lesson.summary}`,
        }),
      })
      const data: unknown = await response.json().catch(() => null)
      if (!response.ok) {
        throw new Error(errorMessage(data, `Gemini request failed (HTTP ${response.status}).`))
      }
      if (typeof data !== 'object' || data === null || !('answer' in data) || typeof data.answer !== 'string') {
        throw new Error('Gemini returned an empty answer. Please retry.')
      }
      setChat((items) => [
        ...items.slice(0, -1),
        `AI: ${data.answer}`,
      ])
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'Unexpected error while contacting Gemini.'
      setChat((items) => [...items.slice(0, -1), `Gemini unavailable: ${detail}`])
    }
  }

  if (authLoading) {
    return <main className="auth-page"><div className="auth-card"><div className="brand-mark"><BrainCircuit /></div><h1>Loading your account...</h1></div></main>
  }

  if (!user) {
    return (
      <main className="auth-page">
        <section className="auth-card">
          <div className="brand-mark"><BrainCircuit /></div>
          <p className="eyebrow">AI CONCEPT EXPLAINER</p>
          <h1>Continue to your learning</h1>
          <p className="auth-description">Enter an email or Indian mobile number to open a guest session without OTP. The contact is not verified, linked to the session, or stored; guest history is only recoverable in this browser.</p>
          {!supabase && <p className="error-banner" role="alert"><AlertCircle />Supabase is not configured. Add the Supabase URL and anon key to the app environment.</p>}
          <div className="auth-methods" aria-label="Sign-in method">
            <button type="button" className={authMethod === 'email' ? 'selected' : ''} onClick={() => {
              setAuthMethod('email')
              setOtpSent(false)
              setAuthError('')
              setAuthNotice('')
            }}><Mail />Email</button>
            <button type="button" className={authMethod === 'phone' ? 'selected' : ''} onClick={() => {
              setAuthMethod('phone')
              setOtpSent(false)
              setAuthError('')
              setAuthNotice('')
            }}><Phone />Phone</button>
          </div>
          {authMethod === 'phone' && <p className="auth-hint">Enter a 10-digit Indian mobile number; the app adds +91. Verified SMS sign-in requires Supabase Phone sign-in and an SMS provider such as Twilio.</p>}
          {authMethod === 'email' && <p className="auth-hint">Verified email sign-in currently sends a one-time link. Numeric email codes require custom SMTP and an OTP template.</p>}
          <form className="auth-form" onSubmit={(event: FormEvent<HTMLFormElement>) => {
            event.preventDefault()
            void continueAsGuest()
          }}>
            <label htmlFor="auth-contact">{authMethod === 'email' ? 'Email address' : 'Indian mobile number'}</label>
            {authMethod === 'email' ? (
              <input
                id="auth-contact"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={authContact}
                onChange={(event) => setAuthContact(event.target.value)}
                required
                disabled={!supabase || authBusy}
              />
            ) : (
              <div className="phone-field">
                <span aria-label="India country code">+91</span>
                <input
                  id="auth-contact"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  pattern="[6-9][0-9]{9}"
                  maxLength={10}
                  placeholder="98765 43210"
                  value={authContact}
                  onChange={(event) => {
                    const digits = event.target.value.replace(/\D/g, '')
                    const mobileNumber = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits
                    setAuthContact(mobileNumber.slice(0, 10))
                  }}
                  required
                  disabled={!supabase || authBusy}
                />
              </div>
            )}
            <button className="generate-button" type="submit" disabled={!supabase || authBusy}>
              {authBusy ? 'Opening guest session...' : 'Continue without OTP'}
            </button>
            <button className="text-button" type="button" onClick={() => void sendOtp()} disabled={!supabase || authBusy}>
              {authMethod === 'email' ? 'Use verified email sign-in instead' : 'Use verified SMS sign-in instead'}
            </button>
          </form>
          {otpSent && (
            <form className="auth-form otp-form" onSubmit={(event: FormEvent<HTMLFormElement>) => {
              event.preventDefault()
              void verifyOtp()
            }}>
              <label htmlFor="auth-otp">One-time code</label>
              <input
                id="auth-otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={8}
                placeholder="Enter your code"
                value={otp}
                onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 8))}
                disabled={authBusy}
              />
              <button className="generate-button" type="submit" disabled={authBusy}>
                {authBusy ? 'Verifying...' : 'Verify and sign in'}
              </button>
              <button className="text-button" type="button" onClick={() => void sendOtp()} disabled={authBusy}>Send another email or code</button>
            </form>
          )}
          {authError && <p className="error-banner" role="alert"><AlertCircle />{authError}</p>}
          {authNotice && <p className="auth-notice" role="status">{authNotice}</p>}
        </section>
      </main>
    )
  }

  const isSaved = lesson ? saved.some((item) => item.topic === lesson.topic) : false

  const sidebar = (
    <aside className={mobileMenu ? 'sidebar open' : 'sidebar'}>
      <button className="close-menu" aria-label="Close menu" onClick={() => setMobileMenu(false)}>x</button>
      <div className="brand"><div className="brand-mark"><BrainCircuit size={22} /></div><span>AI Concept<br /><strong>Explainer</strong></span></div>
      <nav>
        <button className={!showSaved && !showHistory ? 'nav-item active' : 'nav-item'} onClick={() => { setShowSaved(false); setShowHistory(false); setMobileMenu(false) }}><Home />Overview</button>
        <button className={showSaved ? 'nav-item active' : 'nav-item'} onClick={() => { setShowSaved(true); setShowHistory(false); setMobileMenu(false) }}><Library />Saved concepts<span>{saved.length}</span></button>
        <button className={showHistory ? 'nav-item active' : 'nav-item'} onClick={() => { setShowHistory(true); setShowSaved(false); setMobileMenu(false) }}><HistoryIcon />Search history<span>{searchHistory.length}</span></button>
        <button className="nav-item" onClick={() => document.getElementById('quiz')?.scrollIntoView()}><Trophy />My quizzes</button>
      </nav>
      <div className="sidebar-footer">
        <div className="profile"><div className="avatar">{(user.is_anonymous ? 'G' : (user.email ?? user.phone ?? 'S')).slice(0, 1).toUpperCase()}</div><div><strong>{user.is_anonymous ? 'Guest learner' : (user.email ?? user.phone ?? 'Student')}</strong><small>{user.is_anonymous ? 'Demo session' : 'Signed in'}</small></div><button className="sign-out-button" onClick={() => void signOut()} aria-label="Sign out"><LogOut /></button></div>
      </div>
    </aside>
  )

  const header = (
    <header>
      <button className="menu-button" aria-label="Open menu" onClick={() => setMobileMenu(true)}><Menu /></button>
      <div className="search-box"><BrainCircuit /><input value={topic} onChange={(event) => setTopic(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && void explain()} placeholder="Search a concept..." /></div>
      <div className="header-actions"><button aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'} aria-pressed={darkMode} onClick={() => setDarkMode((value) => !value)}>{darkMode ? <Sun /> : <Moon />}</button><div className="streak"><span>7</span><small>day streak</small></div></div>
    </header>
  )

  let view
  if (showHistory) {
    view = (
      <section className="content saved-view">
        <div className="page-heading history-heading"><div><p>YOUR ACTIVITY</p><h1>Search history</h1></div>
          {searchHistory.length > 0 && <button className="clear-history-button" onClick={() => void clearSearchHistory()}><Trash2 />Clear history</button>}
        </div>
        {searchHistory.length === 0 ? (
          <div className="empty-state"><HistoryIcon /><h2>No searches yet</h2><p>Your concept searches will appear here.</p></div>
        ) : (
          <div className="history-list">
            {searchHistory.map((item) => (
              <article className="history-entry" key={item.id}>
                <div className="saved-icon"><BookOpen /></div>
                <div><h3>{item.query}</h3><p>{item.level} · {new Date(item.created_at).toLocaleString()}</p></div>
              </article>
            ))}
          </div>
        )}
      </section>
    )
  } else if (showSaved) {
    view = (
      <section className="content saved-view">
        <div className="page-heading"><p>YOUR LIBRARY</p><h1>Saved concepts</h1></div>
        {saved.length === 0 ? (
          <div className="empty-state"><Bookmark /><h2>No saved concepts yet</h2><p>Generate a lesson and bookmark it for later.</p></div>
        ) : (
          <div className="saved-grid">
            {saved.map((item) => (
              <button key={item.topic} className="saved-card" onClick={() => { setLesson(item); setShowSaved(false) }}>
                <div className="saved-icon"><BookOpen /></div><div><small>{item.level}</small><h3>{item.topic}</h3></div><ChevronRight />
              </button>
            ))}
          </div>
        )}
      </section>
    )
  } else if (lesson) {
    view = (
      <section className="content lesson-view">
        <button className="back-button" onClick={() => setLesson(null)}><ArrowLeft /> Back to overview</button>
        {aiError && <p className="error-banner" role="alert"><AlertCircle />{aiError}</p>}
        <div className="lesson-hero"><div><p className="eyebrow"><Sparkles /> {lesson.level.toUpperCase()} EXPLANATION</p><h1>{lesson.topic}</h1></div>
          <div className="lesson-actions">
            <button aria-label="Read aloud" onClick={() => {
              if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel()
                window.speechSynthesis.speak(new SpeechSynthesisUtterance(`${lesson.topic}. ${lesson.definition} ${lesson.summary}`))
              }
            }}><Volume2 /></button>
            <button className={isSaved ? 'saved' : ''} onClick={saveLesson}><Bookmark />{isSaved ? 'Saved' : 'Save'}</button>
          </div>
        </div>
        <article className="lesson-card"><h2><span>01</span> What is it?</h2><p className="definition">{lesson.definition}</p><p>{lesson.explanation}</p></article>
        <article className="lesson-card"><h2><span>02</span> How it works</h2><div className="steps">
          {lesson.working_steps.map((step, index) => <div key={step}><b>{index + 1}</b><p>{step}</p></div>)}
        </div></article>
        <div className="lesson-columns">
          <article className="lesson-card"><h2><span>03</span> Real-world examples</h2>{lesson.real_world_examples.map((item) => <div className="example" key={item}><Sparkles />{item}</div>)}</article>
          <article className="lesson-card"><h2><span>04</span> Key points</h2>{lesson.key_points.map((item) => <div className="key-point" key={item}><Check />{item}</div>)}</article>
        </div>
        <article className="summary-card"><div><BrainCircuit /></div><section><p>QUICK SUMMARY</p><h2>{lesson.summary}</h2></section></article>
        <article className="lesson-card" id="quiz"><div className="quiz-heading"><div><p>PRACTICE</p><h2>Test your understanding</h2></div><span>{lesson.quiz.length} questions</span></div>
          {lesson.quiz.map((question, index) => (
            <div className="quiz-question" key={question.question}><h3>{index + 1}. {question.question}</h3><div className="options">
              {question.options.map((option) => (
                <button key={option} className={answers[index] === option ? (option === question.correct_answer ? 'option correct' : 'option wrong') : 'option'} onClick={() => setAnswers((items) => ({ ...items, [index]: option }))}><span>{String.fromCharCode(65 + question.options.indexOf(option))}</span>{option}</button>
              ))}
            </div>{answers[index] && <p className="answer-note"><strong>{answers[index] === question.correct_answer ? 'Correct!' : 'Not quite.'}</strong> {question.explanation}</p>}</div>
          ))}
        </article>
        <article className="lesson-card followup"><h2><MessageCircle /> Ask a follow-up</h2><div className="chat">{chat.map((item, index) => <p className={item.startsWith('You:') ? 'you' : 'ai'} key={index}>{item}</p>)}</div><div className="followup-input"><Languages /><input value={followUp} onChange={(event) => setFollowUp(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && sendFollowUp()} placeholder="What would you like to clarify?" /><button onClick={sendFollowUp}><Send /></button></div></article>
      </section>
    )
  } else {
    view = (
      <section className="content">
        <div className="hero-copy"><p className="eyebrow"><Sparkles /> AI-POWERED LEARNING</p><h1>What do you want to <span>understand?</span></h1><p>Turn any complex concept into clear, memorable learning.</p></div>
        <div className="topic-form"><div className="topic-input"><BookOpen /><input value={topic} onChange={(event) => setTopic(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && void explain()} placeholder="Ask any concept, topic, or subject..." /></div>
          <button className="level-button" onClick={() => setLevel(level === 'Beginner' ? 'Intermediate' : level === 'Intermediate' ? 'Advanced' : 'Beginner')}><GraduationCap /><span><small>Learning level</small><strong>{level}</strong></span><ChevronRight /></button>
          <button className="generate-button" onClick={() => void explain()} disabled={loading}>{loading ? <span className="spinner" /> : <Sparkles />}<span>{loading ? 'Creating lesson...' : 'Explain'}</span></button>
        </div>
        {aiError && <p className="error-banner" role="alert"><AlertCircle />{aiError}</p>}
        <div className="section-heading"><div><p>EXPLORE</p><h2>Popular topics</h2></div><button>View all <ChevronRight /></button></div>
        <div className="topic-grid">{popularTopics.map((item) => (
          <button key={item.name} className="topic-card" onClick={() => { setTopic(item.name); void explain(item.name) }}>
            <div className={`topic-icon ${item.tone}`}>{item.icon}</div><div><h3>{item.name}</h3><p>{item.meta}</p></div><ChevronRight />
          </button>
        ))}</div>
        <div className="stats-row"><div><Clock3 /><span><strong>12</strong><small>Lessons explored</small></span></div><div><Trophy /><span><strong>84%</strong><small>Average quiz score</small></span></div><div><Bookmark /><span><strong>{saved.length}</strong><small>Saved concepts</small></span></div></div>
      </section>
    )
  }

  return <div className={darkMode ? 'app-shell dark-theme' : 'app-shell'}>{sidebar}<main>{header}{dataError && <p className="error-banner global-data-error" role="alert"><AlertCircle />{dataError}</p>}{view}</main></div>
}

export default App

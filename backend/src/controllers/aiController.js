import { GoogleGenAI } from '@google/genai'
import Room from '../models/Room.js'

const allowedLanguages = new Set(['javascript', 'python', 'java', 'c', 'cpp'])
const requestCounts = new Map()

function rateAllowed(userId) {
  const now = Date.now()
  const windowStart = now - 60_000
  const entries = (requestCounts.get(userId) || []).filter((time) => time > windowStart)
  if (entries.length >= 10) return false
  entries.push(now)
  requestCounts.set(userId, entries)
  return true
}

function parseJson(text) {
  const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim()
  const start = cleaned.indexOf('{')
  const end = cleaned.lastIndexOf('}')
  if (start < 0 || end < start) throw new Error('Gemini returned invalid JSON')
  return JSON.parse(cleaned.slice(start, end + 1))
}

function validateExplanation(value) {
  if (!value || typeof value !== 'object') throw new Error('Invalid Gemini response')
  const fields = ['errorSummary', 'rootCause', 'errorLocation', 'suggestedCorrectedCode', 'stepByStepExplanation']
  for (const field of fields) {
    if (typeof value[field] !== 'string' && !(field === 'stepByStepExplanation' && Array.isArray(value[field]))) {
      throw new Error(`Gemini response missing ${field}`)
    }
  }
  if (Array.isArray(value.stepByStepExplanation)) value.stepByStepExplanation = value.stepByStepExplanation.join('\n')
  return Object.fromEntries(fields.map((field) => [field, value[field]]))
}

export async function explainError(req, res, next) {
  try {
    const { sourceCode, language, errorMessage, roomCode } = req.body
    if (typeof sourceCode !== 'string' || !sourceCode.trim() || sourceCode.length > 100 * 1024) {
      return res.status(400).json({ message: 'Valid source code is required (maximum 100KB).' })
    }
    if (!allowedLanguages.has(language)) return res.status(400).json({ message: 'Unsupported language.' })
    if (typeof errorMessage !== 'string' || !errorMessage.trim() || errorMessage.length > 20 * 1024) {
      return res.status(400).json({ message: 'Valid error message is required (maximum 20KB).' })
    }
    if (typeof roomCode !== 'string' || !roomCode.trim()) return res.status(400).json({ message: 'Room code is required.' })
    if (!process.env.GEMINI_API_KEY) return res.status(503).json({ message: 'Gemini is not configured.' })
    if (!rateAllowed(req.user._id.toString())) return res.status(429).json({ message: 'Too many AI requests. Please try again shortly.' })

    const normalizedRoom = roomCode.trim().toUpperCase()
    const room = req.app.locals.socketRooms?.get(normalizedRoom)
    const socketMemberIds = room ? [...room.members.values()].map((member) => String(member.id)) : []
    const persistedRoom = await Room.findOne({ code: normalizedRoom }).select('code members')
    const persistedMemberIds = persistedRoom?.members?.map((memberId) => String(memberId)) || []
    const jwtUserId = String(req.user._id)
    const member = socketMemberIds.some((memberId) => String(memberId) === jwtUserId)
      || persistedMemberIds.some((memberId) => String(memberId) === jwtUserId)
    console.info('[ai:membership-check]', {
      roomIdSentByFrontend: String(roomCode),
      normalizedRoomId: normalizedRoom,
      jwtUserId,
      socketMemberIds,
      persistedMemberIds,
    })
    if (!member) return res.status(403).json({ message: 'User is not a member of this room.' })

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
    const prompt = `Explain this ${language} code error for a beginner. Return only valid JSON with exactly these string fields:
errorSummary, rootCause, errorLocation, suggestedCorrectedCode, stepByStepExplanation.
Do not invent an error line number if uncertain.
Source code:
\`\`\`
${sourceCode}
\`\`\`
Execution error:
\`\`\`
${errorMessage}
\`\`\``

    let response
    try {
      const timeout = new Promise((_, reject) => {
        setTimeout(() => reject(Object.assign(new Error('Gemini request timed out'), { name: 'TimeoutError' })), 30000)
      })
      response = await Promise.race([
        ai.models.generateContent({
          model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
          contents: prompt,
          config: { responseMimeType: 'application/json' },
        }),
        timeout,
      ])
    } catch (error) {
      if (error?.status === 429) return res.status(429).json({ message: 'Gemini quota exceeded. Please try again later.' })
      if (error?.name === 'AbortError' || error?.name === 'TimeoutError') return res.status(504).json({ message: 'Gemini request timed out.' })
      return res.status(502).json({ message: 'Unable to reach Gemini.' })
    }

    let explanation
    try {
      explanation = validateExplanation(parseJson(response.text))
    } catch {
      return res.status(502).json({ message: 'Gemini returned an invalid explanation.' })
    }

    req.app.locals.io?.to(normalizedRoom).emit('ai:explanation', { explanation })
    return res.json({ explanation })
  } catch (error) {
    return next(error)
  }
}

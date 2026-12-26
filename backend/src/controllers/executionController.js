const languageIds = {
  javascript: 63,
  python: 71,
  java: 62,
  c: 50,
  cpp: 54,
}

function judge0BaseUrl() {
  const configured = process.env.JUDGE0_API_URL?.trim()
  return (configured || 'https://api.onlinecompiler.io/api/judge0').replace(/\/+$/, '').replace(/\/submissions\/?$/, '')
}

function decode(value) {
  if (!value) return ''
  try {
    return Buffer.from(value, 'base64').toString('utf8')
  } catch {
    return value
  }
}

function headers() {
  const result = { 'Content-Type': 'application/json' }
  if (process.env.JUDGE0_API_KEY) result['X-Auth-Token'] = process.env.JUDGE0_API_KEY
  return result
}

async function judge0Fetch(url, options) {
  const response = await fetch(url, options)
  const text = await response.text()
  let data = {}
  try {
    data = text ? JSON.parse(text) : {}
  } catch {
    data = { message: text }
  }
  if (!response.ok) {
    const error = new Error(response.status === 429
      ? 'OnlineCompiler.io rate limit reached. Please try again shortly.'
      : data.error || data.message || 'Judge0 request failed')
    error.status = response.status
    throw error
  }
  return data
}

export async function executeCode(req, res, next) {
  try {
    const baseUrl = judge0BaseUrl()
    if (!process.env.JUDGE0_API_KEY) {
      return res.status(503).json({ message: 'OnlineCompiler.io is not configured. Set JUDGE0_API_KEY in the backend environment.' })
    }

    const { language, sourceCode, stdin = '' } = req.body
    const languageId = languageIds[language]
    if (!languageId) return res.status(400).json({ message: 'Unsupported programming language.' })
    if (typeof sourceCode !== 'string') return res.status(400).json({ message: 'Source code is required.' })
    if (!sourceCode.trim()) return res.status(400).json({ message: 'Source code cannot be empty.' })
    if (Buffer.byteLength(sourceCode, 'utf8') > 100 * 1024) return res.status(413).json({ message: 'Source code exceeds 100KB.' })
    if (typeof stdin !== 'string') return res.status(400).json({ message: 'Standard input must be text.' })

    const submission = await judge0Fetch(`${baseUrl}/submissions?base64_encoded=true&wait=false`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({
        language_id: languageId,
        source_code: Buffer.from(sourceCode, 'utf8').toString('base64'),
        stdin: Buffer.from(stdin, 'utf8').toString('base64'),
      }),
    })

    if (!submission.token) {
      const error = new Error('Judge0 did not return a submission token.')
      error.status = 502
      throw error
    }

    let result
    const deadline = Date.now() + 30000
    do {
      await new Promise((resolve) => setTimeout(resolve, 700))
      result = await judge0Fetch(`${baseUrl}/submissions/${encodeURIComponent(submission.token)}?base64_encoded=true&fields=*`, {
        method: 'GET',
        headers: headers(),
      })
    } while ([1, 2].includes(result.status?.id) && Date.now() < deadline)

    if ([1, 2].includes(result.status?.id)) {
      return res.status(202).json({ token: submission.token, status: result.status, message: 'Execution is still processing.' })
    }

    return res.json({
      token: submission.token,
      status: result.status,
      stdout: decode(result.stdout),
      stderr: decode(result.stderr),
      compileOutput: decode(result.compile_output),
      time: result.time,
      memory: result.memory,
      message: decode(result.message),
    })
  } catch (error) {
    return next(error)
  }
}

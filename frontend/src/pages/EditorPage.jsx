import { useEffect, useRef, useState } from 'react'
import Editor from '@monaco-editor/react'
import { getSocket } from '../services/socket.js'
import './EditorPage.css'

const starters = {
  javascript: `// Welcome to CodeRoom\nfunction greet(team) {\n  return \`Hello, \${team}! Ready to build?\`;\n}\n\nconsole.log(greet('CodeRoom'));`,
  python: `# Welcome to CodeRoom\ndef greet(team):\n    return f"Hello, {team}! Ready to build?"\n\nprint(greet("CodeRoom"))`,
  c: `#include <stdio.h>\n\nint main(void) {\n    printf("Hello, CodeRoom!\\n");\n    return 0;\n}`,
  java: `public class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello, CodeRoom! Ready to build?");\n  }\n}`,
  cpp: `#include <iostream>\n\nint main() {\n  std::cout << "Hello, CodeRoom! Ready to build?" << std::endl;\n  return 0;\n}`,
}

const monacoLanguages = {
  javascript: 'javascript',
  python: 'python',
  c: 'c',
  java: 'java',
  cpp: 'cpp',
}

function formatExecutionOutput(result) {
  if (result.compileOutput) return `Compilation error:\n${result.compileOutput}`
  if (result.stderr) return `Runtime error:\n${result.stderr}`
  if (result.message) return result.message
  if (result.stdout) return result.stdout
  return 'Execution completed with no output.'
}

function formatExecutionStatus(result) {
  const status = result.status?.description || result.status || ''
  const time = result.time ? ` • ${result.time}s` : ''
  const memory = result.memory ? ` • ${result.memory} KB` : ''
  return `${status}${time}${memory}`
}

function EditorPage() {
  const [language, setLanguage] = useState('javascript')
  const [code, setCode] = useState(starters.javascript)
  const [output, setOutput] = useState('Console ready. Run code to see sample output.')
  const [aiExplanation, setAiExplanation] = useState(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')
  const [lastExecutionError, setLastExecutionError] = useState('')
  const [reviewFixOpen, setReviewFixOpen] = useState(false)
  const [isRunning, setIsRunning] = useState(false)
  const [executionStatus, setExecutionStatus] = useState('')
  const [roomCode] = useState(() => sessionStorage.getItem('coderoom_room') || '—')
  const [users, setUsers] = useState([])
  const applyingRemote = useRef(false)
  const roomCodeRef = useRef(roomCode)
  const socketRef = useRef(null)

  useEffect(() => {
    if (roomCode === '—') return
    const socket = getSocket()
    socketRef.current = socket

    function joinRoom() {
      socket.emit('room:join', { roomCode }, (response) => {
        if (!response?.ok) return
        setUsers(response.users || [])
        setLanguage(response.language || 'javascript')
        if (typeof response.source === 'string' && response.source) {
          applyingRemote.current = true
          setCode(response.source)
          window.setTimeout(() => { applyingRemote.current = false }, 0)
        } else {
          setCode(starters[response.language || 'javascript'])
        }
      })
    }

    function handleCodeUpdate({ source }) {
      applyingRemote.current = true
      setCode(source)
      window.setTimeout(() => { applyingRemote.current = false }, 0)
    }

    function handleLanguageUpdate({ language: nextLanguage }) {
      if (!monacoLanguages[nextLanguage]) return
      applyingRemote.current = true
      setLanguage(nextLanguage)
      setCode(starters[nextLanguage])
      setOutput('Console ready. Run code to see sample output.')
      window.setTimeout(() => { applyingRemote.current = false }, 0)
    }

    function handleUsers({ users: nextUsers }) {
      setUsers(nextUsers || [])
    }

    function handleExecutionUpdate({ execution }) {
      setExecutionStatus(formatExecutionStatus(execution))
      const formatted = formatExecutionOutput(execution)
      setOutput(formatted)
      if (execution.compileOutput || execution.stderr || (execution.status?.id && ![3].includes(execution.status.id))) {
        setLastExecutionError([execution.compileOutput, execution.stderr, execution.message].filter(Boolean).join('\n') || formatted)
      } else {
        setLastExecutionError('')
      }
    }

    function handleAiExplanation({ explanation }) {
      setAiExplanation(explanation)
      setAiError('')
    }

    socket.on('connect', joinRoom)
    socket.on('code:update', handleCodeUpdate)
    socket.on('language:update', handleLanguageUpdate)
    socket.on('room:user-joined', handleUsers)
    socket.on('room:user-left', handleUsers)
    socket.on('execution:update', handleExecutionUpdate)
    socket.on('ai:explanation', handleAiExplanation)
    if (socket.connected) joinRoom()

    return () => {
      socket.emit('room:leave')
      socket.off('connect', joinRoom)
      socket.off('code:update', handleCodeUpdate)
      socket.off('language:update', handleLanguageUpdate)
      socket.off('room:user-joined', handleUsers)
      socket.off('room:user-left', handleUsers)
      socket.off('execution:update', handleExecutionUpdate)
      socket.off('ai:explanation', handleAiExplanation)
    }
  }, [roomCode])

  function changeLanguage(event) {
    const nextLanguage = event.target.value
    setLanguage(nextLanguage)
    setCode(starters[nextLanguage])
    setOutput('Console ready. Run code to see sample output.')
    socketRef.current?.emit('language:update', { roomCode: roomCodeRef.current, language: nextLanguage })
  }

  function handleCodeChange(value) {
    const nextCode = value ?? ''
    setCode(nextCode)
    if (applyingRemote.current) return
    socketRef.current?.emit('code:update', {
      roomCode: roomCodeRef.current,
      source: nextCode,
      updateId: `${socketRef.current.id}:${Date.now()}:${nextCode.length}`,
    })
  }

  async function runCode() {
    const token = localStorage.getItem('coderoom_token')
    if (!token) {
      setOutput('Authentication required. Please log in again.')
      return
    }

    setIsRunning(true)
    setLastExecutionError('')
    setExecutionStatus('Submitting')
    setOutput('Submitting code to Judge0...')
    socketRef.current?.emit('execution:update', {
      roomCode: roomCodeRef.current,
      execution: { status: { description: 'Submitting' }, stdout: '', stderr: '', compileOutput: '', message: 'Submitting code...' },
    })

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000'}/api/execution`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ language, sourceCode: code }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'Code execution failed.')
      setExecutionStatus(formatExecutionStatus(result))
      const formatted = formatExecutionOutput(result)
      setOutput(formatted)
      const executionError = [result.compileOutput, result.stderr, result.message].filter(Boolean).join('\n')
      setLastExecutionError(executionError || '')
      socketRef.current?.emit('execution:update', { roomCode: roomCodeRef.current, execution: result })
    } catch (error) {
      const message = error.message
      setExecutionStatus('Error')
      setOutput(message)
      socketRef.current?.emit('execution:update', {
        roomCode: roomCodeRef.current,
        execution: { status: { description: 'Error' }, stdout: '', stderr: '', compileOutput: '', message },
      })
    } finally {
      setIsRunning(false)
    }
  }

  async function explainError() {
    if (!lastExecutionError) {
      setAiError('Run code with an error before requesting an explanation.')
      return
    }
    console.info('[ai:explain] roomId sent to backend', String(roomCodeRef.current))
    const token = localStorage.getItem('coderoom_token')
    setAiLoading(true)
    setAiError('')
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000'}/api/ai/explain`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ sourceCode: code, language, errorMessage: lastExecutionError, roomCode: roomCodeRef.current }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'Unable to explain the error.')
      setAiExplanation(result.explanation)
    } catch (error) {
      setAiError(error.message)
    } finally {
      setAiLoading(false)
    }
  }

  function applyFix() {
    if (!aiExplanation?.suggestedCorrectedCode) return
    handleCodeChange(aiExplanation.suggestedCorrectedCode)
    setReviewFixOpen(false)
  }

  return (
    <div className="editor-page">
      <header className="editor-nav">
        <a className="editor-brand" href="#dashboard" aria-label="CodeRoom dashboard">
          <span className="editor-brand-mark">&lt;/&gt;</span>
          <span>CodeRoom</span>
        </a>
        <div className="room-code">
          <span>ROOM</span>
          <strong>{roomCode}</strong>
        </div>
        <div className="editor-users" aria-label="Connected users">
          <span className="connected-label"><i /> {users.length} connected</span>
          {users.slice(0, 4).map((user, index) => (
            <div className={`editor-avatar ${index === 1 ? 'avatar-blue' : index === 2 ? 'avatar-purple' : ''}`} title={user.fullName} key={user.socketId}>
              {user.fullName?.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()}
            </div>
          ))}
        </div>
      </header>

      <div className="editor-toolbar">
        <div className="editor-file">
          <span className="file-dot" />
          <span>main.{language === 'cpp' ? 'cpp' : language === 'c' ? 'c' : language === 'python' ? 'py' : language === 'java' ? 'java' : 'js'}</span>
          <small>Saved</small>
        </div>
        <div className="editor-actions">
          <label htmlFor="language-select">Language</label>
          <select id="language-select" value={language} onChange={changeLanguage}>
            <option value="javascript">JavaScript</option>
            <option value="c">C</option>
            <option value="cpp">C++</option>
            <option value="python">Python</option>
            <option value="java">Java</option>
          </select>
          <button className="explain-button" type="button" onClick={explainError} disabled={aiLoading || !lastExecutionError}>
            {aiLoading ? 'Explaining…' : 'Explain Error'}
          </button>
          <button className="run-button" type="button" onClick={runCode} disabled={isRunning}>
            <span aria-hidden="true">{isRunning ? '◌' : '▶'}</span> {isRunning ? 'Running…' : 'Run Code'}
          </button>
        </div>
      </div>

      <main className="ide-workspace">
        <section className="code-panel" aria-label="Code editor">
          <Editor
            height="100%"
            language={monacoLanguages[language]}
            value={code}
            theme="vs-dark"
            onChange={handleCodeChange}
            options={{
              automaticLayout: true,
              fontFamily: "'Cascadia Code', 'SFMono-Regular', Consolas, monospace",
              fontSize: 14,
              lineHeight: 22,
              minimap: { enabled: false },
              padding: { top: 16 },
              scrollBeyondLastLine: false,
              smoothScrolling: true,
              tabSize: 2,
              wordWrap: 'on',
            }}
          />
        </section>

        <aside className="ai-panel" aria-label="Gemini AI assistant">
          <div className="ai-panel-header">
            <div>
              <span className="ai-spark" aria-hidden="true">✦</span>
              <strong>Gemini Assistant</strong>
            </div>
            <span className="ai-status">{aiLoading ? 'Analyzing' : 'Gemini'}</span>
          </div>
          <div className="ai-conversation">
            {aiLoading && <p>Gemini is analyzing the error…</p>}
            {!aiLoading && aiError && (
              <div className="assistant-message">
                <span>API failure</span>
                <p>{aiError}</p>
                <button type="button" onClick={explainError}>Retry</button>
              </div>
            )}
            {!aiLoading && !aiError && !aiExplanation && (
              <p>Run code with an error, then select Explain Error.</p>
            )}
            {!aiLoading && aiExplanation && (
              <div className="assistant-message">
                <span>Error Summary</span>
                <p>{aiExplanation.errorSummary}</p>
                <span>Root Cause</span>
                <p>{aiExplanation.rootCause}</p>
                <span>Likely Error Location</span>
                <p>{aiExplanation.errorLocation}</p>
                <span>Step-by-Step Explanation</span>
                <p>{aiExplanation.stepByStepExplanation}</p>
                <span>Suggested Corrected Code</span>
                <pre>{aiExplanation.suggestedCorrectedCode}</pre>
                <button className="ai-review-button" type="button" onClick={() => setReviewFixOpen(true)}>Review Fix</button>
                {reviewFixOpen && (
                  <div className="ai-confirmation">
                    <p>Apply this suggested code to Monaco? The original code will remain unchanged until you approve.</p>
                    <div className="ai-confirmation-actions">
                      <button className="ai-apply-button" type="button" onClick={applyFix}>Apply Fix</button>
                      <button className="ai-cancel-button" type="button" onClick={() => setReviewFixOpen(false)}>Cancel</button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>
      </main>

      <section className="console-panel" aria-label="Execution output">
        <div className="console-header">
          <div><strong>Output</strong><span>Console</span></div>
          {executionStatus && <span className="execution-status">{executionStatus}</span>}
          <button type="button" onClick={() => setOutput('')}>Clear</button>
        </div>
        <pre>{output || 'Console cleared.'}</pre>
      </section>
    </div>
  )
}

export default EditorPage

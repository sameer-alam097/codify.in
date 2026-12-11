import { useState, useRef, useEffect, Fragment } from 'react'
import { sendChatMessage } from '../services/aiChatService.js'
import { IconSparkle, IconX, IconSend } from './Icons.jsx'

const GREETING = { role: 'assistant', content: "Hi! I'm your Codify AI assistant. Ask me anything about a problem, an error, or a programming concept." }

// Parses **bold** and `inline code` inside a single line of text into React
// nodes. Kept intentionally tiny (no markdown library) since the AI only
// ever uses a handful of formatting patterns.
function renderInline(text, keyPrefix) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean)
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={`${keyPrefix}-${i}`} className="font-semibold">{part.slice(2, -2)}</strong>
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={`${keyPrefix}-${i}`} className="px-1 py-0.5 rounded bg-black/30 font-mono text-[13px]">{part.slice(1, -1)}</code>
    }
    return <Fragment key={`${keyPrefix}-${i}`}>{part}</Fragment>
  })
}

// Renders an assistant message's lightweight markdown: fenced ```code```
// blocks, bullet lists ("* " / "- "), and plain paragraphs with inline
// **bold** / `code` — everything the AI actually produces.
function FormattedMessage({ content }) {
  const segments = content.split(/(```[\s\S]*?```)/g).filter(Boolean)

  return (
    <div className="space-y-2">
      {segments.map((segment, segIndex) => {
        if (segment.startsWith('```')) {
          const code = segment.replace(/^```[a-zA-Z]*\n?/, '').replace(/```$/, '')
          return (
            <pre key={segIndex} className="bg-black/40 border border-neutral-700 rounded-lg p-2 overflow-x-auto">
              <code className="font-mono text-[12.5px] whitespace-pre">{code}</code>
            </pre>
          )
        }

        const lines = segment.split('\n').filter((line) => line.trim() !== '')
        const blocks = []
        let currentList = []

        function flushList() {
          if (currentList.length > 0) {
            blocks.push(
              <ul key={`list-${blocks.length}`} className="list-disc pl-4 space-y-0.5">
                {currentList.map((item, i) => <li key={i}>{renderInline(item, `li-${blocks.length}-${i}`)}</li>)}
              </ul>
            )
            currentList = []
          }
        }

        lines.forEach((line, i) => {
          const bulletMatch = line.match(/^[*-]\s+(.*)/)
          if (bulletMatch) {
            currentList.push(bulletMatch[1])
          } else {
            flushList()
            blocks.push(<p key={`p-${blocks.length}`}>{renderInline(line, `p-${blocks.length}-${i}`)}</p>)
          }
        })
        flushList()

        return <Fragment key={segIndex}>{blocks}</Fragment>
      })}
    </div>
  )
}

function AiChatWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([GREETING])
  const [inputText, setInputText] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const scrollRef = useRef(null)
  // Bumped every time "New Chat" is pressed, so a reply that was already in
  // flight from the old conversation gets ignored instead of landing in the
  // fresh one if it finally comes back after the user has moved on.
  const chatGenerationRef = useRef(0)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, isOpen])

  function handleNewChat() {
    chatGenerationRef.current += 1
    setMessages([GREETING])
    setInputText('')
    setErrorMessage('')
    setIsSending(false)
  }

  async function handleSend() {
    const text = inputText.trim()
    if (!text || isSending) return

    const generation = chatGenerationRef.current
    const nextMessages = [...messages, { role: 'user', content: text }]
    setMessages(nextMessages)
    setInputText('')
    setErrorMessage('')
    setIsSending(true)

    try {
      // Skip the canned opening greeting (always messages[0]) — it doesn't
      // need to be replayed as conversation history to the API.
      const history = nextMessages.slice(1).map((m) => ({ role: m.role, content: m.content }))

      const reply = await sendChatMessage(history)
      if (chatGenerationRef.current !== generation) return // user started a new chat while this was in flight
      setMessages((prev) => [...prev, { role: 'assistant', content: reply }])
    } catch (error) {
      if (chatGenerationRef.current !== generation) return
      setErrorMessage(error.message)
    } finally {
      if (chatGenerationRef.current === generation) setIsSending(false)
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      handleSend()
    }
  }

  return (
    <>
      {isOpen && (
        <div className="[body.nav-open_&]:hidden fixed bottom-24 right-6 z-50 w-[360px] max-w-[calc(100vw-2rem)] h-[480px] max-h-[70vh]
                        bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden">

          <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-800 shrink-0">
            <span className="text-sm font-semibold text-white flex items-center gap-2">
              <IconSparkle className="w-4 h-4 text-blue-400" /> Codify AI
            </span>
            <div className="flex items-center gap-3">
              <button
                onClick={handleNewChat}
                title="Start a new chat"
                className="text-xs text-neutral-400 hover:text-blue-400 flex items-center gap-1"
              >
                <IconSparkle className="w-3.5 h-3.5" /> New Chat
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="text-neutral-500 hover:text-white text-sm"
              >
                <IconX className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
            {messages.map((message, index) => (
              <div
                key={index}
                className={message.role === 'user' ? 'flex justify-end' : 'flex justify-start'}
              >
                <div
                  className={
                    message.role === 'user'
                      ? 'max-w-[85%] px-3 py-2 rounded-2xl rounded-br-sm bg-blue-400 text-black text-sm whitespace-pre-wrap'
                      : 'max-w-[85%] px-3 py-2 rounded-2xl rounded-bl-sm bg-neutral-800 text-neutral-200 text-sm'
                  }
                >
                  {message.role === 'user' ? message.content : <FormattedMessage content={message.content} />}
                </div>
              </div>
            ))}
            {isSending && (
              <div className="flex justify-start">
                <div className="px-3 py-2 rounded-2xl rounded-bl-sm bg-neutral-800 text-neutral-400 text-sm">
                  Thinking...
                </div>
              </div>
            )}
            {errorMessage && (
              <div className="px-3 py-2 rounded-lg bg-red-950 border border-red-900 text-red-400 text-xs">
                {errorMessage}
              </div>
            )}
          </div>

          <div className="p-3 border-t border-neutral-800 shrink-0 flex items-end gap-2">
            <textarea
              value={inputText}
              onChange={(event) => setInputText(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a coding doubt..."
              rows={1}
              className="flex-1 resize-none px-3 py-2 rounded-lg bg-neutral-800 text-white text-sm
                         border border-neutral-700 focus:outline-none focus:border-blue-400 max-h-24"
            />
            <button
              onClick={handleSend}
              disabled={isSending || !inputText.trim()}
              className="px-3 py-2 rounded-lg bg-blue-400 text-black text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <IconSend className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <button
        onClick={() => setIsOpen((prev) => !prev)}
        title="AI Chat Assistant"
        className="[body.nav-open_&]:hidden fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-blue-400 text-black
                   shadow-lg hover:bg-blue-300 hover:scale-105 transition flex items-center justify-center"
      >
        {isOpen ? <IconX className="w-6 h-6" /> : <IconSparkle className="w-6 h-6" />}
      </button>
    </>
  )
}

export default AiChatWidget

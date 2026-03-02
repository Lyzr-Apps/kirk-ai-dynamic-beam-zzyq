'use client'

import React, { useState, useRef, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Badge } from '@/components/ui/badge'
import { FaFlag } from 'react-icons/fa'
import Header from './sections/Header'
import ChatArea from './sections/ChatArea'
import InputArea from './sections/InputArea'

// ---- Types ----

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  topic?: string
  stance?: string
  sources?: string
  timestamp: string
  isError?: boolean
}

// ---- Constants ----

const AGENT_ID = '69a524cc22f1121a097a442e'
const RAG_ID = '69a52498f572c99c0ffc056f'

const SUGGESTED_TOPICS = [
  'What are your views on free speech on college campuses?',
  "Tell me about Turning Point USA's mission",
  "What's your take on the current state of the economy?",
  'How should America approach border security?',
  'What role should government play in education?',
  'Why is individual liberty important?',
]

const SAMPLE_MESSAGES: ChatMessage[] = [
  {
    id: 'sample-1',
    role: 'user',
    content: 'What are your views on free speech on college campuses?',
    timestamp: '2:30 PM',
  },
  {
    id: 'sample-2',
    role: 'assistant',
    content: 'Free speech on college campuses is one of the most critical battles of our time. We are witnessing an unprecedented assault on the First Amendment at institutions that were once bastions of open inquiry and debate. At Turning Point USA, we have documented thousands of cases where conservative students have been silenced, professors have been intimidated, and speakers have been disinvited simply for holding viewpoints that challenge the progressive orthodoxy.\n\nThe marketplace of ideas only works when all ideas are allowed to compete. When universities create speech codes, safe spaces, and bias reporting systems, they are not protecting students -- they are infantilizing them. Young Americans need to be challenged, not coddled.\n\nWe must fight to restore the university as a place where robust debate is encouraged, not punished. That is why TPUSA runs the Professor Watchlist, campus activism events, and free speech initiatives across the country.',
    topic: 'Free Speech & Campus Culture',
    stance: 'Strongly pro-free speech; opposed to campus speech codes and de-platforming of conservative voices',
    sources: 'TPUSA Campus Free Speech Initiatives; The College Scam, Chapter 3; Charlie Kirk Show Episode on Campus Censorship',
    timestamp: '2:31 PM',
  },
  {
    id: 'sample-3',
    role: 'user',
    content: "What's your take on the current state of the economy?",
    timestamp: '2:33 PM',
  },
  {
    id: 'sample-4',
    role: 'assistant',
    content: 'The American economy thrives when government gets out of the way. Every piece of data shows that lower taxes, fewer regulations, and free market principles create more prosperity for more people than any government program ever could.\n\nLook at what happened when we cut taxes and reduced regulations -- we saw historic low unemployment, rising wages for the middle class, and economic growth that the so-called experts said was impossible. Then what happened? More government spending, more regulation, more intervention, and surprise -- inflation skyrocketed, energy prices went through the roof, and everyday Americans are paying the price.\n\nThe solution is not more government. It is less. We need to unleash American entrepreneurship, energy independence, and the innovation that made this country the economic powerhouse of the world.',
    topic: 'Economy & Fiscal Policy',
    stance: 'Pro-free market; advocates for tax cuts, deregulation, and limited government spending',
    sources: 'The MAGA Doctrine, Chapter 5; Charlie Kirk Show - Economic Freedom Segments; TPUSA Economic Policy Briefs',
    timestamp: '2:34 PM',
  },
]

const THEME_VARS = {
  '--background': '218 60% 10%',
  '--foreground': '213 30% 85%',
  '--card': '218 55% 12%',
  '--card-foreground': '213 30% 85%',
  '--primary': '350 72% 45%',
  '--primary-foreground': '0 0% 100%',
  '--secondary': '218 40% 18%',
  '--secondary-foreground': '213 30% 85%',
  '--muted': '218 35% 20%',
  '--muted-foreground': '214 20% 55%',
  '--accent': '45 96% 56%',
  '--accent-foreground': '218 60% 10%',
  '--border': '215 40% 22%',
  '--input': '215 40% 22%',
  '--ring': '350 72% 45%',
  '--destructive': '0 84% 60%',
  '--destructive-foreground': '0 0% 100%',
} as React.CSSProperties

// ---- ErrorBoundary ----

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#0a1628] text-white">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-[#8ba3c7] mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-[#c41e3a] text-white rounded-md text-sm hover:bg-[#dc2626] transition-colors"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ---- Helper: format time ----

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}

// ---- Page Component ----

export default function Page() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [sampleMode, setSampleMode] = useState(false)
  const [sessionId] = useState(() => {
    if (typeof window !== 'undefined') {
      return crypto.randomUUID()
    }
    return 'server-placeholder'
  })
  const scrollRef = useRef<HTMLDivElement>(null)

  // Auto-scroll on new messages
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  // Handle sample mode toggle
  const handleSampleModeChange = useCallback((val: boolean) => {
    setSampleMode(val)
    if (val) {
      setMessages(SAMPLE_MESSAGES)
    } else {
      setMessages([])
    }
    setInput('')
  }, [])

  // Parse agent response
  const parseAgentResult = useCallback((result: any): { response: string; topic: string; stance: string; sources: string } => {
    const agentResult = result?.response?.result

    if (typeof agentResult === 'string') {
      try {
        const parsed = JSON.parse(agentResult)
        return {
          response: parsed?.response ?? agentResult,
          topic: parsed?.topic ?? 'General',
          stance: parsed?.stance ?? '',
          sources: parsed?.sources ?? '',
        }
      } catch {
        return { response: agentResult, topic: 'General', stance: '', sources: '' }
      }
    }

    if (agentResult && typeof agentResult === 'object') {
      return {
        response: agentResult?.response ?? agentResult?.text ?? agentResult?.message ?? '',
        topic: agentResult?.topic ?? 'General',
        stance: agentResult?.stance ?? '',
        sources: agentResult?.sources ?? '',
      }
    }

    const fallbackText = result?.response?.message ?? result?.raw_response ?? 'No response received.'
    return { response: String(fallbackText), topic: 'General', stance: '', sources: '' }
  }, [])

  // Send message
  const handleSend = useCallback(async () => {
    const trimmed = input.trim()
    if (!trimmed || isLoading) return

    const now = new Date()
    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: trimmed,
      timestamp: formatTime(now),
    }

    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setIsLoading(true)
    setActiveAgentId(AGENT_ID)

    try {
      const result = await callAIAgent(trimmed, AGENT_ID, { session_id: sessionId })

      if (result.success) {
        const parsed = parseAgentResult(result)
        const assistantMsg: ChatMessage = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: parsed.response,
          topic: parsed.topic,
          stance: parsed.stance,
          sources: parsed.sources,
          timestamp: formatTime(new Date()),
        }
        setMessages((prev) => [...prev, assistantMsg])
      } else {
        const errorMsg: ChatMessage = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: result?.error ?? 'An error occurred while getting a response. Please try again.',
          timestamp: formatTime(new Date()),
          isError: true,
        }
        setMessages((prev) => [...prev, errorMsg])
      }
    } catch (err) {
      const errorMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: 'A network error occurred. Please check your connection and try again.',
        timestamp: formatTime(new Date()),
        isError: true,
      }
      setMessages((prev) => [...prev, errorMsg])
    } finally {
      setIsLoading(false)
      setActiveAgentId(null)
    }
  }, [input, isLoading, sessionId, parseAgentResult])

  // Handle suggestion click
  const handleSuggestionClick = useCallback((topic: string) => {
    setInput(topic)
    // auto-send after setting input
    const now = new Date()
    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: topic,
      timestamp: formatTime(now),
    }
    setMessages((prev) => [...prev, userMsg])
    setIsLoading(true)
    setActiveAgentId(AGENT_ID)

    callAIAgent(topic, AGENT_ID, { session_id: sessionId })
      .then((result) => {
        if (result.success) {
          const parsed = parseAgentResult(result)
          const assistantMsg: ChatMessage = {
            id: crypto.randomUUID(),
            role: 'assistant',
            content: parsed.response,
            topic: parsed.topic,
            stance: parsed.stance,
            sources: parsed.sources,
            timestamp: formatTime(new Date()),
          }
          setMessages((prev) => [...prev, assistantMsg])
        } else {
          const errorMsg: ChatMessage = {
            id: crypto.randomUUID(),
            role: 'assistant',
            content: result?.error ?? 'An error occurred. Please try again.',
            timestamp: formatTime(new Date()),
            isError: true,
          }
          setMessages((prev) => [...prev, errorMsg])
        }
      })
      .catch(() => {
        const errorMsg: ChatMessage = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: 'A network error occurred. Please try again.',
          timestamp: formatTime(new Date()),
          isError: true,
        }
        setMessages((prev) => [...prev, errorMsg])
      })
      .finally(() => {
        setIsLoading(false)
        setActiveAgentId(null)
      })
  }, [sessionId, parseAgentResult])

  const displayMessages = messages

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen flex flex-col bg-[#0a1628] text-[#c5d5e8]">
        <Header sampleMode={sampleMode} onSampleModeChange={handleSampleModeChange} />

        <div className="flex-1 flex flex-col overflow-hidden">
          <ChatArea
            messages={displayMessages}
            isLoading={isLoading}
            scrollRef={scrollRef}
            suggestedTopics={SUGGESTED_TOPICS}
            onSuggestionClick={handleSuggestionClick}
          />

          <InputArea
            input={input}
            onInputChange={setInput}
            onSend={handleSend}
            isLoading={isLoading}
            activeAgentId={activeAgentId}
          />
        </div>

        {/* Agent Status Footer */}
        <div className="border-t border-[#1e3a5f]/50 bg-[#080f1e] px-4 py-2">
          <div className="max-w-3xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center w-5 h-5 rounded bg-gradient-to-br from-[#c41e3a] to-[#9b1a2f]">
                <FaFlag className="w-2.5 h-2.5 text-white" />
              </div>
              <span className="text-[10px] text-[#4a6a8f]">
                Charlie Kirk AI Persona
              </span>
              <Badge
                variant="outline"
                className={`text-[9px] px-1.5 py-0 ${activeAgentId ? 'border-[#fbbf24]/50 text-[#fbbf24] bg-[#fbbf24]/10' : 'border-[#2d5a3e] text-[#4ade80] bg-[#4ade80]/10'}`}
              >
                {activeAgentId ? 'Processing' : 'Ready'}
              </Badge>
            </div>
            <span className="text-[9px] text-[#3d5a7a]">
              Powered by o4-mini + Knowledge Base + Web Search
            </span>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  )
}

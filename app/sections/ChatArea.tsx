'use client'

import React, { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { FaUser, FaComments, FaBookOpen, FaChevronDown, FaChevronUp, FaDatabase } from 'react-icons/fa'
import { Loader2 } from 'lucide-react'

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

interface ChatAreaProps {
  messages: ChatMessage[]
  isLoading: boolean
  scrollRef: React.RefObject<HTMLDivElement | null>
  suggestedTopics: string[]
  onSuggestionClick: (topic: string) => void
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm leading-relaxed">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function EmptyState({ suggestedTopics, onSuggestionClick }: { suggestedTopics: string[]; onSuggestionClick: (topic: string) => void }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 py-12">
      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#c41e3a] to-[#9b1a2f] flex items-center justify-center mb-5 shadow-lg shadow-[#c41e3a]/20">
        <FaComments className="w-7 h-7 text-white" />
      </div>
      <h2 className="text-xl font-bold text-white mb-2">
        Start a Conversation
      </h2>
      <p className="text-[#8ba3c7] text-sm text-center max-w-md mb-8">
        Ask about conservative politics, American values, campus free speech, the economy, and more. Responses are grounded in Charlie Kirk's actual speeches, books, and documented positions via a trained knowledge base.
      </p>
      <div className="w-full max-w-lg space-y-2">
        <p className="text-xs font-medium text-[#5b7a9d] uppercase tracking-wider mb-3 text-center">
          Suggested Topics
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {suggestedTopics.map((topic, idx) => (
            <button
              key={idx}
              onClick={() => onSuggestionClick(topic)}
              className="text-left px-4 py-3 rounded-lg bg-[#162544]/80 border border-[#1e3a5f]/60 text-[#c5d5e8] text-sm hover:bg-[#1e3a5f] hover:border-[#c41e3a]/40 hover:text-white transition-all duration-200"
            >
              {topic}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function UserMessage({ message }: { message: ChatMessage }) {
  return (
    <div className="flex justify-end mb-4">
      <div className="flex items-start gap-3 max-w-[80%]">
        <div className="bg-gradient-to-br from-[#1a4b8c] to-[#0f3060] rounded-2xl rounded-tr-sm px-4 py-3 shadow-md">
          <p className="text-sm text-[#d4e3f5] leading-relaxed">{message.content}</p>
          <p className="text-[10px] text-[#6b8db5] mt-1.5 text-right">{message.timestamp}</p>
        </div>
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#1a4b8c] flex items-center justify-center">
          <FaUser className="w-3.5 h-3.5 text-[#8bb8e8]" />
        </div>
      </div>
    </div>
  )
}

function AssistantMessage({ message }: { message: ChatMessage }) {
  const [showSources, setShowSources] = useState(false)

  return (
    <div className="flex justify-start mb-4">
      <div className="flex items-start gap-3 max-w-[80%]">
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-[#c41e3a] to-[#9b1a2f] flex items-center justify-center shadow-md shadow-[#c41e3a]/20">
          <span className="text-white font-bold text-xs">CK</span>
        </div>
        <div className={`rounded-2xl rounded-tl-sm shadow-md overflow-hidden ${message.isError ? 'bg-red-900/40 border border-red-500/40' : 'bg-[#131f35] border border-[#1e3a5f]'}`}>
          {message.topic && !message.isError && (
            <div className="px-4 pt-3 pb-0 flex items-center gap-2">
              <Badge variant="outline" className="border-[#fbbf24]/40 text-[#fbbf24] bg-[#fbbf24]/10 text-[10px] font-medium">
                {message.topic}
              </Badge>
              <Badge variant="outline" className="border-[#4ade80]/30 text-[#4ade80] bg-[#4ade80]/10 text-[9px]">
                <FaDatabase className="w-2 h-2 mr-1 inline" />
                KB-Grounded
              </Badge>
            </div>
          )}
          <div className="px-4 py-3">
            <div className="text-[#c5d5e8]">
              {renderMarkdown(message.content)}
            </div>
          </div>
          {message.stance && !message.isError && (
            <div className="px-4 pb-2 pt-0 border-t border-[#1e3a5f]/60 mt-1 pt-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-[#5b7a9d] uppercase tracking-wider">Stance:</span>
                  <span className="text-[11px] text-[#8ba3c7] font-medium">{message.stance}</span>
                </div>
                <p className="text-[10px] text-[#4a6a8f]">{message.timestamp}</p>
              </div>
            </div>
          )}
          {message.sources && !message.isError && (
            <div className="px-4 pb-3">
              <button
                onClick={() => setShowSources(!showSources)}
                className="flex items-center gap-1.5 text-[10px] text-[#5b7a9d] hover:text-[#8ba3c7] transition-colors"
              >
                <FaBookOpen className="w-2.5 h-2.5" />
                <span className="uppercase tracking-wider font-medium">Sources</span>
                {showSources ? <FaChevronUp className="w-2 h-2" /> : <FaChevronDown className="w-2 h-2" />}
              </button>
              {showSources && (
                <div className="mt-1.5 px-3 py-2 bg-[#0d1829] rounded-lg border border-[#1e3a5f]/40">
                  <p className="text-[11px] text-[#6b8db5] leading-relaxed">{message.sources}</p>
                </div>
              )}
            </div>
          )}
          {(!message.stance || message.isError) && !message.sources && (
            <div className="px-4 pb-2.5">
              <p className="text-[10px] text-[#4a6a8f]">{message.timestamp}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function TypingIndicator() {
  return (
    <div className="flex justify-start mb-4">
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-[#c41e3a] to-[#9b1a2f] flex items-center justify-center">
          <span className="text-white font-bold text-xs">CK</span>
        </div>
        <div className="bg-[#131f35] border border-[#1e3a5f] rounded-2xl rounded-tl-sm px-4 py-3 shadow-md">
          <div className="flex items-center gap-2">
            <Loader2 className="w-3.5 h-3.5 text-[#c41e3a] animate-spin" />
            <span className="text-sm text-[#8ba3c7]">Charlie is thinking...</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ChatArea({ messages, isLoading, scrollRef, suggestedTopics, onSuggestionClick }: ChatAreaProps) {
  const hasMessages = messages.length > 0

  return (
    <div className="flex-1 overflow-hidden">
      <ScrollArea className="h-full">
        <div className="max-w-3xl mx-auto px-4 py-4">
          {!hasMessages && (
            <EmptyState suggestedTopics={suggestedTopics} onSuggestionClick={onSuggestionClick} />
          )}
          {hasMessages && messages.map((msg) => (
            msg.role === 'user'
              ? <UserMessage key={msg.id} message={msg} />
              : <AssistantMessage key={msg.id} message={msg} />
          ))}
          {isLoading && <TypingIndicator />}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>
    </div>
  )
}

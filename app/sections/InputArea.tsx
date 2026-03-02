'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { FaPaperPlane } from 'react-icons/fa'
import { Loader2 } from 'lucide-react'

interface InputAreaProps {
  input: string
  onInputChange: (val: string) => void
  onSend: () => void
  isLoading: boolean
  activeAgentId: string | null
}

export default function InputArea({ input, onInputChange, onSend, isLoading, activeAgentId }: InputAreaProps) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (input.trim() && !isLoading) {
        onSend()
      }
    }
  }

  return (
    <div className="border-t border-[#1e3a5f] bg-[#0a1628]">
      <div className="max-w-3xl mx-auto px-4 py-3">
        {activeAgentId && (
          <div className="flex items-center gap-1.5 mb-2">
            <div className="w-1.5 h-1.5 rounded-full bg-[#c41e3a] animate-pulse" />
            <span className="text-[10px] text-[#5b7a9d]">Agent processing...</span>
          </div>
        )}
        <div className="flex items-end gap-2">
          <div className="flex-1 relative">
            <textarea
              value={input}
              onChange={(e) => onInputChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask Charlie Kirk anything about politics, culture, or American values..."
              disabled={isLoading}
              rows={1}
              className="w-full resize-none rounded-xl bg-[#131f35] border border-[#1e3a5f] text-[#c5d5e8] placeholder-[#4a6a8f] text-sm px-4 py-3 focus:outline-none focus:border-[#c41e3a]/60 focus:ring-1 focus:ring-[#c41e3a]/30 transition-colors disabled:opacity-50"
              style={{ minHeight: '44px', maxHeight: '120px' }}
            />
          </div>
          <Button
            onClick={onSend}
            disabled={!input.trim() || isLoading}
            className="h-[44px] px-4 rounded-xl bg-gradient-to-r from-[#c41e3a] to-[#dc2626] hover:from-[#dc2626] hover:to-[#ef4444] text-white shadow-md shadow-[#c41e3a]/20 disabled:opacity-40 disabled:shadow-none transition-all"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <FaPaperPlane className="w-4 h-4" />
            )}
          </Button>
        </div>
        <p className="text-[10px] text-[#3d5a7a] mt-2 text-center">
          AI persona responses are simulated and for educational/entertainment purposes only.
        </p>
      </div>
    </div>
  )
}

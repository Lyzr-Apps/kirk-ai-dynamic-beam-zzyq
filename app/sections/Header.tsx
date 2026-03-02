'use client'

import React from 'react'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { FaFlag, FaStar, FaDatabase, FaBrain, FaGlobe } from 'react-icons/fa'

interface HeaderProps {
  sampleMode: boolean
  onSampleModeChange: (val: boolean) => void
}

export default function Header({ sampleMode, onSampleModeChange }: HeaderProps) {
  return (
    <header className="relative border-b border-[#1e3a5f] bg-gradient-to-r from-[#0a1628] via-[#0f1d36] to-[#0a1628]">
      <div className="absolute inset-0 bg-gradient-to-r from-[#c41e3a]/5 via-transparent to-[#c41e3a]/5 pointer-events-none" />
      <div className="relative max-w-5xl mx-auto px-4 py-5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-gradient-to-br from-[#c41e3a] to-[#9b1a2f] shadow-lg shadow-[#c41e3a]/20">
            <FaFlag className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-white tracking-tight">
                Charlie Kirk AI
              </h1>
              <FaStar className="w-4 h-4 text-[#fbbf24]" />
            </div>
            <p className="text-sm text-[#8ba3c7] mt-0.5">
              Conservative Commentator &amp; Founder of Turning Point USA
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="border-[#c41e3a]/40 text-[#c41e3a] bg-[#c41e3a]/10 text-xs font-medium hidden sm:inline-flex">
            TPUSA
          </Badge>
          <Badge variant="outline" className="border-[#4ade80]/40 text-[#4ade80] bg-[#4ade80]/10 text-[10px] font-medium hidden sm:inline-flex gap-1">
            <FaDatabase className="w-2.5 h-2.5" />
            Knowledge Base
          </Badge>
          <Badge variant="outline" className="border-[#818cf8]/40 text-[#818cf8] bg-[#818cf8]/10 text-[10px] font-medium hidden sm:inline-flex gap-1">
            <FaBrain className="w-2.5 h-2.5" />
            o4-mini
          </Badge>
          <Badge variant="outline" className="border-[#38bdf8]/40 text-[#38bdf8] bg-[#38bdf8]/10 text-[10px] font-medium hidden sm:inline-flex gap-1">
            <FaGlobe className="w-2.5 h-2.5" />
            Web Access
          </Badge>
          <div className="flex items-center gap-2">
            <Switch
              id="sample-toggle"
              checked={sampleMode}
              onCheckedChange={onSampleModeChange}
              className="data-[state=checked]:bg-[#c41e3a]"
            />
            <Label htmlFor="sample-toggle" className="text-xs text-[#8ba3c7] cursor-pointer whitespace-nowrap">
              Sample Data
            </Label>
          </div>
        </div>
      </div>
    </header>
  )
}

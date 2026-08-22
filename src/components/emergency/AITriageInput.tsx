'use client'

import React, { useState } from 'react'
import { Brain, Sparkles } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/Button'
import { classifyTriage, getSeverityColor } from '@/lib/ai/triage'
import { TriageResult } from '@/types'

interface AITriageInputProps {
  onTriageResult: (result: TriageResult) => void
}

export const AITriageInput: React.FC<AITriageInputProps> = ({ onTriageResult }) => {
  const [symptoms, setSymptoms] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<TriageResult | null>(null)

  const handleAnalyze = async () => {
    if (!symptoms.trim()) return

    setLoading(true)
    try {
      const triageResult = await classifyTriage(symptoms)
      setResult(triageResult)
      onTriageResult(triageResult)

      const severityMessages = {
        CRITICAL: '🚨 Critical severity detected - Immediate attention required!',
        URGENT: '⚡ Urgent condition detected - Fast attention needed!',
        STANDARD: '✓ Standard severity - Non-life-threatening condition',
      }

      alert(severityMessages[triageResult.severity])
    } catch (error) {
      console.error('Triage analysis failed:', error)
      alert('Failed to analyze symptoms. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const severityColors = result ? getSeverityColor(result.severity) : null

  return (
    <GlassCard className="p-4">
      <div className="flex items-center gap-2 mb-3">
        <Brain className="w-5 h-5 text-purple-400" />
        <h3 className="text-lg font-semibold text-white">AI Medical Triage</h3>
      </div>

      <textarea
        value={symptoms}
        onChange={(e) => setSymptoms(e.target.value)}
        placeholder="Describe the patient's symptoms..."
        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white placeholder-white/40 resize-none focus:outline-none focus:ring-2 focus:ring-purple-500/50"
        rows={3}
        disabled={loading}
      />

      <Button
        onClick={handleAnalyze}
        loading={loading}
        icon={Sparkles}
        className="w-full mt-3"
        variant="primary"
      >
        Analyze Symptoms
      </Button>

      {result && severityColors && (
        <div className="mt-4 space-y-3">
          <div
            className={`flex items-center gap-2 px-4 py-3 rounded-xl ${severityColors.bg}/20 border ${severityColors.border}/30`}
          >
            <span className="text-2xl">{severityColors.icon}</span>
            <span className={`font-bold text-lg ${severityColors.text}`}>
              {result.severity}
            </span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-white/60">Confidence:</span>
            <span className="text-white font-medium">
              {(result.confidence * 100).toFixed(0)}%
            </span>
          </div>

          {result.reasoning && (
            <p className="text-sm text-white/60 italic">{result.reasoning}</p>
          )}
        </div>
      )}
    </GlassCard>
  )
}

'use client'

import React from 'react'

interface VoiceSOSIndicatorProps {
  isListening: boolean
  onToggle: () => void
  detectedKeyword: string | null
  countdown: number
  onCancel: () => void
}

export const VoiceSOSIndicator: React.FC<VoiceSOSIndicatorProps> = ({
  isListening,
  onToggle,
  detectedKeyword,
  countdown,
  onCancel,
}) => {
  return (
    <div className="fixed bottom-4 right-4 z-40">
      {/* Main Toggle Button */}
      <button
        onClick={onToggle}
        className={`min-w-[100px] min-h-[100px] rounded-full flex flex-col items-center justify-center gap-2 transition-all duration-200 ${
          isListening
            ? 'bg-red-600 shadow-[0_0_40px_rgba(220,38,38,0.5)] animate-pulse'
            : 'bg-slate-700 hover:bg-slate-600'
        }`}
      >
        <span className="text-5xl">{isListening ? '🎤' : '🎤'}</span>
        <span className="text-base font-bold text-white">
          {isListening ? 'Listening...' : 'Voice SOS'}
        </span>
      </button>

      {/* Detection Alert Overlay */}
      {detectedKeyword && (
        <div className="fixed inset-0 z-50 bg-red-900/95 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-3xl max-w-md w-full p-8 border-4 border-red-500 text-center animate-pulse">
            {/* Alert Icon */}
            <div className="text-8xl mb-6">🚨</div>
            
            {/* Detected Keyword */}
            <p className="text-3xl font-bold text-red-400 mb-4">
              Detected: &quot;{detectedKeyword}&quot;
            </p>

            {/* Countdown */}
            <div className="mb-8">
              <p className="text-2xl text-white mb-2">Emergency will be triggered in:</p>
              <p className="text-6xl font-bold text-red-500 animate-bounce">
                {countdown}
              </p>
            </div>

            {/* Cancel Button */}
            <button
              onClick={onCancel}
              className="w-full min-h-[100px] bg-green-600 hover:bg-green-700 text-white text-3xl font-bold rounded-2xl transition-colors border-4 border-green-400"
            >
              IT&apos;S OK - CANCEL
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

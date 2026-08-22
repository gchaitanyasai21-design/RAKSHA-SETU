'use client'

import { useState, useEffect, useRef } from 'react'

interface UseSpeechRecognitionReturn {
  isListening: boolean
  transcript: string
  startListening: () => void
  stopListening: () => void
  isSupported: boolean
  detectedKeyword: string | null
}

const DISTRESS_KEYWORDS_ENGLISH = [
  'help',
  'emergency',
  'doctor',
  'falling',
  'pain',
  'hurt',
  'attack',
  'accident',
  'fire',
  'please help',
]

const DISTRESS_KEYWORDS_HINDI = [
  'bachao',
  'madad',
  'doctor',
  'dard',
  'khoon',
  'aag',
  'police',
  'ambulance',
]

export const useSpeechRecognition = (): UseSpeechRecognitionReturn => {
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [detectedKeyword, setDetectedKeyword] = useState<string | null>(null)
  const [isSupported, setIsSupported] = useState(false)
  
  const recognitionRef = useRef<any>(null)
  const keywordResetTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      
      if (SpeechRecognition) {
        setIsSupported(true)
        recognitionRef.current = new SpeechRecognition()
        recognitionRef.current.continuous = true
        recognitionRef.current.interimResults = true
        recognitionRef.current.lang = 'en-IN'

        recognitionRef.current.onresult = (event: any) => {
          let finalTranscript = ''
          let interimTranscript = ''

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcriptText = event.results[i][0].transcript
            if (event.results[i].isFinal) {
              finalTranscript += transcriptText
            } else {
              interimTranscript += transcriptText
            }
          }

          const combinedTranscript = (finalTranscript + interimTranscript).toLowerCase()
          setTranscript(combinedTranscript)

          const allKeywords = [...DISTRESS_KEYWORDS_ENGLISH, ...DISTRESS_KEYWORDS_HINDI]
          const foundKeyword = allKeywords.find(keyword => 
            combinedTranscript.includes(keyword.toLowerCase())
          )

          if (foundKeyword) {
            setDetectedKeyword(foundKeyword)
            
            if (keywordResetTimeoutRef.current) {
              clearTimeout(keywordResetTimeoutRef.current)
            }
            
            keywordResetTimeoutRef.current = setTimeout(() => {
              setDetectedKeyword(null)
            }, 5000)
          }
        }

        recognitionRef.current.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error)
          if (event.error === 'not-allowed') {
            setIsListening(false)
          }
        }

        recognitionRef.current.onend = () => {
          if (isListening) {
            recognitionRef.current.start()
          }
        }
      }
    }

    return () => {
      if (keywordResetTimeoutRef.current) {
        clearTimeout(keywordResetTimeoutRef.current)
      }
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
    }
  }, [isListening])

  const startListening = () => {
    if (recognitionRef.current && isSupported) {
      try {
        recognitionRef.current.start()
        setIsListening(true)
        setTranscript('')
        setDetectedKeyword(null)
      } catch (error) {
        console.error('Error starting speech recognition:', error)
      }
    }
  }

  const stopListening = () => {
    if (recognitionRef.current && isSupported) {
      try {
        recognitionRef.current.stop()
        setIsListening(false)
      } catch (error) {
        console.error('Error stopping speech recognition:', error)
      }
    }
  }

  return {
    isListening,
    transcript,
    startListening,
    stopListening,
    isSupported,
    detectedKeyword,
  }
}

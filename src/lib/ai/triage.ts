import { Severity, TriageResult } from '@/types'

const CRITICAL_KEYWORDS = [
  'heart attack',
  'not breathing',
  'unconscious',
  'severe bleeding',
  'stroke',
  'cardiac',
  'choking',
  'anaphylaxis',
  'seizure',
  'chest pain severe',
  'head injury',
  'gunshot',
  'stabbing',
  'drowning',
  'poisoning',
]

const URGENT_KEYWORDS = [
  'fracture',
  'broken bone',
  'moderate bleeding',
  'burn',
  'chest pain',
  'high fever',
  'difficulty breathing',
  'allergic',
  'abdominal pain',
  'fall from height',
  'accident',
  'vomiting blood',
  'concussion',
]

export async function classifyTriage(symptoms: string): Promise<TriageResult> {
  const apiKey = typeof process !== 'undefined' 
    ? process.env?.NEXT_PUBLIC_GEMINI_API_KEY || null
    : null

  if (apiKey) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `You are an emergency medical triage AI. Analyze these symptoms and classify severity. Respond with ONLY a JSON object: {severity: 'CRITICAL'|'URGENT'|'STANDARD', confidence: 0.0-1.0, reasoning: 'brief explanation'}
CRITICAL: Life-threatening (cardiac arrest, severe bleeding, not breathing, stroke, unconscious, anaphylaxis)
URGENT: Needs fast attention (fractures, moderate bleeding, chest pain, high fever, allergic reactions, burns)
STANDARD: Non-life-threatening (minor cuts, mild pain, cold/flu, sprains, minor bruises)
Patient symptoms: ${symptoms}`,
                  },
                ],
              },
            ],
          }),
        }
      )

      if (!response.ok) {
        throw new Error('Gemini API request failed')
      }

      const data = await response.json()
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || ''

      const jsonMatch = text.match(/\{[^}]+\}/)
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0])
        return {
          severity: parsed.severity as Severity,
          confidence: parsed.confidence || 0.8,
          reasoning: parsed.reasoning || '',
        }
      }
    } catch (error) {
      console.error('Gemini API error, falling back to keyword classifier:', error)
    }
  }

  return classifyByKeywords(symptoms)
}

function classifyByKeywords(symptoms: string): TriageResult {
  const lowerSymptoms = symptoms.toLowerCase()

  for (const keyword of CRITICAL_KEYWORDS) {
    if (lowerSymptoms.includes(keyword)) {
      return {
        severity: 'CRITICAL',
        confidence: 0.8,
        reasoning: `Detected critical keyword: "${keyword}"`,
      }
    }
  }

  for (const keyword of URGENT_KEYWORDS) {
    if (lowerSymptoms.includes(keyword)) {
      return {
        severity: 'URGENT',
        confidence: 0.8,
        reasoning: `Detected urgent keyword: "${keyword}"`,
      }
    }
  }

  return {
    severity: 'STANDARD',
    confidence: 0.7,
    reasoning: 'No critical or urgent keywords detected',
  }
}

export function getSeverityColor(severity: Severity): {
  bg: string
  text: string
  border: string
  icon: string
} {
  switch (severity) {
    case 'CRITICAL':
      return {
        bg: 'bg-red-500',
        text: 'text-red-500',
        border: 'border-red-500',
        icon: '⚠️',
      }
    case 'URGENT':
      return {
        bg: 'bg-amber-500',
        text: 'text-amber-500',
        border: 'border-amber-500',
        icon: '⚡',
      }
    case 'STANDARD':
      return {
        bg: 'bg-green-500',
        text: 'text-green-500',
        border: 'border-green-500',
        icon: '✓',
      }
  }
}

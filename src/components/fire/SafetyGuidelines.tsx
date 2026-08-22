'use client'

import { useState } from 'react'
import { ChevronDown, ChevronUp, Flame, Door, Stairs, Mask, Droplet, Phone, Ban } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'

interface Guideline {
  id: string
  icon: React.ElementType
  emoji: string
  title: string
  description: string
  details: string[]
  color: string
}

const guidelines: Guideline[] = [
  {
    id: 'get-out',
    icon: Flame,
    emoji: '🔥',
    title: 'GET OUT IMMEDIATELY',
    description: 'Leave the building as soon as possible. Don\'t stop to collect belongings.',
    details: [
      'Every second counts in a fire.',
      'Do not delay for any material possessions.',
      'Evacuate immediately when you hear the alarm or smell smoke.',
      'Use the nearest safe exit.',
    ],
    color: 'border-red-500',
  },
  {
    id: 'close-doors',
    icon: Door,
    emoji: '🚪',
    title: 'CLOSE DOORS BEHIND YOU',
    description: 'Closed doors slow the spread of fire and smoke.',
    details: [
      'Close doors as you exit rooms.',
      'This creates barriers that slow fire progression.',
      'It helps contain the fire to one area.',
      'Remember: doors can be life-saving barriers.',
    ],
    color: 'border-orange-500',
  },
  {
    id: 'use-stairs',
    icon: Stairs,
    emoji: '🪜',
    title: 'USE STAIRS, NEVER ELEVATORS',
    description: 'Elevators can malfunction during fires. Always use the staircase.',
    details: [
      'Elevators may become trapped or fail.',
      'Stairwells are designed as safe evacuation routes.',
      'Use designated emergency stairwells.',
      'Never use elevators during a fire alarm.',
    ],
    color: 'border-amber-500',
  },
  {
    id: 'stay-low',
    icon: Mask,
    emoji: '😷',
    title: 'STAY LOW IN SMOKE',
    description: 'Smoke rises. Crawl on the floor where air is cleaner.',
    details: [
      'Smoke and toxic gases rise to the ceiling.',
      'The safest air is near the floor.',
      'Crawl on your hands and knees if necessary.',
      'Keep your head as low as possible.',
    ],
    color: 'border-yellow-500',
  },
  {
    id: 'cover-nose',
    icon: Droplet,
    emoji: '🧣',
    title: 'COVER YOUR NOSE',
    description: 'Use a wet cloth to cover your nose and mouth to filter smoke.',
    details: [
      'Wet a cloth with water if available.',
      'Cover your nose and mouth completely.',
      'This filters out some smoke particles.',
      'It can provide temporary protection.',
    ],
    color: 'border-green-500',
  },
  {
    id: 'stop-drop-roll',
    icon: Flame,
    emoji: '🔥',
    title: 'STOP, DROP, AND ROLL',
    description: 'If your clothes catch fire: stop moving, drop to the ground, cover your face, and roll.',
    details: [
      'STOP: Do not run - this fans the flames.',
      'DROP: Get down on the ground immediately.',
      'ROLL: Roll back and forth to smother the flames.',
      'Cover your face to protect from burns.',
    ],
    color: 'border-blue-500',
  },
  {
    id: 'call-101',
    icon: Phone,
    emoji: '📞',
    title: 'CALL 101',
    description: 'Alert the fire department immediately. Give your exact location.',
    details: [
      'Call 101 as soon as you are safe.',
      'Provide clear address and landmark.',
      'Mention if people are trapped inside.',
      'Stay on the line until told to hang up.',
    ],
    color: 'border-indigo-500',
  },
  {
    id: 'dont-reenter',
    icon: Ban,
    emoji: '🚫',
    title: 'DON\'T RE-ENTER',
    description: 'Never go back into a burning building. Wait for firefighters.',
    details: [
      'Once outside, stay outside.',
      'Do not go back for any reason.',
      'Firefighters are trained for rescue.',
      'Inform firefighters if anyone is trapped.',
    ],
    color: 'border-purple-500',
  },
]

export const SafetyGuidelines: React.FC = () => {
  const [expandedGuidelines, setExpandedGuidelines] = useState<Set<string>>(new Set())

  const toggleGuideline = (id: string) => {
    const newExpanded = new Set(expandedGuidelines)
    if (newExpanded.has(id)) {
      newExpanded.delete(id)
    } else {
      newExpanded.add(id)
    }
    setExpandedGuidelines(newExpanded)
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-slate-50 mb-4">Fire Safety Guidelines</h3>
      {guidelines.map((guideline) => {
        const Icon = guideline.icon
        const isExpanded = expandedGuidelines.has(guideline.id)

        return (
          <GlassCard
            key={guideline.id}
            className={`border-l-4 ${guideline.color}`}
          >
            <button
              onClick={() => toggleGuideline(guideline.id)}
              className="w-full text-left"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-2xl">{guideline.emoji}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-slate-200">{guideline.title}</h4>
                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5 text-slate-400 flex-shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-slate-400 flex-shrink-0" />
                    )}
                  </div>
                  <p className="text-sm text-slate-400 mt-1">{guideline.description}</p>
                </div>
              </div>
            </button>

            {isExpanded && (
              <div className="mt-4 pt-4 border-t border-white/10">
                <ul className="space-y-2">
                  {guideline.details.map((detail, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm text-slate-300">
                      <div className="w-1.5 h-1.5 rounded-full bg-orange-400 mt-2 flex-shrink-0" />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </GlassCard>
        )
      })}
    </div>
  )
}

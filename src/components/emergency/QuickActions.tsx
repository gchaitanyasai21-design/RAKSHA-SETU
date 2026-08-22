'use client'

import React from 'react'
import { Phone, Shield, Flame } from 'lucide-react'
import { Button } from '@/components/ui/Button'

export const QuickActions: React.FC = () => {
  return (
    <div className="space-y-2">
      <a href="tel:108" className="block">
        <Button
          variant="danger"
          fullWidth
          icon={Phone}
          className="w-full"
        >
          Call 108 - Ambulance
        </Button>
      </a>

      <a href="tel:100" className="block">
        <Button
          variant="outline"
          fullWidth
          icon={Shield}
          className="w-full"
        >
          Call 100 - Police
        </Button>
      </a>

      <a href="tel:101" className="block">
        <Button
          variant="outline"
          fullWidth
          icon={Flame}
          className="w-full"
        >
          Call 101 - Fire
        </Button>
      </a>
    </div>
  )
}

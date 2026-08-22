'use client'

import { useState, useEffect } from 'react'
import { Flame, User, Door, Navigation, RefreshCw, AlertTriangle } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { createBuildingGrid, findEvacuationPath, getEvacuationInstructions, getDirectionArrow, GridCell } from '@/lib/ai/evacuation'

interface EvacuationPathProps {
  fireLocation?: [number, number]
}

export const EvacuationPath: React.FC<EvacuationPathProps> = ({ fireLocation }) => {
  const [grid, setGrid] = useState<GridCell[][]>([])
  const [personPosition, setPersonPosition] = useState<[number, number]>([5, 5])
  const [firePosition, setFirePosition] = useState<[number, number]>(fireLocation || [2, 3])
  const [evacuationPath, setEvacuationPath] = useState<[number, number][]>([])
  const [instructions, setInstructions] = useState<string[]>([])
  const [pathFound, setPathFound] = useState(false)
  const [interactionMode, setInteractionMode] = useState<'none' | 'setFire' | 'setPerson'>('none')
  const rows = 10
  const cols = 10

  const calculatePath = () => {
    const newGrid = createBuildingGrid(rows, cols, firePosition[0], firePosition[1], 2)
    setGrid(newGrid)

    const result = findEvacuationPath(newGrid, personPosition[0], personPosition[1])
    setEvacuationPath(result.path)
    setPathFound(result.exitFound)

    if (result.exitFound) {
      const newInstructions = getEvacuationInstructions(result.path)
      setInstructions(newInstructions)
    } else {
      setInstructions(['⚠️ No safe evacuation path found! Wait for rescue.'])
    }
  }

  useEffect(() => {
    calculatePath()
  }, [firePosition, personPosition])

  const handleCellClick = (row: number, col: number) => {
    if (interactionMode === 'setFire') {
      setFirePosition([row, col])
    } else if (interactionMode === 'setPerson') {
      setPersonPosition([row, col])
    }
  }

  const handleReset = () => {
    setFirePosition([2, 3])
    setPersonPosition([5, 5])
    setInteractionMode('none')
  }

  const getCellContent = (cell: GridCell) => {
    if (cell.isFireZone) {
      return <Flame className="w-5 h-5 text-red-500" />
    }
    if (cell.row === personPosition[0] && cell.col === personPosition[1]) {
      return <User className="w-5 h-5 text-blue-500" />
    }
    if (cell.isExit) {
      return <Door className="w-5 h-5 text-emerald-400" />
    }
    if (evacuationPath.some(([r, c]) => r === cell.row && c === cell.col)) {
      const pathIndex = evacuationPath.findIndex(([r, c]) => r === cell.row && c === cell.col)
      if (pathIndex < evacuationPath.length - 1) {
        const nextCell = evacuationPath[pathIndex + 1]
        const arrow = getDirectionArrow(cell.row, cell.col, nextCell[0], nextCell[1])
        return <span className="text-green-400 text-sm">{arrow}</span>
      }
    }
    return null
  }

  const getCellClassName = (cell: GridCell) => {
    let baseClass = 'w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center transition-all duration-300 cursor-pointer hover:scale-110 border border-white/5'
    
    if (cell.isFireZone) {
      return `${baseClass} bg-red-600/30 border-red-500/50`
    }
    if (cell.row === personPosition[0] && cell.col === personPosition[1]) {
      return `${baseClass} bg-blue-600/30 border-blue-500/50`
    }
    if (cell.isExit) {
      return `${baseClass} bg-emerald-500/30 border-emerald-500/50`
    }
    if (evacuationPath.some(([r, c]) => r === cell.row && c === cell.col)) {
      return `${baseClass} bg-green-500/30 border-green-500/50`
    }
    if (cell.isBlocked) {
      return `${baseClass} bg-slate-700/50 border-slate-600/50`
    }
    return `${baseClass} bg-white/5 hover:bg-white/10`
  }

  return (
    <div className="space-y-6">
      <GlassCard>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Navigation className="w-6 h-6 text-orange-500" />
            <h3 className="text-lg font-semibold text-slate-50">Evacuation Path Finder</h3>
          </div>
          <div className="flex gap-2">
            <Button
              variant={interactionMode === 'setFire' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setInteractionMode(interactionMode === 'setFire' ? 'none' : 'setFire')}
            >
              Set Fire
            </Button>
            <Button
              variant={interactionMode === 'setPerson' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setInteractionMode(interactionMode === 'setPerson' ? 'none' : 'setPerson')}
            >
              Set Position
            </Button>
            <Button variant="ghost" size="sm" icon={RefreshCw} onClick={handleReset}>
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Grid Visualization */}
        <div className="mb-4">
          <div 
            className="grid gap-1 justify-center"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
          >
            {grid.map((row, rowIndex) =>
              row.map((cell, colIndex) => (
                <div
                  key={`${rowIndex}-${colIndex}`}
                  className={getCellClassName(cell)}
                  onClick={() => handleCellClick(rowIndex, colIndex)}
                  title={`Cell (${rowIndex}, ${colIndex})`}
                >
                  {getCellContent(cell)}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-1">
            <div className="w-4 h-4 rounded bg-red-600/30 border border-red-500/50" />
            <span>Fire Zone</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-4 h-4 rounded bg-blue-600/30 border border-blue-500/50" />
            <span>Your Position</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-4 h-4 rounded bg-green-500/30 border border-green-500/50" />
            <span>Evacuation Path</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-4 h-4 rounded bg-emerald-500/30 border border-emerald-500/50" />
            <span>Exit</span>
          </div>
        </div>

        {/* Interaction Mode Indicator */}
        {interactionMode !== 'none' && (
          <div className="mt-4 p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg">
            <p className="text-sm text-amber-300">
              {interactionMode === 'setFire' 
                ? '🔥 Click on the grid to set fire location' 
                : '🧑 Click on the grid to set your position'}
            </p>
          </div>
        )}
      </GlassCard>

      {/* Instructions Panel */}
      <GlassCard>
        <h4 className="font-semibold text-slate-200 mb-3">
          {pathFound ? 'Evacuation Instructions' : 'Evacuation Status'}
        </h4>
        {pathFound ? (
          <ol className="space-y-2">
            {instructions.map((instruction, index) => (
              <li key={index} className="flex items-start gap-2 text-sm text-slate-300">
                <span className="text-orange-400 font-bold">{index + 1}.</span>
                <span>{instruction}</span>
              </li>
            ))}
          </ol>
        ) : (
          <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-red-200">No Safe Path Found</p>
              <p className="text-sm text-red-300/80 mt-1">
                The fire has blocked all exits. Stay calm, find a safe room, close the door, 
                and signal for help from a window. Call 101 immediately.
              </p>
            </div>
          </div>
        )}
      </GlassCard>

      {/* Path Statistics */}
      {pathFound && evacuationPath.length > 0 && (
        <GlassCard>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Path Length</p>
              <p className="text-2xl font-bold text-slate-200">{evacuationPath.length} steps</p>
            </div>
            <div>
              <p className="text-sm text-slate-400">Status</p>
              <Badge variant="success" size="lg">Safe Route Found</Badge>
            </div>
          </div>
        </GlassCard>
      )}
    </div>
  )
}

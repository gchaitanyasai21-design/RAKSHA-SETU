export interface GridCell {
  row: number
  col: number
  isBlocked: boolean
  isExit: boolean
  isFireZone: boolean
  isSafe: boolean
}

export interface EvacuationResult {
  path: [number, number][]
  exitFound: boolean
}

/**
 * Create a building grid for evacuation simulation
 * Marks fire zones, exits, and safe areas
 */
export function createBuildingGrid(
  rows: number = 10,
  cols: number = 10,
  fireRow: number,
  fireCol: number,
  fireRadius: number = 2
): GridCell[][] {
  const grid: GridCell[][] = []

  for (let row = 0; row < rows; row++) {
    grid[row] = []
    for (let col = 0; col < cols; col++) {
      const distanceFromFire = Math.sqrt(
        Math.pow(row - fireRow, 2) + Math.pow(col - fireCol, 2)
      )

      const isFireZone = distanceFromFire <= fireRadius
      const isExit = row === 0 || row === rows - 1 || col === 0 || col === cols - 1
      const isSafe = !isFireZone && !isExit

      grid[row][col] = {
        row,
        col,
        isBlocked: isFireZone,
        isExit,
        isFireZone,
        isSafe,
      }
    }
  }

  return grid
}

/**
 * Find evacuation path using BFS (Breadth-First Search)
 * Returns the shortest path to the nearest exit
 */
export function findEvacuationPath(
  grid: GridCell[][],
  startRow: number,
  startCol: number
): EvacuationResult {
  const rows = grid.length
  const cols = grid[0].length

  // Validate start position
  if (startRow < 0 || startRow >= rows || startCol < 0 || startCol >= cols) {
    return { path: [], exitFound: false }
  }

  const startCell = grid[startRow][startCol]
  if (startCell.isBlocked || startCell.isFireZone) {
    return { path: [], exitFound: false }
  }

  // BFS
  const queue: [number, number][] = [[startRow, startCol]]
  const visited = new Set<string>()
  const parent: Map<string, [number, number] | null> = new Map()

  visited.add(`${startRow},${startCol}`)
  parent.set(`${startRow},${startCol}`, null)

  const directions = [
    [-1, 0], // up
    [1, 0],  // down
    [0, -1], // left
    [0, 1],  // right
  ]

  let exitCell: [number, number] | null = null

  while (queue.length > 0) {
    const [currentRow, currentCol] = queue.shift()!

    // Check if current cell is an exit
    if (grid[currentRow][currentCol].isExit) {
      exitCell = [currentRow, currentCol]
      break
    }

    // Explore neighbors
    for (const [dr, dc] of directions) {
      const newRow = currentRow + dr
      const newCol = currentCol + dc

      if (
        newRow >= 0 &&
        newRow < rows &&
        newCol >= 0 &&
        newCol < cols &&
        !visited.has(`${newRow},${newCol}`)
      ) {
        const neighborCell = grid[newRow][newCol]

        if (!neighborCell.isBlocked && !neighborCell.isFireZone) {
          visited.add(`${newRow},${newCol}`)
          parent.set(`${newRow},${newCol}`, [currentRow, currentCol])
          queue.push([newRow, newCol])
        }
      }
    }
  }

  // If no exit found
  if (!exitCell) {
    return { path: [], exitFound: false }
  }

  // Backtrack to build path
  const path: [number, number][] = []
  let current: [number, number] | null = exitCell

  while (current !== null) {
    path.unshift(current)
    const key = `${current[0]},${current[1]}`
    current = parent.get(key) || null
  }

  return { path, exitFound: true }
}

/**
 * Convert evacuation path to human-readable instructions
 */
export function getEvacuationInstructions(path: [number, number][]): string[] {
  if (path.length < 2) {
    return []
  }

  const instructions: string[] = []

  // Add safety reminder at the start
  instructions.push('🚨 Stay low and cover your mouth with a wet cloth')

  for (let i = 0; i < path.length - 1; i++) {
    const [fromRow, fromCol] = path[i]
    const [toRow, toCol] = path[i + 1]

    const rowDiff = toRow - fromRow
    const colDiff = toCol - fromCol

    let direction = ''

    if (rowDiff === -1 && colDiff === 0) {
      direction = 'Move North'
    } else if (rowDiff === 1 && colDiff === 0) {
      direction = 'Move South'
    } else if (rowDiff === 0 && colDiff === -1) {
      direction = 'Move West'
    } else if (rowDiff === 0 && colDiff === 1) {
      direction = 'Move East'
    } else {
      // Diagonal movement (shouldn't happen with our BFS, but handle it)
      if (rowDiff < 0) direction += 'North'
      if (rowDiff > 0) direction += 'South'
      if (colDiff < 0) direction += 'West'
      if (colDiff > 0) direction += 'East'
      direction = `Move ${direction}`
    }

    instructions.push(`${i + 1}. ${direction}`)
  }

  // Add final instructions
  instructions.push(`🚪 ${path.length}. Exit the building immediately`)
  instructions.push('📞 Call 101 once you are safe outside')

  return instructions
}

/**
 * Get direction arrow icon based on movement
 */
export function getDirectionArrow(fromRow: number, fromCol: number, toRow: number, toCol: number): string {
  const rowDiff = toRow - fromRow
  const colDiff = toCol - fromCol

  if (rowDiff === -1 && colDiff === 0) return '⬆️'
  if (rowDiff === 1 && colDiff === 0) return '⬇️'
  if (rowDiff === 0 && colDiff === -1) return '⬅️'
  if (rowDiff === 0 && colDiff === 1) return '➡️'
  return '↗️'
}

/**
 * Calculate distance between two grid cells
 */
export function getGridDistance(row1: number, col1: number, row2: number, col2: number): number {
  return Math.sqrt(Math.pow(row2 - row1, 2) + Math.pow(col2 - col1, 2))
}

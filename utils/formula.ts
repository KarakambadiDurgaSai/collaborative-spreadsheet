export function evaluateFormula(
  formula: string,
  cells: Record<string, any>
) {
  try {
    let expression = formula.substring(1).toUpperCase()

    // SUM range support
    const sumMatch = expression.match(/SUM\((.*?)\)/)

    if (sumMatch) {
      const [start, end] = sumMatch[1].split(":")

      const startCol = start.charCodeAt(0) - 65
      const startRow = parseInt(start.slice(1)) - 1

      const endCol = end.charCodeAt(0) - 65
      const endRow = parseInt(end.slice(1)) - 1

      let total = 0

      for (let r = startRow; r <= endRow; r++) {
        for (let c = startCol; c <= endCol; c++) {
          const key = `${r}-${c}`
          const value = parseFloat(cells[key]?.value || "0")
          total += value
        }
      }

      return total
    }

    // Replace cell references
    expression = expression.replace(/[A-Z][0-9]+/g, (ref) => {
      const col = ref.charCodeAt(0) - 65
      const row = parseInt(ref.slice(1)) - 1
      const key = `${row}-${col}`
      return cells[key]?.value || "0"
    })

    return eval(expression)
  } catch {
    return "ERROR"
  }
}
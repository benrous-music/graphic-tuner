export const inTuneTolerance = 0.05

export const GRADIENT = [
  { r: 0,   g: 96,  b: 199, position: 0.00 }, // blue
  { r: 0,   g: 255, b: 242, position: 0.50 - 1.2 * inTuneTolerance }, // teal
  { r: 0,   g: 255, b: 47,  position: 0.50 }, // green
  { r: 242, g: 255, b: 0,   position: 0.50 + 1.2 * inTuneTolerance }, // yellow
  { r: 255, g: 47,  b: 47,  position: 1.00 }, // red
]

interface Color {
  r: number, g: number, b: number
}

function interpolateColors(c1: Color, c2: Color, factor: number) {
  let result = structuredClone(c1)
  
  for (let component of Object.keys(c1) as (keyof Color)[]) {
    result[component] = result[component] + factor * (c2[component] - c1[component])
  }

  return result
}



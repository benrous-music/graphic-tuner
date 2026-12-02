import { intonation } from "@/app/App";
import config from "../../config.json";
import * as math from "../math";
import { GRADIENT } from "../setup";


const pf = config.visualizer.pitchFrame

const newPitchRatio = 1.4 
const numPrevValues = 4

export function StaticPitchFrame(props: {
  pitches:         number[],
  viewHeightRatio: number,
  vboxHeightRatio: number
}) {
  const int2c      = (freq: number) => intonation.intervalToCents(intonation.A, freq)
  const VBOX_H     = props.vboxHeightRatio * pf.VBOX_W * innerHeight / innerWidth // 0.45 * innerHeight
  const centsFloor = int2c(Math.min(...props.pitches.filter(pitch => pitch > 0))) - 200
  const centsCeil  = int2c(Math.max(...props.pitches)) + 200

  const calculateYFromCents = (cents: number) => {
    const yValue = ((cents - centsFloor) / (centsCeil - centsFloor)) * (-1 * VBOX_H) + VBOX_H
    return Number.isNaN(yValue) ? -1 : yValue
  }
  const calculateYFromFreq = (freq: number) => { return calculateYFromCents(int2c(freq)) }


  const getPointsFromYValues = (yValues: number[]) => {
    const points = yValues
      .map((value, ix) => {
        let prevPitches = []

        for (let i = -2; i > -2 - numPrevValues; --i) {
          const cur  = props.pitches.at(-1)
          const prev = props.pitches.at(i)
          if (cur == undefined || prev === undefined) {
            prevPitches.push(-1)
            continue
          }
          const testRatio = Math.max(cur / prev, prev / cur)
          prevPitches.push(testRatio > newPitchRatio ? -1 : prev)
        }

        const shouldLiftPen = value === -1 || !prevPitches.every(val => val !== -1)

        return shouldLiftPen ? 'M ' : `${pf.READING_INCREMENT * ix + pf.PITCH_LINE_DIMS.xOffset} ${value}`

      })
      .join(' ')
    
    return `${points.charAt(0) !== 'M' ? 'M' : ''}${points}`
  }

  const getPointsFromPitches = (pitches: number[]) => {
    const yVals = pitches.map(pitch => calculateYFromFreq(pitch))
    return getPointsFromYValues(yVals)
  }

  const path = getPointsFromPitches(props.pitches)


  return (
    <svg width="100%" viewBox={`0 0 ${pf.VBOX_W} ${VBOX_H}`} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="GradientWindow" gradientTransform="rotate(90)">
          {
            GRADIENT.map((stop, ix) => (
              <stop
                key       = {ix}
                offset    = {`${stop.position * 100}%`}
                stopColor = {`rgb(${stop.r}, ${stop.g}, ${stop.b})`}
              />
            ))
          }
        </linearGradient>
      </defs>

      <g>
        {
          math.range(pf.WINDOW_MIN_CENTS, pf.WINDOW_MAX_CENTS, pf.CENTS_INCREMENT)
            .map((cents, ix) => {
              const yValue = calculateYFromCents(cents) - 0.1
              const freq   = intonation.centsToInterval(intonation.A, cents)
              const pitch  = intonation.calculateIntonation(freq)

              return (
                <g key={ix}>
                  <text
                    x         = {pf.PITCH_LABEL_DIMS.startOffset}
                    y         = {yValue + pf.PITCH_LABEL_DIMS.yOffset}
                    fontSize  = {pf.PITCH_LABEL_DIMS.fontSize}
                    fontStyle = "italic"
                    fill      = {config.theme.pitchTextColor}
                  >
                    {pitch.pitchClass}{pitch.octave}
                  </text>
                  <rect
                    x      = {pf.PITCH_LINE_DIMS.xOffset}
                    y      = {yValue}
                    width  = {pf.VBOX_W - pf.PITCH_LINE_DIMS.xOffset}
                    height = {pf.PITCH_LINE_DIMS.width}
                    fill   = {config.theme.borderColor}
                  />
                </g>
              )
            })
        }
      </g>

      <g>
        <g mask="url(#pitch-line)">
          {
            math.range(pf.WINDOW_MIN_CENTS + pf.CENTS_INCREMENT / 2, pf.WINDOW_MAX_CENTS - pf.CENTS_INCREMENT / 2, pf.CENTS_INCREMENT)
            .map((cents, ix) => {
              const gradientWindowHeight = calculateYFromCents(0) - calculateYFromCents(pf.CENTS_INCREMENT)
              
              return (
                <rect
                  key    = {ix}
                  x      = {0}
                  y      = {calculateYFromCents(cents)}
                  width  = {pf.VBOX_W}
                  height = {gradientWindowHeight}
                  fill   = "url(#GradientWindow)"
                />
              )
            })
          }
        </g>
        <mask id="pitch-line" type="alpha">
          <path d={path} stroke="white" strokeWidth={1} fill="none"/>
        </mask>
      </g>

      <rect 
        x           = {0}
        y           = {0}
        width       = {pf.VBOX_W} height={VBOX_H}
        fill        = "#00000000"
        stroke      = {config.theme.borderColor}
        strokeWidth = {1}
      />
    </svg>
  )
}

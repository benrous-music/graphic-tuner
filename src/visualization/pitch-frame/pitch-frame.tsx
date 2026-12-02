/**
 * 2026-11-02 idea:
 *   To eliminate large leaps that occur on the attack of each note that visually crowd the
 *   graph, we propose the following solution:
 *   
 *   A new pitch is graphed if and only if `k` frequencies all within `d` cents of each other
 *   are detected in series. For example, if `k = 3`, then the system shall only start drawing
 *   a new pitch marker if 3 frequency readings from the microphone fall within `d` cents of
 *   each other. The goal of this process is to eliminate visually distracting abberrations
 *   caused by note attacks (e.g. bow noise) from the graph.
 * 
 */

import { intonation } from "@/app/App";
import { Pitch } from "@/pitch-processing/tuning/types";
import { SetStateAction, useEffect, useState } from "react";
import config from "../../config.json";
import * as math from "../math";
import { GRADIENT } from "../setup";


const pf = config.visualizer.pitchFrame

const DISCRETE_RESIZE_THRESHOLD = pf.WINDOW_RESIZE_THRESHOLD_CENTS
const DEFAULT_FREQ_FLOOR        = pf.DEFAULT_FREQ_RANGE[0]
const DEFAULT_FREQ_CEIL         = pf.DEFAULT_FREQ_RANGE[1]
const HARD_FREQ_FLOOR           = pf.LIMITED_FREQ_RANGE[0]
const HARD_FREQ_CEIL            = pf.LIMITED_FREQ_RANGE[1]

const newPitchRatio = 1.4 
const numPrevValues = 4

export function PitchFrame(props: {
  pitch:           Pitch,
  setPitch:        React.Dispatch<SetStateAction<Pitch>>,
  viewHeightRatio: number,
  vboxHeightRatio: number
}) {
  const REFERENCE_FREQ = intonation.A
  const int2c          = (freq: number) => intonation.intervalToCents(REFERENCE_FREQ, freq)
  const VBOX_H         = props.vboxHeightRatio * pf.VBOX_W * innerHeight / innerWidth // 0.45 * innerHeight

  const [centsFloor, setCentsFloor] = useState<number>(int2c(DEFAULT_FREQ_FLOOR))
  const [centsCeil,  setCentsCeil ] = useState<number>(int2c(DEFAULT_FREQ_CEIL) )

  const setWindowHeight = (freqMin: number, freqMax: number) => {
    const centsMin = int2c(freqMin < HARD_FREQ_FLOOR ? HARD_FREQ_FLOOR : freqMin)
    const centsMax = int2c(freqMax > HARD_FREQ_CEIL  ? HARD_FREQ_CEIL  : freqMax)
    if (!(centsMin < centsMax)) { refreshWindowHeight() }

    setCentsFloor(centsMin)
    setCentsCeil(centsMax)
  }
  const refreshWindowHeight = () => { setWindowHeight(DEFAULT_FREQ_FLOOR, DEFAULT_FREQ_CEIL) }


  const [scrollBarX, setScrollBarX] = useState<number  >(pf.PITCH_LINE_DIMS.xOffset)
  const [pitches,    setPitches   ] = useState<number[]>([])
  const [path,       setPath      ] = useState<string  >("")


  const calculateYFromCents = (cents: number) => {
    const yValue = ((cents - centsFloor) / (centsCeil - centsFloor)) * (-1 * VBOX_H) + VBOX_H
    return Number.isNaN(yValue) ? -1 : yValue
  }
  const calculateYFromFreq = (freq: number) => { return calculateYFromCents(int2c(freq)) }
  const pitchPointY        = calculateYFromFreq(props.pitch.frequency)


  const getPointsFromYValues = (yValues: number[]) => {
    const points = yValues
      .map((value, ix) => {
        let prevPitches = []

        for (let i = -1; i > -1 - numPrevValues; --i) {
          const prev = pitches.at(i)
          if (prev === undefined) {
            prevPitches.push(-1)
            continue
          }
          const testRatio = Math.max(props.pitch.frequency / prev, prev / props.pitch.frequency)
          prevPitches.push(testRatio > newPitchRatio ? -1 : prev)
        }

        const shouldLiftPen = value === -1 || !prevPitches.every(val => val !== -1)

        return shouldLiftPen ? 'M ' : `${pf.READING_INCREMENT * ix + pf.PITCH_LINE_DIMS.xOffset} ${value}`

      })
      .join(' ')
    
    return `${points.charAt(0) !== 'M' ? 'M' : ''}${points}`
  }

  const getPointsFromPitches = () => {
    const yVals = pitches.map(pitch => calculateYFromFreq(pitch))
    return getPointsFromYValues(yVals)
  }
  
  
  useEffect(() => {
    const dynamicResize = () => {
      if (props.pitch.frequency < HARD_FREQ_CEIL && props.pitch.frequency > HARD_FREQ_FLOOR) {
        setWindowHeight(
          props.pitch.frequency * 1 / props.viewHeightRatio, // pf.VISIBLE_PITCH_RANGE_RATIO,
          props.pitch.frequency * props.viewHeightRatio // pf.VISIBLE_PITCH_RANGE_RATIO
        )
      }
    }

    const staticResize = () => {
      setCentsFloor(centsFloor - 0.001)
      setCentsCeil (centsCeil  - 0.001)
    }

    if (scrollBarX > pf.VBOX_W) {
      dynamicResize()

      setScrollBarX(pf.PITCH_LINE_DIMS.xOffset)
      setPitches([])
    } else {
      const nextY         = calculateYFromFreq(props.pitch.frequency)
      const nextYDiff     = Math.abs(nextY - VBOX_H / 2)
      const centThreshold = DISCRETE_RESIZE_THRESHOLD * VBOX_H / (centsCeil - centsFloor)

      if (nextYDiff > centThreshold) { dynamicResize() }
      else { staticResize() }

      setScrollBarX(scrollBarX + pf.READING_INCREMENT)
      pitches.push(props.pitch.frequency)
      setPitches(pitches)
    }
  }, [props.pitch.frequency])

  useEffect(() => {
    setPath(getPointsFromPitches())
  }, [centsFloor, centsCeil])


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
          {
            pitchPointY > 0 && (
              <circle r={1} cx={scrollBarX} cy={pitchPointY} fill="white"/>
            )
          }
        </mask>
      </g>

      <rect x={scrollBarX} y={VBOX_H - 5} width={pf.SCROLLBAR_DIMS.width} height={pf.SCROLLBAR_DIMS.height}/>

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

import { intonation } from "@/app/App";
import { useEffect, useState } from "react";
import config from "../config.json";
import * as math from "./math";
import { GRADIENT } from "./setup";
import { PitchProps } from "./types";


const pf = config.visualizer.pitchFrame

const DEFAULT_FREQ_FLOOR = pf.DEFAULT_FREQ_RANGE[0];
const DEFAULT_FREQ_CEIL = pf.DEFAULT_FREQ_RANGE[1];
const HARD_FREQ_FLOOR = pf.LIMITED_FREQ_RANGE[0];
const HARD_FREQ_CEIL = pf.LIMITED_FREQ_RANGE[1];

export function PitchFrame(props: PitchProps) {
  const VBOX_H = pf.VBOX_W * window.innerHeight / window.innerWidth

  const REFERENCE_FREQ = intonation.A
  const [centsFloor, setCentsFloor] = useState<number>(intonation.intervalToCents(REFERENCE_FREQ, DEFAULT_FREQ_FLOOR))
  const [centsCeil, setCentsCeil] = useState<number>(intonation.intervalToCents(REFERENCE_FREQ, DEFAULT_FREQ_CEIL))


  const setWindowHeight = (freqMin: number, freqMax: number) => {
    const centsMin = intonation.intervalToCents(REFERENCE_FREQ, (freqMin < HARD_FREQ_FLOOR ? HARD_FREQ_FLOOR : freqMin))
    const centsMax = intonation.intervalToCents(REFERENCE_FREQ, (freqMax > HARD_FREQ_CEIL ? HARD_FREQ_CEIL : freqMax))
    if (!(centsMin < centsMax)) { refreshWindowHeight() }

    setCentsFloor(centsMin)
    setCentsCeil(centsMax)
  }
  // const recalculateWindowHeight = (newPitch: number) => {
  //   if (newPitch > HARD_FREQ_CEIL + pf.CENTS_AROUND_PITCH_EXTREMA || newPitch < HARD_FREQ_FLOOR - pf.CENTS_AROUND_PITCH_EXTREMA) { return }

  //   const newCents = intonation.intervalToCents(REFERENCE_FREQ, newPitch)

  //   if (newCents < centsFloor) { setCentsFloor(newCents - pf.CENTS_AROUND_PITCH_EXTREMA) }
  //   if (newCents > centsCeil) { setCentsCeil(newCents + pf.CENTS_AROUND_PITCH_EXTREMA) }
  // }
  const refreshWindowHeight = () => { setWindowHeight(DEFAULT_FREQ_FLOOR, DEFAULT_FREQ_CEIL) }


  const [scrollBarX, setScrollBarX] = useState<number>(pf.PITCH_LINE_DIMS.xOffset)
  const [pitches, setPitches] = useState<number[]>([])
  const [path, setPath] = useState<string>("")


  const calculateYFromCents = (cents: number) => {
    const yValue = ((cents - centsFloor) / (centsCeil - centsFloor)) * (-1 * VBOX_H) + VBOX_H
    return Number.isNaN(yValue) ? -1 : yValue
  }
  const calculateYFromFreq = (freq: number) => {
    const cents = intonation.intervalToCents(REFERENCE_FREQ, freq)
    return calculateYFromCents(cents)
  }
  const pitchPointY = calculateYFromFreq(props.pitch.frequency)


  const getPointsFromYValues = (yValues: number[]) => {
    const points = yValues
      .map((value, ix) => {
        const prevValue = yValues.at(ix - 1) ?? -1

        return `${
          (value === -1 || prevValue === -1 || prevValue > pf.LIFT_ON_LEAP_RATIO_THRESHOLD * value || prevValue < (1 / pf.LIFT_ON_LEAP_RATIO_THRESHOLD) * value)
           ?
          'M ': ''
          // 'M ': ''
        }${pf.READING_INCREMENT * ix + pf.PITCH_LINE_DIMS.xOffset} ${value}`
      })
      .join(' ')
    
    return `${points.charAt(0) === 'M' ? '' : 'M '}${points}`
  }

  const getPointsFromPitches = () => {
    const yVals = pitches.map(pitch => calculateYFromFreq(pitch))
    return getPointsFromYValues(yVals)
  }
  

  useEffect(() => {
    if (scrollBarX > pf.VBOX_W) {
      setScrollBarX(pf.PITCH_LINE_DIMS.xOffset)
      setPitches([])
      // resetWindowHeight()
    } else {
      setScrollBarX(scrollBarX + pf.READING_INCREMENT)
      pitches.push(props.pitch.frequency)
      setPitches(pitches)
      // recalculateWindowHeight(props.pitch.frequency)
    }

    if (props.pitch.frequency < HARD_FREQ_CEIL && props.pitch.frequency > HARD_FREQ_FLOOR) {
      setWindowHeight(
        props.pitch.frequency * 1 / pf.VISIBLE_PITCH_RANGE_RATIO,
        props.pitch.frequency * pf.VISIBLE_PITCH_RANGE_RATIO
      )
    }

    
    setPath(getPointsFromPitches())
  }, [props.pitch.frequency])



  return (
    <svg viewBox={`0 0 ${pf.VBOX_W} ${VBOX_H}`} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="GradientWindow" gradientTransform="rotate(90)">
          {
            GRADIENT.map((stop, ix) => (
              <stop
                key={ix}
                offset={`${stop.position * 100}%`}
                stopColor={`rgb(${stop.r}, ${stop.g}, ${stop.b})`}
              />
            ))
          }
        </linearGradient>
      </defs>

      {
        math.range(pf.WINDOW_MIN_CENTS + pf.CENTS_INCREMENT / 2, pf.WINDOW_MAX_CENTS - pf.CENTS_INCREMENT / 2, pf.CENTS_INCREMENT)
        .map((cents, ix) => {
          const gradientWindowHeight = calculateYFromCents(0) - calculateYFromCents(pf.CENTS_INCREMENT)
          
          return (
            <rect
              key={ix}
              x={0}
              y={calculateYFromCents(cents)}
              width={pf.VBOX_W}
              height={gradientWindowHeight}
              fill="url(#GradientWindow)"
            />
          )
        })
      }

      <g style={{ mixBlendMode: "screen" }}>
        <rect x={0} y={0} width={pf.VBOX_W} height={VBOX_H} fill="white"/>
        <path d={path} stroke="black" strokeWidth={1} fill="none"/>
        {
          pitchPointY > 0 && (
            <circle r={1} cx={scrollBarX} cy={VBOX_H / 2} fill="black"/> // fill={gradientValByPitch(props.pitch)}
          )
        }
      </g>

      {
        math.range(pf.WINDOW_MIN_CENTS, pf.WINDOW_MAX_CENTS, pf.CENTS_INCREMENT)
          .map((cents, ix) => {
            const yValue = calculateYFromCents(cents) - 0.1
            const freq = intonation.centsToInterval(intonation.A, cents)
            const pitch = intonation.calculateIntonation(freq)

            return (
              <g key={ix}>
                <text
                  x={pf.PITCH_LABEL_DIMS.startOffset}
                  y={yValue + pf.PITCH_LABEL_DIMS.yOffset}
                  fontSize={pf.PITCH_LABEL_DIMS.fontSize}
                  fontStyle="italic"
                >
                  {pitch.pitchClass}{pitch.octave}
                </text>
                <rect x={pf.PITCH_LINE_DIMS.xOffset} y={yValue} width={pf.VBOX_W} height={pf.PITCH_LINE_DIMS.width}/>
              </g>
            )
          })
      }

      <rect x={scrollBarX} y={VBOX_H - 5} width={pf.SCROLLBAR_DIMS.width} height={pf.SCROLLBAR_DIMS.height}/>

      <rect
        x={0} y={0}
        width={pf.VBOX_W} height={VBOX_H}
        fill="#00000000"
        stroke="#000"
        strokeWidth={3}
      />
    </svg>
  )
}

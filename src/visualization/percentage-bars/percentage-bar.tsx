import { EqualTemperamentIntonation } from "@/pitch-processing/tuning/tune"
import { View } from "react-native"
import { getColorInGradient } from "../setup"

const bins = [
  [-50   , -43.75],
  [-43.75, -31.25],
  [-31.25, -18.75],
  [-18.75, -6.25 ],
  [ -6.25,  6.25 ],
  [  6.25, 18.75 ],
  [ 18.75, 31.25 ],
  [ 31.25, 43.75 ],
  [ 43.75, 50    ],
]

export function PercentageBar(props: {intonation: EqualTemperamentIntonation, pitches: number[]}) {
  const intonationValues = props.pitches.map(pitch => {
    const p = props.intonation.calculateIntonation(pitch)
    return (p.isSharp ? 1 : -1) * p.intonation
  })

  return (
    <View style={{ width: "10%", height: "50%", borderColor: "white", borderWidth: 3, borderRadius: 3 }}>
      {
        bins.toReversed().map(bounds => {
          const lowerBound = bounds[0]
          const upperBound = bounds[1]
          const lowerCol   = getColorInGradient((lowerBound + 50) / 100)
          const upperCol   = getColorInGradient((upperBound + 50) / 100)
  
  
          const widthPct  = intonationValues.filter(val => val >= lowerBound && val < upperBound).length / intonationValues.length
  
          return (
            <div
              key={lowerBound}
              style={{
                x: "0",
                y: `${lowerBound + 50}%`,
                width:  "100%",
                height: `${widthPct * 100}%`,
                background: `linear-gradient(0deg, rgb(${lowerCol.r}, ${lowerCol.g}, ${lowerCol.b}) 0%, rgb(${upperCol.r}, ${upperCol.g}, ${upperCol.b}) 100%)`,
                color: "#fff",
              }}
            />
          )
        })
      }
    </View>
  )
}
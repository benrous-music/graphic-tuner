import { GRADIENT } from "../setup"

export function GradientDef() {
  return (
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
  )
}
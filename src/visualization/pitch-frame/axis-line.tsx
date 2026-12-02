import { Pitch } from "@/pitch-processing/tuning/types";
import config from "../../config.json";

const pf = config.visualizer.pitchFrame


export function PitchAxisLine(props: { yValue: number, pitch:  Pitch }) {
  return (
    <g>
      <text
        x         = {pf.PITCH_LABEL_DIMS.startOffset}
        y         = {props.yValue + pf.PITCH_LABEL_DIMS.yOffset}
        fontSize  = {pf.PITCH_LABEL_DIMS.fontSize}
        fontStyle = "italic"
        fill      = {config.theme.pitchTextColor}
      >
        {props.pitch.pitchClass}{props.pitch.octave}
      </text>
      <rect
        x      = {pf.PITCH_LINE_DIMS.xOffset}
        y      = {props.yValue}
        width  = {pf.VBOX_W - pf.PITCH_LINE_DIMS.xOffset}
        height = {pf.PITCH_LINE_DIMS.width}
        fill   = {config.theme.borderColor}
      />
    </g>
  )
}
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import config from "../config.json";
import { ColorBar, constructGradientStyle } from "./color-bar";
import { PitchFrame } from "./pitch-frame/pitch-frame";
import { PitchReadout } from "./pitch-readout";
import { GRADIENT } from "./setup";
import { PitchProps } from "./types";

const GRAPH_WIDTH_PCT = 100;

const colorbarHeights = {
  expanded:  86.3,
  collapsed: 94.4
}

const sidebarWidths = {
  expanded:  7,
  collapsed: 2
}

const pitchFrameWidthPcts = {
  expanded:  95.4,
  collapsed: 100.6
}

const pitchFrameHeightRatios = {
  expanded:  1.111,
  collapsed: 1.053
}

export function Graph(props: PitchProps) {
  const [viewHeightRatio,   setViewHeightRatio]   = useState<number    >(1.40)
  const [sidebarExpanded,   setSidebarExpanded]   = useState<boolean   >(true)
  const [staticPitchFrames, setStaticPitchFrames] = useState<number[][]>([])

  function savePitchFrame(pitchFrame: number[]) {
    staticPitchFrames.push(pitchFrame)
    setStaticPitchFrames(staticPitchFrames)
  }

  return (
    <>
      <View style={styles.graph}>
        <View 
          style={{
            width:         `${sidebarExpanded ? sidebarWidths.expanded : sidebarWidths.collapsed}%`,
            display:       "flex",
            flexDirection: "column",
            gap:           11
          }}
          onPointerDown={() => setSidebarExpanded(!sidebarExpanded)}
        >
          {
            sidebarExpanded && (
              <View style={styles.readout}>
                <PitchReadout pitch={props.pitch}/>
              </View>
            )
          }
          <View 
            style={{
              height:          `${sidebarExpanded ? colorbarHeights.expanded : colorbarHeights.collapsed}%`,
              width:           "100%",
              backgroundImage: constructGradientStyle(GRADIENT),
              borderRadius:    8
            }}
          >
            <ColorBar pitch={props.pitch}/>
          </View>
        </View>
        <View 
          style={{
            height:      `${config.visualizer.domHeightPct}%`,
            width:       `${sidebarExpanded ? pitchFrameWidthPcts.expanded : pitchFrameWidthPcts.collapsed}%`,
            borderColor: "#000"
          }}
        >
          <PitchFrame
            pitch           = {props.pitch}
            setPitch        = {props.setPitch}
            viewHeightRatio = {viewHeightRatio}
            vboxHeightRatio = {sidebarExpanded ? pitchFrameHeightRatios.expanded : pitchFrameHeightRatios.collapsed}
            savePitchFrame  = {savePitchFrame}
          />
          {/* <StaticPitchFrame
            pitches={[400, 400, 400, 400, 400, 500, 500, 440, 440, 600, 220, 220, 220, 220, 220, -1, 400, 400, 400, 400, 400]}
            viewHeightRatio={viewHeightRatio}
            vboxHeightRatio={sidebarExpanded ? pitchFrameHeightRatios.expanded : pitchFrameHeightRatios.collapsed}
          /> */}
        </View>
      </View>
      {/* <View style={styles.controlBar}>
        <input type="range" min={1.05} max={2.45} step={0.05} 
          onChange={e => { setViewHeightRatio(parseFloat(e.target.value)) }}
        />
      </View> */}
    </>
  )
}

const styles = StyleSheet.create({
  readout: {
    borderWidth:     2,
    borderRadius:    8,
    justifyContent:  "center",
    alignItems:      "center",
    backgroundColor: config.theme.backgroundColor,
    borderColor:     config.theme.borderColor
  },
  controlBar: {
    position:        "fixed",
    bottom:          0,
    width:           "100%",
    height:          "5%",
    backgroundColor: "#0004"
  },
  graph: {
    display:       "flex",
    flexDirection: "row",
    width:         `${GRAPH_WIDTH_PCT}%`
  },
})
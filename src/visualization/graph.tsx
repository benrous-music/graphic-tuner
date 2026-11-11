import { useState } from "react";
import { StyleSheet, View } from "react-native";
import config from "../config.json";
import { ColorBar, constructGradientStyle } from "./color-bar";
import { PitchFrame } from "./pitch-frame";
import { PitchReadout } from "./pitch-readout";
import { GRADIENT } from "./setup";
import { PitchProps } from "./types";

const SIDE_BAR_WIDTH_PCT = 7;
const PITCH_FRAME_WIDTH_PCT = 93;
const GRAPH_WIDTH_PCT = 98;
const COLOR_BAR_HEIGHT_PCT = 56;

export function Graph(props: PitchProps) {
  const [viewHeightRatio, setViewHeightRatio] = useState<number>(1.40)

  return (
    <>
      <View style={styles.graph}>
        <View style={styles.pitchSideBar}>
          <View style={styles.readout}>
            <PitchReadout pitch={props.pitch}/>
          </View>
          <View style={styles.colorBar}>
            <ColorBar pitch={props.pitch}/>
          </View>
        </View>
        <View style={styles.pitchFrame}>
          <PitchFrame pitch={props.pitch} setPitch={props.setPitch} viewHeightRatio={viewHeightRatio}/>
        </View>
      </View>
      <View style={styles.controlBar}>
        <input type="range" min={1.05} max={2.45} step={0.05} 
          onChange={e => { setViewHeightRatio(parseFloat(e.target.value)) }}
        />
      </View>
    </>
  )
}

const styles = StyleSheet.create({
  pitchSideBar: {
    // styles for the side bar containing both the color bar
    // and the numerical pitch/intonation readout
    width: `${SIDE_BAR_WIDTH_PCT}%`,
    display: "flex",
    flexDirection: "column",
    gap: 11,
  },
  readout: {
    borderWidth: 2,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff"
  },
  colorBar: {
    // height: `${config.visualizer.domHeightPct}%`,
    height: `${COLOR_BAR_HEIGHT_PCT}%`,
    backgroundImage: constructGradientStyle(GRADIENT),
    borderRadius: 8
  },
  pitchFrame: {
    height: `${config.visualizer.domHeightPct}%`,
    width: `${PITCH_FRAME_WIDTH_PCT}%`,
    borderColor: "#000",
    textAlign: "center",
    textAlignVertical: "center"
  },
  controlBar: {
    position: "fixed",
    bottom: 0,
    width: "100%",
    height: "5%",
    backgroundColor: "#0004"
  },
  graph: {
    display: "flex",
    flexDirection: "row",
    gap: 15,
    width: `${GRAPH_WIDTH_PCT}%`,
    margin: "2%"
  },
})
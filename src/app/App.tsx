// We are people of action we have no need for syllabi

import { EqualTemperamentIntonation } from '@/pitch-processing/tuning/tune';
import { Pitch } from '@/pitch-processing/tuning/types';
import { Graph } from '@/visualization/graph';
import { PercentageBar } from '@/visualization/percentage-bars/percentage-bar';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import config from "../config.json";
import { RealtimePitchProcessor } from '../pitch-processing/pitch-processor';

export const intonation = new EqualTemperamentIntonation(440)

export default function App() {
  const [pitch, setPitch] = useState<Pitch>(intonation.calculateIntonation(-1))


  return (
    <>
      <RealtimePitchProcessor intonation={intonation} pitch={pitch} setPitch={setPitch}/>
      <View style={styles.container}>
        
        <PercentageBar intonation={intonation} pitches={[440, 440, 440, 442, 450, 439, 420]}/>

      </View>



      <View style={styles.container}>
        <Graph pitch={pitch} setPitch={setPitch}/>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    height: '100%',
    width: '100%',
    backgroundColor: config.theme.backgroundColor,
  }
});

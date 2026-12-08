import React from 'react';
import { Composition } from 'remotion';
import { SolanaDailyPulse } from './SolanaDailyPulse';

export const Root: React.FC = () => {
  return (
    <>
      <Composition
        id="SolanaDailyPulse"
        component={SolanaDailyPulse}
        durationInFrames={1800}
        fps={30}
        width={720}
        height={1280}
      />
    </>
  );
};

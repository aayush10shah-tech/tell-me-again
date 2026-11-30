import React from 'react';
import { Composition } from 'remotion';
import { TellMeAgain, TOTAL, FPS } from './Video';

export const Root: React.FC = () => (
  <Composition id="TellMeAgain" component={TellMeAgain} durationInFrames={TOTAL} fps={FPS} width={1920} height={1080} />
);

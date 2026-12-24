import React from "react";
import { Composition } from "remotion";
import { Short, ShortProps } from "./Short";

export const FPS = 30;

const defaultProps: ShortProps = { total: 5, audio: null, lines: [] };

export const Root: React.FC = () => (
  <Composition
    id="Short"
    component={Short}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={150}
    defaultProps={defaultProps}
    calculateMetadata={({ props }) => ({ durationInFrames: Math.ceil((props.total + 1.5) * FPS) })}
  />
);

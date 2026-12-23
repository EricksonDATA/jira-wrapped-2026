import React from 'react';

interface SparkleStarProps {
  x: number;
  y: number;
  size: number;
  color?: string;
  secondary?: string;
  opacity?: number;
  rotate?: number;
}

export const SparkleStar: React.FC<SparkleStarProps> = ({
  x,
  y,
  size,
  color = '#FCD34D',
  secondary = '#FFFFFF',
  opacity = 0.92,
  rotate = 0,
}) => {
  const half = size / 2;
  const inner = size * 0.14;
  return (
    <g
      transform={`translate(${x}, ${y}) rotate(${rotate})`}
      opacity={opacity}
    >
      <path
        d={`M0 ${-half} Q ${inner} ${-inner} ${half} 0 Q ${inner} ${inner} 0 ${half} Q ${-inner} ${inner} ${-half} 0 Q ${-inner} ${-inner} 0 ${-half} Z`}
        fill={color}
      />
      <path
        d={`M0 ${-half * 0.56} Q ${inner * 0.6} ${-inner * 0.6} ${half * 0.56} 0 Q ${inner * 0.6} ${inner * 0.6} 0 ${half * 0.56} Q ${-inner * 0.6} ${inner * 0.6} ${-half * 0.56} 0 Q ${-inner * 0.6} ${-inner * 0.6} 0 ${-half * 0.56} Z`}
        fill={secondary}
        opacity="0.72"
      />
    </g>
  );
};

interface ConfettiRibbonProps {
  x: number;
  y: number;
  width?: number;
  height?: number;
  rotate?: number;
  color: string;
  highlight: string;
  opacity?: number;
}

export const ConfettiRibbon: React.FC<ConfettiRibbonProps> = ({
  x,
  y,
  width = 16,
  height = 8,
  rotate = 0,
  color,
  highlight,
  opacity = 0.88,
}) => {
  const hw = width / 2;
  const hh = height / 2;
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate})`} opacity={opacity}>
      <path
        d={`M ${-hw} ${hh * 0.5} C ${-hw * 0.35} ${-hh}, ${hw * 0.35} ${hh}, ${hw} ${-hh * 0.5} L ${hw * 0.88} ${hh * 0.9} C ${hw * 0.25} ${hh * 2.1}, ${-hw * 0.35} ${hh * 0.1}, ${-hw * 0.88} ${hh * 1.4} Z`}
        fill={color}
      />
      <path
        d={`M ${-hw * 0.85} ${hh * 0.45} C ${-hw * 0.3} ${-hh * 0.75}, ${hw * 0.3} ${hh * 0.7}, ${hw * 0.85} ${-hh * 0.35}`}
        fill="none"
        stroke={highlight}
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.82"
      />
    </g>
  );
};

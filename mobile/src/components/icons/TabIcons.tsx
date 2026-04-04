import React from 'react';
import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';

interface IconProps {
  color: string;
  size?: number;
}

export function HomeIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 9.5L12 3L21 9.5V20C21 20.5523 20.5523 21 20 21H15V15H9V21H4C3.44772 21 3 20.5523 3 20V9.5Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

export function ChatIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Line x1="8" y1="9" x2="16" y2="9" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Line x1="8" y1="13" x2="13" y2="13" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function AvatarIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="8" r="4" stroke={color} strokeWidth={1.8} fill="none" />
      <Path
        d="M4 20C4 17.2386 7.58172 15 12 15C16.4183 15 20 17.2386 20 20"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}

export function SettingsIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth={1.8} fill="none" />
      <Path
        d="M19.4 15C19.1277 15.6171 19.2583 16.3378 19.73 16.82L19.79 16.88C20.153 17.2426 20.3579 17.7368 20.3579 18.25C20.3579 18.7632 20.153 19.2574 19.79 19.62C19.4274 19.983 18.9332 20.1879 18.42 20.1879C17.9068 20.1879 17.4126 19.983 17.05 19.62L16.99 19.56C16.5078 19.0883 15.7871 18.9577 15.17 19.23C14.5661 19.4962 14.1726 20.0957 14.17 20.76V20.92C14.17 21.9746 13.3146 22.83 12.26 22.83C11.2054 22.83 10.35 21.9746 10.35 20.92V20.84C10.3336 20.1583 9.92631 19.5479 9.31 19.3C8.69291 19.0277 7.97219 19.1583 7.49 19.63L7.43 19.69C7.06743 20.053 6.57321 20.2579 6.06 20.2579C5.54679 20.2579 5.05257 20.053 4.69 19.69C4.32697 19.3274 4.12209 18.8332 4.12209 18.32C4.12209 17.8068 4.32697 17.3126 4.69 16.95L4.75 16.89C5.22167 16.4078 5.35231 15.6871 5.08 15.07C4.81375 14.4661 4.21425 14.0726 3.55 14.07H3.39C2.3354 14.07 1.48 13.2146 1.48 12.16C1.48 11.1054 2.3354 10.25 3.39 10.25H3.47C4.15166 10.2336 4.76211 9.82631 5.01 9.21C5.28231 8.59291 5.15167 7.87219 4.68 7.39L4.62 7.33C4.25697 6.96743 4.05209 6.47321 4.05209 5.96C4.05209 5.44679 4.25697 4.95257 4.62 4.59C4.98257 4.22697 5.47679 4.02209 5.99 4.02209C6.50321 4.02209 6.99743 4.22697 7.36 4.59L7.42 4.65C7.90219 5.12167 8.62291 5.25231 9.24 4.98H9.31C9.91393 4.71375 10.3074 4.11425 10.31 3.45V3.29C10.31 2.2354 11.1654 1.38 12.22 1.38C13.2746 1.38 14.13 2.2354 14.13 3.29V3.37C14.1326 4.03425 14.5261 4.63375 15.13 4.9C15.7471 5.17231 16.4678 5.04167 16.95 4.57L17.01 4.51C17.3726 4.14697 17.8668 3.94209 18.38 3.94209C18.8932 3.94209 19.3874 4.14697 19.75 4.51C20.113 4.87257 20.3179 5.36679 20.3179 5.88C20.3179 6.39321 20.113 6.88743 19.75 7.25L19.69 7.31C19.2183 7.79219 19.0877 8.51291 19.36 9.13V9.2C19.6262 9.80393 20.2257 10.1974 20.89 10.2H21.05C22.1046 10.2 22.96 11.0554 22.96 12.11C22.96 13.1646 22.1046 14.02 21.05 14.02H20.97C20.3057 14.0226 19.7062 14.4161 19.44 15.02L19.4 15Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

export function AdminIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2L3 7V12C3 16.55 7.08 20.74 12 22C16.92 20.74 21 16.55 21 12V7L12 2Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Path
        d="M9 12L11 14L15 10"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #E5C76B, #9E7B23)',
          borderRadius: '36px',
          color: '#07090D',
          fontSize: '82px',
          fontWeight: 800,
          letterSpacing: '-0.04em',
        }}
      >
        JP
      </div>
    ),
    { ...size }
  );
}
import { ImageResponse } from 'next/og';

export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

export default function Icon() {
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
          borderRadius: '8px',
          color: '#07090D',
          fontSize: '15px',
          fontWeight: 800,
          letterSpacing: '-0.03em',
        }}
      >
        JP
      </div>
    ),
    { ...size }
  );
}
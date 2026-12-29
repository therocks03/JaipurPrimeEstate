import { ImageResponse } from 'next/og';

export const alt = 'Jaipur PrimeEstate — Verified JDA & RERA Approved Plots in Jaipur';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#FAF8F4',
          padding: '64px',
          border: '12px solid #D4AF37',
          color: '#0F172A',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, #E5C76B, #9E7B23)',
              color: '#07090D',
              fontSize: '28px',
              fontWeight: 800,
            }}
          >
            JP
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: '30px', fontWeight: 700, color: '#0F172A' }}>
              Jaipur PrimeEstate
            </div>
            <div
              style={{
                fontSize: '16px',
                fontWeight: 700,
                color: '#9A7418',
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
              }}
            >
              Verified Residential &amp; Township Plots
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '940px' }}>
          <div
            style={{
              fontSize: '60px',
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: '-0.02em',
              color: '#0F172A',
            }}
          >
            JDA &amp; RERA Approved Plots Across Jaipur
          </div>
          <div style={{ fontSize: '26px', color: '#475569', lineHeight: 1.35 }}>
            Tonk Road · Ajmer Road · Ring Road · Mahindra SEZ · Jagatpura · Pratap Nagar
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: '28px',
            borderTop: '2px solid #E7E5E4',
            fontSize: '24px',
          }}
        >
          <div style={{ display: 'flex', fontWeight: 700, color: '#8C6812' }}>
            www.jaipurprimeestate.com
          </div>
          <div style={{ display: 'flex', fontWeight: 600, color: '#0F172A' }}>
            Mr. Kedar Kholiya · +91 7054133390
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
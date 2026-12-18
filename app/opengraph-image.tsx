import { ImageResponse } from 'next/og';

export const alt = 'Flash — Calm RSVP Speed Reader with ORP Fixation & Bangla Support';
export const size = {
  width: 1200,
  height: 630,
};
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
          backgroundColor: '#fafaf9',
          color: '#161614',
          padding: '64px 72px',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', fontSize: 34, fontWeight: 700, letterSpacing: '-0.03em' }}>
            <span>Fl</span>
            <span style={{ color: '#e5484d' }}>a</span>
            <span>sh</span>
          </div>
          <div style={{ fontSize: 22, color: '#6e6e68', fontWeight: 500 }}>
            RSVP Speed Reader · Offline PWA
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#ffffff',
            borderRadius: 32,
            padding: '54px 48px',
            border: '1px solid #e4e4e0',
          }}
        >
          <div
            style={{
              width: 2,
              height: 22,
              backgroundColor: '#d4d4ce',
              marginBottom: 14,
            }}
          />
          <div
            style={{
              display: 'flex',
              fontSize: 82,
              fontWeight: 700,
              letterSpacing: '-0.03em',
            }}
          >
            <span>foc</span>
            <span style={{ color: '#e5484d' }}>u</span>
            <span>s</span>
          </div>
          <div
            style={{
              width: 2,
              height: 22,
              backgroundColor: '#d4d4ce',
              marginTop: 14,
            }}
          />
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%',
            fontSize: 24,
            color: '#4a4a46',
          }}
        >
          <span>Optimal Recognition Point · Bangla & English · Focus Sound Studio</span>
          <span style={{ color: '#6e6e68' }}>by Al A Min (Alaminnna)</span>
        </div>
      </div>
    ),
    { ...size }
  );
}

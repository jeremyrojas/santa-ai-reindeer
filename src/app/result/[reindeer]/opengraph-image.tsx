import { ImageResponse } from 'next/og';
import { RESULTS } from '@/lib/quiz-content';

export const runtime = 'edge';
export const alt = 'AI Reindeer Quiz Result';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

const reindeerImages: Record<string, string> = {
  DASHER: '1_dasher.png',
  PRANCER: '2_prancer.png',
  BLITZEN: '3_blitzen.png',
  CUPID: '4_cupid.png',
  RUDOLPH: '5_rudolph.png',
  VIXEN: '6_vixen.png',
  COMET: '7_comet.png',
  DONNER: '8_donner.png',
  DANCER: '9_dancer.png'
};

export default async function Image({ params }: { params: Promise<{ reindeer: string }> }) {
  const { reindeer } = await params;
  const reindeerKey = reindeer.toUpperCase() as keyof typeof RESULTS;
  const reindeerData = RESULTS[reindeerKey];

  if (!reindeerData) {
    return new ImageResponse(
      (
        <div
          style={{
            fontSize: 40,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
          }}
        >
          Invalid Reindeer
        </div>
      ),
      {
        ...size,
      }
    );
  }

  const imageFileName = reindeerImages[reindeerKey];
  const imageUrl = `https://www.aireindeerquiz.com/images/${imageFileName}`;

  return new ImageResponse(
    (
      <div
        style={{
          background: 'linear-gradient(180deg, #4AA9FF 0%, #87CEFA 50%, #B7E4FF 100%)',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '60px',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        {/* Decorative snowflakes */}
        <div
          style={{
            position: 'absolute',
            top: '40px',
            left: '40px',
            fontSize: '48px',
          }}
        >
          ❄️
        </div>
        <div
          style={{
            position: 'absolute',
            top: '40px',
            right: '40px',
            fontSize: '48px',
          }}
        >
          ❄️
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: '40px',
            left: '40px',
            fontSize: '48px',
          }}
        >
          ❄️
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: '40px',
            right: '40px',
            fontSize: '48px',
          }}
        >
          ❄️
        </div>

        {/* Content container */}
        <div
          style={{
            background: 'rgba(255, 255, 255, 0.9)',
            borderRadius: '32px',
            padding: '48px 60px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            boxShadow: '0 8px 32px rgba(31, 38, 135, 0.15)',
            maxWidth: '900px',
          }}
        >
          {/* Reindeer Image with green ring */}
          <div
            style={{
              display: 'flex',
              marginBottom: '24px',
            }}
          >
            <img
              src={imageUrl}
              alt={reindeerData.title}
              width="200"
              height="200"
              style={{
                borderRadius: '50%',
                border: '10px solid white',
                boxShadow: '0 0 0 6px #4CAF84, 0 8px 25px rgba(0, 0, 0, 0.15)',
              }}
            />
          </div>

          {/* Title - Red gradient */}
          <div
            style={{
              fontSize: '52px',
              fontWeight: 'bold',
              background: 'linear-gradient(135deg, #FF4646 0%, #FF6B6B 100%)',
              backgroundClip: 'text',
              color: 'transparent',
              marginBottom: '16px',
            }}
          >
            {reindeerData.title}
          </div>

          {/* Traits - Green */}
          <div
            style={{
              display: 'flex',
              gap: '12px',
              flexWrap: 'wrap',
              justifyContent: 'center',
              marginBottom: '24px',
            }}
          >
            {reindeerData.traits.map((trait, index) => (
              <div
                key={index}
                style={{
                  background: 'rgba(76, 175, 132, 0.15)',
                  color: '#4CAF84',
                  border: '2px solid rgba(76, 175, 132, 0.3)',
                  padding: '8px 20px',
                  borderRadius: '20px',
                  fontSize: '20px',
                  fontWeight: '700',
                }}
              >
                {trait}
              </div>
            ))}
          </div>

          {/* Quiz title */}
          <div
            style={{
              fontSize: '28px',
              color: '#1B3F8B',
              fontWeight: '600',
            }}
          >
            Santa&apos;s AI Reindeer Quiz
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}

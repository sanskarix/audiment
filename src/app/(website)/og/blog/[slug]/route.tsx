import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';
import { getPostBySlug } from '@/lib/blog';

export const runtime = 'nodejs';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const post = getPostBySlug(slug);

  const title = post?.title || 'Multi-Location Audit & Operations Guide';
  const category = post?.category || 'Audit Management';
  const readingTime = post?.readingTime || '5 min read';
  const fontSize = title.length > 72 ? 46 : title.length > 52 ? 54 : 62;

  const response = new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#FAF9F6',
          padding: '56px 68px',
          borderTop: '10px solid #FF5500',
          color: '#111111',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Top Row: Brand + Category */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                backgroundColor: '#111111',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '6px',
              }}
            >
              <div
                style={{
                  width: '14px',
                  height: '14px',
                  backgroundColor: '#FF5500',
                  borderRadius: '3px',
                }}
              />
            </div>
            <span
              style={{
                fontSize: '26px',
                fontWeight: 700,
                letterSpacing: '-0.03em',
                color: '#111111',
              }}
            >
              Audiment
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#FFFFFF',
              border: '1.5px solid #E5E3DC',
              borderRadius: '999px',
              padding: '8px 20px',
              fontSize: '18px',
              fontWeight: 600,
              color: '#FF5500',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
            }}
          >
            {category}
          </div>
        </div>

        {/* Center: Article Title */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            marginTop: '12px',
            marginBottom: '12px',
          }}
        >
          <div
            style={{
              fontSize: `${fontSize}px`,
              fontWeight: 700,
              lineHeight: 1.14,
              letterSpacing: '-0.03em',
              color: '#111111',
            }}
          >
            {title}
          </div>
        </div>

        {/* Bottom Row: Domain + Meta */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1.5px solid #E5E3DC',
            paddingTop: '24px',
            width: '100%',
            fontSize: '20px',
            color: '#555555',
          }}
        >
          <span style={{ fontWeight: 600, color: '#111111' }}>audiment.in/blog</span>
          <span>{readingTime} • Proof-Based Multi-Location Audits</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400',
      },
    }
  );

  return response;
}

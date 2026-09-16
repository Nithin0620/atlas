import { ImageResponse } from 'next/og';
import { connectToDatabase } from '@/lib/db/mongodb';
import { Session } from '@/lib/models/Session';

export const runtime = 'nodejs';
export const alt = 'Atlas Voice Tutoring Session Debrief';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default async function Image({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;

  let mentorName = 'AI Mentor';
  let mentorAvatar = '🧑‍🏫';
  let subject = 'Voice Learning Session';
  let topic = 'Conversational Voice Tutoring';
  let takeaway = 'Interactive AI Socratic Dialogue & Real-time Spaced Repetition';

  try {
    await connectToDatabase();
    const session = await Session.findById(sessionId).populate('mentorId').lean();
    if (session) {
      const mentorObj: any = session.mentorId;
      if (mentorObj && typeof mentorObj === 'object') {
        mentorName = mentorObj.name || mentorName;
        mentorAvatar = mentorObj.avatarUrl || mentorAvatar;
        subject = mentorObj.subject || subject;
        topic = mentorObj.topic || topic;
      }
      if (session.keyTakeaways && session.keyTakeaways.length > 0) {
        takeaway = session.keyTakeaways[0];
      }
    }
  } catch {}

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#030712',
          backgroundImage: 'radial-gradient(circle at 25% 25%, #0f172a 0%, #030712 100%)',
          color: '#ffffff',
          padding: '60px 80px',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Top Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '16px',
                backgroundColor: '#ffffff',
                color: '#000000',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '28px',
                fontWeight: 'bold',
              }}
            >
              ✦
            </div>
            <span style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-0.03em' }}>
              Atlas
            </span>
          </div>

          <div
            style={{
              padding: '8px 20px',
              borderRadius: '999px',
              backgroundColor: 'rgba(56, 189, 248, 0.15)',
              border: '1px solid rgba(56, 189, 248, 0.4)',
              color: '#38bdf8',
              fontSize: '16px',
              fontWeight: '700',
            }}
          >
            VOICE SESSION DEBRIEF
          </div>
        </div>

        {/* Center: Mentor Profile & Topic */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          <div
            style={{
              width: '120px',
              height: '120px',
              borderRadius: '36px',
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              border: '2px solid rgba(255, 255, 255, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '64px',
            }}
          >
            {mentorAvatar}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxWidth: '820px' }}>
            <div style={{ fontSize: '18px', fontWeight: '700', color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              {subject}
            </div>
            <div style={{ fontSize: '42px', fontWeight: '900', letterSpacing: '-0.02em', lineHeight: 1.15 }}>
              {mentorName}
            </div>
            <div style={{ fontSize: '20px', color: '#94a3b8', lineHeight: 1.3 }}>
              {topic}
            </div>
          </div>
        </div>

        {/* Bottom Box: Key Insight */}
        <div
          style={{
            padding: '24px 32px',
            borderRadius: '24px',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <div style={{ fontSize: '13px', fontWeight: '700', color: '#38bdf8', textTransform: 'uppercase' }}>
            ✨ Key Takeaway Insight
          </div>
          <div style={{ fontSize: '18px', color: '#e2e8f0', fontWeight: '500' }}>
            {takeaway.length > 120 ? `${takeaway.slice(0, 120)}...` : takeaway}
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}

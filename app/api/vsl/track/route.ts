import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../../lib/db';
import { vslTracking } from '../../../../lib/vsl-schema';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      session_id,
      event_type,
      video_position,
      video_duration,
      completion_percentage,
      milestone,
      email,
    } = body;

    // Validate required fields
    if (!session_id || !event_type) {
      return NextResponse.json(
        { error: 'Missing required fields: session_id, event_type' },
        { status: 400 }
      );
    }

    // Get database connection
    const db = getDb();

    if (!db) {
      // Fallback: just log if DB not available
      console.log('VSL Tracking Event (no DB):', {
        session_id,
        event_type,
        video_position,
        email,
        completion_percentage,
        milestone,
      });
      return NextResponse.json({ success: true, persisted: false });
    }

    // Insert tracking event to database
    await db.insert(vslTracking).values({
      sessionId: session_id,
      eventType: event_type,
      videoPosition: video_position || 0,
      videoDuration: video_duration || 0,
      completionPercentage: completion_percentage || 0,
      milestone: milestone || null,
      email: email || null,
      userAgent: request.headers.get('user-agent') || null,
      ipAddress: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || null,
    });

    return NextResponse.json({ success: true, persisted: true });
  } catch (error) {
    console.error('VSL tracking error:', error);
    return NextResponse.json(
      { error: 'Failed to track video event' },
      { status: 500 }
    );
  }
}

// No GET (removed 2026-12-01). It returned every event for any session_id
// or email: the email, IP address, user agent and viewing history, to
// anyone, with no sign-in. Nothing read it: the site only POSTs here, and
// the portal reads vsl_tracking from the database directly. Without a
// handler, Next answers GET with 405.

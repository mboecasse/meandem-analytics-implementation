import { NextRequest, NextResponse } from 'next/server';

// Key to access the /collect/secure endpoint, used in a header named 'Authorization' with the value 'supersecretkey'
const ANALYTICS_API_KEY = 'supersecretkey';

export async function POST(req: NextRequest) {
  if (req.method !== 'POST') {
    return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
  }

  try {
    const body = await req.json();

    // Forward to secure analytics endpoint with authorization
    const response = await fetch('http://localhost:4000/collect/secure', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': ANALYTICS_API_KEY
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      throw new Error(`Analytics endpoint returned ${response.status}`);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({
      error: 'Failed to forward analytics event',
      details: err instanceof Error ? err.message : String(err),
    }, { status: 500 });
  }
}

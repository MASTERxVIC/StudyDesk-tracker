export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import TimerSession from '@/models/TimerSession';

// Phone-PC timer sync ka server point.
// GET  -> current session state (na ho to empty default)
// PUT  -> nayi state likho, lekin sirf tab jab updatedAtMs purane se
//         naya ya barabar ho (last-write-wins; purani state nayi ko
//         overwrite nahi kar sakti). Response me hamesha stored
//         state wapas jaati hai taaki client confirm kar sake.

const DEFAULT_STATE = {
  key: 'current',
  date: '',
  anchor: -1,
  pauseStart: -1,
  pausedTotal: 0,
  shifts: [],
  accumMs: 0,
  accumAnchor: -1,
  updatedAtMs: 0,
  device: '',
};

function sanitize(body) {
  const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
  const shifts = Array.isArray(body.shifts)
    ? body.shifts
        .filter((s) => s && Number.isFinite(s.from) && Number.isFinite(s.by))
        .map((s) => ({ from: Math.trunc(s.from), by: Math.trunc(s.by) }))
        .slice(0, 50)
    : [];
  return {
    key: 'current',
    date: typeof body.date === 'string' ? body.date.slice(0, 10) : '',
    anchor: num(body.anchor, -1),
    pauseStart: num(body.pauseStart, -1),
    pausedTotal: Math.max(0, num(body.pausedTotal, 0)),
    shifts,
    accumMs: Math.max(0, num(body.accumMs, 0)),
    accumAnchor: num(body.accumAnchor, -1),
    updatedAtMs: Math.max(0, num(body.updatedAtMs, 0)),
    device: typeof body.device === 'string' ? body.device.slice(0, 20) : '',
  };
}

export async function GET() {
  await dbConnect();
  const doc = await TimerSession.findOne({ key: 'current' }).lean();
  return NextResponse.json(doc || DEFAULT_STATE);
}

export async function PUT(req) {
  await dbConnect();
  const raw = await req.json();
  const body = sanitize(raw);
  const existing = await TimerSession.findOne({ key: 'current' }).lean();

  // Accum-only update: study-time ka hisaab har ~20 sec me aata hai.
  // Ye session fields (anchor/pause) ko chhoota hi nahi — warna ek
  // device ka purana running-state dusre device ke pause ko undo
  // kar sakta hai. Sirf accum badhta hai, wo bhi max-wins.
  if (raw && raw.accumOnly) {
    if (
      existing &&
      body.accumAnchor > 0 &&
      body.accumAnchor === existing.anchor &&
      body.accumMs > (existing.accumMs || 0)
    ) {
      const doc = await TimerSession.findOneAndUpdate(
        { key: 'current' },
        { accumMs: body.accumMs, accumAnchor: body.accumAnchor },
        { new: true }
      ).lean();
      return NextResponse.json(doc);
    }
    return NextResponse.json(existing || DEFAULT_STATE);
  }

  // Purani state aayi hai (dusre device ne isse naya action kar diya) —
  // overwrite mat karo, current stored state hi wapas bhej do.
  if (existing && body.updatedAtMs < (existing.updatedAtMs || 0)) {
    return NextResponse.json(existing);
  }
  // Accum kabhi peeche nahi jaata: dusre device ka zyada hisaab
  // is write se mitna nahi chahiye (same session ho to max rakho).
  if (
    existing &&
    body.accumAnchor > 0 &&
    body.accumAnchor === existing.accumAnchor &&
    (existing.accumMs || 0) > body.accumMs
  ) {
    body.accumMs = existing.accumMs;
  }
  const doc = await TimerSession.findOneAndUpdate(
    { key: 'current' },
    body,
    { new: true, upsert: true, runValidators: true }
  ).lean();
  return NextResponse.json(doc);
}

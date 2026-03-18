import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { resolvedBy, resolution, resolutionNote } = await req.json();

    await db.execute({
      sql: `UPDATE employee_checks SET
        resolved_by = ?, resolved_at = ?, resolution = ?, resolution_note = ?
      WHERE id = ?`,
      args: [resolvedBy, Date.now(), resolution, resolutionNote ?? null, params.id],
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[PATCH /api/data/violations/[id]]", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

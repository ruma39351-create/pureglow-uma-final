import { NextRequest, NextResponse } from "next/server";
import sql from "@/lib/db";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ uid: string }> }
) {
  try {
    const { uid } = await params;
    const users = await sql`SELECT * FROM users WHERE firebase_uid = ${uid}`;

    if (users.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(users[0]);
  } catch (error) {
    console.error("User fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch user" }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ uid: string }> }
) {
  try {
    const { uid } = await params;
    const body = await req.json();
    const { name, phone, role } = body;

    let result;
    if (role !== undefined) {
      result = await sql`
        UPDATE users SET name = ${name || ''}, phone = ${phone || ''}, role = ${role}
        WHERE firebase_uid = ${uid} RETURNING *
      `;
    } else {
      result = await sql`
        UPDATE users SET name = ${name || ''}, phone = ${phone || ''}
        WHERE firebase_uid = ${uid} RETURNING *
      `;
    }

    if (result.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("User update error:", error);
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}

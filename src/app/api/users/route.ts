import { NextRequest, NextResponse } from "next/server";
import sql from "@/lib/db";

// Register or get user
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { firebase_uid, email, name } = body;

    // Check if user exists
    const existing = await sql`SELECT * FROM users WHERE firebase_uid = ${firebase_uid}`;

    if (existing.length > 0) {
      return NextResponse.json(existing[0]);
    }

    // Create new user
    const result = await sql`
      INSERT INTO users (firebase_uid, email, name, role)
      VALUES (${firebase_uid}, ${email}, ${name || ''}, 'user')
      RETURNING *
    `;

    return NextResponse.json(result[0], { status: 201 });
  } catch (error) {
    console.error("User create error:", error);
    return NextResponse.json({ error: "Failed to create user" }, { status: 500 });
  }
}

// Get all users (admin)
export async function GET() {
  try {
    const users = await sql`SELECT * FROM users ORDER BY created_at DESC`;
    return NextResponse.json(users);
  } catch (error) {
    console.error("Users fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}

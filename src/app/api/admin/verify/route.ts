import { NextRequest, NextResponse } from "next/server";
import sql from "@/lib/db";

const ADMIN_EMAIL = "pureglow@admin.com";

export async function POST(req: NextRequest) {
  try {
    const { firebase_uid, email } = await req.json();

    if (!firebase_uid || !email) {
      return NextResponse.json({ error: "Missing credentials" }, { status: 400 });
    }

    // Only the designated admin email can be verified as admin
    if (email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
      return NextResponse.json({ isAdmin: false, error: "Not an admin account" }, { status: 403 });
    }

    // Check if user exists in DB
    const existing = await sql`SELECT id, role FROM users WHERE firebase_uid = ${firebase_uid}`;

    if (existing.length > 0) {
      // User exists — ensure role is admin
      if (existing[0].role !== "admin") {
        await sql`UPDATE users SET role = 'admin' WHERE firebase_uid = ${firebase_uid}`;
      }
    } else {
      // User doesn't exist in DB yet — create with admin role
      await sql`
        INSERT INTO users (firebase_uid, email, name, role)
        VALUES (${firebase_uid}, ${email}, 'Admin', 'admin')
        ON CONFLICT (email) DO UPDATE SET role = 'admin', firebase_uid = ${firebase_uid}
      `;
    }

    // Return the updated user
    const user = await sql`SELECT * FROM users WHERE firebase_uid = ${firebase_uid}`;
    return NextResponse.json({ isAdmin: true, user: user[0] });
  } catch (error) {
    console.error("Admin verify error:", error);
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import sql from "@/lib/db";

export async function GET() {
  try {
    const categories = await sql`SELECT DISTINCT category FROM products ORDER BY category`;
    return NextResponse.json(categories.map((c) => (c as { category: string }).category));
  } catch (error) {
    console.error("Categories fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch categories" }, { status: 500 });
  }
}

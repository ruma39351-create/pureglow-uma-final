import { NextResponse } from "next/server";
import sql from "@/lib/db";

export async function GET() {
  try {
    const categories = await sql`SELECT DISTINCT category FROM products ORDER BY category`;
    return NextResponse.json(categories.map((c) => (c as { category: string }).category));
  } catch (error: any) {
    console.error("Categories fetch error:", error.message);
    return NextResponse.json(
      { 
        error: "Failed to fetch categories",
        details: error.message 
      }, 
      { status: 500 }
    );
  }
}

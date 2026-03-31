import { NextRequest, NextResponse } from "next/server";
import sql from "@/lib/db";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    const { productId } = await params;
    const reviews = await sql`
      SELECT * FROM reviews WHERE product_id = ${parseInt(productId)} ORDER BY created_at DESC
    `;
    return NextResponse.json(reviews);
  } catch (error) {
    console.error("Reviews fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch reviews" }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    const { productId } = await params;
    const body = await req.json();
    const { user_id, user_name, rating, comment } = body;

    const result = await sql`
      INSERT INTO reviews (product_id, user_id, user_name, rating, comment)
      VALUES (${parseInt(productId)}, ${user_id}, ${user_name}, ${rating}, ${comment})
      RETURNING *
    `;

    // Update product rating
    const avgRating = await sql`
      SELECT AVG(rating) as avg_rating, COUNT(*) as count FROM reviews WHERE product_id = ${parseInt(productId)}
    `;

    await sql`
      UPDATE products
      SET rating = ${parseFloat(avgRating[0].avg_rating)}, reviews_count = ${parseInt(avgRating[0].count)}
      WHERE id = ${parseInt(productId)}
    `;

    return NextResponse.json(result[0], { status: 201 });
  } catch (error) {
    console.error("Review create error:", error);
    return NextResponse.json({ error: "Failed to create review" }, { status: 500 });
  }
}

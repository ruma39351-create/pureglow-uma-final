import { NextResponse } from "next/server";
import sql from "@/lib/db";

export async function GET() {
  try {
    const totalRevenue = await sql`SELECT COALESCE(SUM(total_amount), 0) as total FROM orders WHERE status != 'cancelled'`;
    const totalOrders = await sql`SELECT COUNT(*) as count FROM orders`;
    const totalProducts = await sql`SELECT COUNT(*) as count FROM products`;
    const pendingOrders = await sql`SELECT COUNT(*) as count FROM orders WHERE status = 'pending'`;
    const totalUsers = await sql`SELECT COUNT(*) as count FROM users`;
    const recentOrders = await sql`SELECT * FROM orders ORDER BY created_at DESC LIMIT 5`;

    return NextResponse.json({
      totalRevenue: parseFloat(totalRevenue[0].total),
      totalOrders: parseInt(totalOrders[0].count),
      totalProducts: parseInt(totalProducts[0].count),
      pendingOrders: parseInt(pendingOrders[0].count),
      totalUsers: parseInt(totalUsers[0].count),
      recentOrders,
    });
  } catch (error) {
    console.error("Dashboard fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch dashboard data" }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import sql from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { user_id, total_amount, name, phone, address, city, pincode, payment_method, items } = body;

    // Create order
    const orderResult = await sql`
      INSERT INTO orders (user_id, total_amount, name, phone, address, city, pincode, payment_method, status)
      VALUES (${user_id}, ${total_amount}, ${name}, ${phone}, ${address}, ${city}, ${pincode}, ${payment_method}, 'pending')
      RETURNING *
    `;

    const order = orderResult[0];

    // Create order items and reduce stock
    for (const item of items) {
      await sql`
        INSERT INTO order_items (order_id, product_id, product_name, product_image, quantity, price)
        VALUES (${order.id}, ${item.product_id}, ${item.product_name}, ${item.product_image}, ${item.quantity}, ${item.price})
      `;

      // Reduce stock
      await sql`
        UPDATE products SET stock = stock - ${item.quantity} WHERE id = ${item.product_id} AND stock >= ${item.quantity}
      `;
    }

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    console.error("Order create error:", error);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}

// Get orders (all for admin, user-specific with query param)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("user_id");

    let orders;
    if (userId) {
      orders = await sql`SELECT * FROM orders WHERE user_id = ${userId} ORDER BY created_at DESC`;
    } else {
      orders = await sql`SELECT * FROM orders ORDER BY created_at DESC`;
    }

    return NextResponse.json(orders);
  } catch (error) {
    console.error("Orders fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}

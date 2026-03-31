import { NextRequest, NextResponse } from "next/server";
import sql from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const sort = searchParams.get("sort");

    const searchPattern = search ? `%${search.toLowerCase()}%` : null;
    const hasCategory = category && category !== "all";

    let products;

    // Use tagged templates for type safety — branch by sort option
    if (hasCategory && searchPattern) {
      switch (sort) {
        case "price-low":
          products = await sql`SELECT * FROM products WHERE category = ${category} AND (LOWER(name) LIKE ${searchPattern} OR LOWER(description) LIKE ${searchPattern}) ORDER BY price ASC`;
          break;
        case "price-high":
          products = await sql`SELECT * FROM products WHERE category = ${category} AND (LOWER(name) LIKE ${searchPattern} OR LOWER(description) LIKE ${searchPattern}) ORDER BY price DESC`;
          break;
        case "rating":
          products = await sql`SELECT * FROM products WHERE category = ${category} AND (LOWER(name) LIKE ${searchPattern} OR LOWER(description) LIKE ${searchPattern}) ORDER BY rating DESC`;
          break;
        default:
          products = await sql`SELECT * FROM products WHERE category = ${category} AND (LOWER(name) LIKE ${searchPattern} OR LOWER(description) LIKE ${searchPattern}) ORDER BY created_at DESC`;
      }
    } else if (hasCategory) {
      switch (sort) {
        case "price-low":
          products = await sql`SELECT * FROM products WHERE category = ${category} ORDER BY price ASC`;
          break;
        case "price-high":
          products = await sql`SELECT * FROM products WHERE category = ${category} ORDER BY price DESC`;
          break;
        case "rating":
          products = await sql`SELECT * FROM products WHERE category = ${category} ORDER BY rating DESC`;
          break;
        default:
          products = await sql`SELECT * FROM products WHERE category = ${category} ORDER BY created_at DESC`;
      }
    } else if (searchPattern) {
      switch (sort) {
        case "price-low":
          products = await sql`SELECT * FROM products WHERE (LOWER(name) LIKE ${searchPattern} OR LOWER(description) LIKE ${searchPattern}) ORDER BY price ASC`;
          break;
        case "price-high":
          products = await sql`SELECT * FROM products WHERE (LOWER(name) LIKE ${searchPattern} OR LOWER(description) LIKE ${searchPattern}) ORDER BY price DESC`;
          break;
        case "rating":
          products = await sql`SELECT * FROM products WHERE (LOWER(name) LIKE ${searchPattern} OR LOWER(description) LIKE ${searchPattern}) ORDER BY rating DESC`;
          break;
        default:
          products = await sql`SELECT * FROM products WHERE (LOWER(name) LIKE ${searchPattern} OR LOWER(description) LIKE ${searchPattern}) ORDER BY created_at DESC`;
      }
    } else {
      switch (sort) {
        case "price-low":
          products = await sql`SELECT * FROM products ORDER BY price ASC`;
          break;
        case "price-high":
          products = await sql`SELECT * FROM products ORDER BY price DESC`;
          break;
        case "rating":
          products = await sql`SELECT * FROM products ORDER BY rating DESC`;
          break;
        default:
          products = await sql`SELECT * FROM products ORDER BY created_at DESC`;
      }
    }

    return NextResponse.json(products);
  } catch (error) {
    console.error("Products fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, description, price, stock, category, image, ingredients } = body;

    const result = await sql`
      INSERT INTO products (name, description, price, stock, category, image, ingredients)
      VALUES (${name}, ${description}, ${price}, ${stock}, ${category}, ${image}, ${ingredients})
      RETURNING *
    `;

    return NextResponse.json(result[0], { status: 201 });
  } catch (error) {
    console.error("Product create error:", error);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}

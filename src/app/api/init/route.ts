import { NextResponse } from "next/server";
import sql from "@/lib/db";

const ADMIN_EMAIL = "pureglow@admin.com";
const ADMIN_PASSWORD = "Pur5Glow";

async function seedAdminUser() {
  // Check if admin already exists in DB with admin role
  const existing = await sql`SELECT id, role FROM users WHERE email = ${ADMIN_EMAIL}`;
  if (existing.length > 0 && existing[0].role === "admin") return "Admin user already exists";

  // If user exists but is not admin, upgrade them
  if (existing.length > 0) {
    await sql`UPDATE users SET role = 'admin' WHERE email = ${ADMIN_EMAIL}`;
    return "Existing user upgraded to admin";
  }

  // Create user in Firebase Auth via REST API
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!apiKey) return "Firebase API key not configured";

  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        returnSecureToken: true,
      }),
    }
  );

  const data = await res.json();

  if (!res.ok) {
    // If user already exists in Firebase Auth, get their UID
    if (data?.error?.message === "EMAIL_EXISTS") {
      // Sign in to get the UID
      const signInRes = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: ADMIN_EMAIL,
            password: ADMIN_PASSWORD,
            returnSecureToken: true,
          }),
        }
      );
      const signInData = await signInRes.json();
      if (!signInRes.ok) return `Firebase sign-in failed: ${signInData?.error?.message}`;

      await sql`
        INSERT INTO users (firebase_uid, email, name, role)
        VALUES (${signInData.localId}, ${ADMIN_EMAIL}, 'Admin', 'admin')
        ON CONFLICT (email) DO UPDATE SET role = 'admin'
      `;
      return "Admin user synced from existing Firebase account";
    }
    return `Firebase error: ${data?.error?.message}`;
  }

  // Update display name
  await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:update?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idToken: data.idToken,
        displayName: "Admin",
      }),
    }
  );

  // Insert admin user into DB
  await sql`
    INSERT INTO users (firebase_uid, email, name, role)
    VALUES (${data.localId}, ${ADMIN_EMAIL}, 'Admin', 'admin')
    ON CONFLICT (email) DO UPDATE SET role = 'admin', firebase_uid = ${data.localId}
  `;

  return "Admin user created successfully";
}

export async function GET() {
  try {
    // Create users table
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        firebase_uid VARCHAR(255) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL DEFAULT '',
        phone VARCHAR(20) DEFAULT '',
        role VARCHAR(10) NOT NULL DEFAULT 'user',
        created_at TIMESTAMP DEFAULT NOW()
      )
    `;

    // Create products table
    await sql`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT DEFAULT '',
        price DECIMAL(10,2) NOT NULL DEFAULT 0,
        stock INTEGER NOT NULL DEFAULT 0,
        category VARCHAR(100) NOT NULL DEFAULT 'General',
        image TEXT DEFAULT '',
        ingredients TEXT DEFAULT '',
        rating DECIMAL(3,2) DEFAULT 0,
        reviews_count INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `;

    // Create orders table
    await sql`
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL,
        total_amount DECIMAL(10,2) NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'pending',
        name VARCHAR(255) NOT NULL,
        phone VARCHAR(20) NOT NULL,
        address TEXT NOT NULL,
        city VARCHAR(100) NOT NULL,
        pincode VARCHAR(10) NOT NULL,
        payment_method VARCHAR(50) NOT NULL DEFAULT 'cod',
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `;

    // Create order_items table
    await sql`
      CREATE TABLE IF NOT EXISTS order_items (
        id SERIAL PRIMARY KEY,
        order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
        product_id INTEGER REFERENCES products(id),
        product_name VARCHAR(255) NOT NULL,
        product_image TEXT DEFAULT '',
        quantity INTEGER NOT NULL,
        price DECIMAL(10,2) NOT NULL
      )
    `;

    // Create reviews table
    await sql`
      CREATE TABLE IF NOT EXISTS reviews (
        id SERIAL PRIMARY KEY,
        product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
        user_id VARCHAR(255) NOT NULL,
        user_name VARCHAR(255) NOT NULL DEFAULT 'Anonymous',
        rating INTEGER NOT NULL DEFAULT 5,
        comment TEXT DEFAULT '',
        created_at TIMESTAMP DEFAULT NOW()
      )
    `;

    // Seed sample products if table is empty
    const existingProducts = await sql`SELECT COUNT(*) as count FROM products`;
    if (parseInt(existingProducts[0].count) === 0) {
      await sql`
        INSERT INTO products (name, description, price, stock, category, image, ingredients, rating, reviews_count) VALUES
        ('Rose Petal Moisturizer', 'A luxurious moisturizer infused with real rose petals for deep hydration and a radiant glow. Perfect for all skin types.', 1299.00, 50, 'Moisturizers', 'https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?w=500', 'Rose Water, Hyaluronic Acid, Vitamin E, Shea Butter, Jojoba Oil', 4.5, 128),
        ('Vitamin C Brightening Serum', 'Powerful vitamin C serum that brightens skin, reduces dark spots, and provides antioxidant protection.', 1899.00, 35, 'Serums', 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500', 'Vitamin C (20%), Ferulic Acid, Vitamin E, Hyaluronic Acid', 4.8, 256),
        ('Lavender Night Cream', 'Rejuvenating night cream with lavender extract that repairs skin while you sleep.', 1599.00, 40, 'Moisturizers', 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=500', 'Lavender Oil, Retinol, Peptides, Ceramides, Squalane', 4.3, 89),
        ('Gentle Foam Cleanser', 'A mild, pH-balanced foam cleanser that removes impurities without stripping natural oils.', 699.00, 80, 'Cleansers', 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=500', 'Green Tea Extract, Aloe Vera, Chamomile, Glycerin', 4.6, 312),
        ('Hydrating Lip Balm Set', 'Set of 3 nourishing lip balms in Rose, Honey, and Vanilla flavors.', 499.00, 100, 'Lip Care', 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=500', 'Beeswax, Coconut Oil, Vitamin E, Natural Flavors', 4.7, 178),
        ('SPF 50 Sunscreen Gel', 'Lightweight, non-greasy sunscreen gel with broad-spectrum SPF 50 protection.', 899.00, 60, 'Sunscreen', 'https://images.unsplash.com/photo-1532947974-1e8d2e2e20e7?w=500', 'Zinc Oxide, Titanium Dioxide, Aloe Vera, Niacinamide', 4.4, 445),
        ('Retinol Anti-Aging Cream', 'Advanced anti-aging cream with encapsulated retinol for smoother, firmer skin.', 2499.00, 25, 'Anti-Aging', 'https://images.unsplash.com/photo-1570194065650-d99fb4b38b17?w=500', 'Retinol 0.5%, Peptides, Hyaluronic Acid, Niacinamide, Squalane', 4.6, 167),
        ('Charcoal Deep Cleansing Mask', 'Activated charcoal mask that draws out impurities and minimizes pores.', 799.00, 55, 'Masks', 'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=500', 'Activated Charcoal, Kaolin Clay, Tea Tree Oil, Witch Hazel', 4.2, 203),
        ('Hyaluronic Acid Serum', 'Multi-weight hyaluronic acid serum for intense hydration at every skin layer.', 1699.00, 45, 'Serums', 'https://images.unsplash.com/photo-1615397349754-cfa2066a298e?w=500', 'Hyaluronic Acid (3 weights), B5, Aloe Vera, Ceramides', 4.9, 534),
        ('Coconut Body Lotion', 'Rich body lotion with organic coconut oil for silky smooth skin all day.', 599.00, 70, 'Body Care', 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=500', 'Organic Coconut Oil, Shea Butter, Vitamin E, Almond Oil', 4.5, 289),
        ('Eye Contour Cream', 'Targeted eye cream that reduces dark circles, puffiness, and fine lines.', 1999.00, 30, 'Eye Care', 'https://images.unsplash.com/photo-1631729371254-42c2892f0e6e?w=500', 'Caffeine, Peptides, Vitamin K, Retinaldehyde, Cucumber Extract', 4.4, 156),
        ('Niacinamide Pore Minimizer', 'Concentrated niacinamide treatment that refines pores and controls oil production.', 1199.00, 42, 'Serums', 'https://images.unsplash.com/photo-1617897903246-719242758050?w=500', 'Niacinamide 10%, Zinc PCA, Hyaluronic Acid, Panthenol', 4.7, 398)
      `;
    }

    // Seed admin user
    const adminResult = await seedAdminUser();

    return NextResponse.json({ 
      message: "Database initialized successfully",
      admin: adminResult 
    });
  } catch (error) {
    console.error("DB init error:", error);
    return NextResponse.json({ error: "Failed to initialize database" }, { status: 500 });
  }
}

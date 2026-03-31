export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  image: string;
  ingredients: string;
  rating: number;
  reviews_count: number;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  product_name: string;
  product_image: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: number;
  user_id: string;
  total_amount: number;
  status: "pending" | "packed" | "shipped" | "delivered" | "cancelled";
  name: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
  payment_method: string;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
}

export interface UserProfile {
  id: number;
  firebase_uid: string;
  email: string;
  name: string;
  phone: string;
  role: "user" | "admin";
  created_at: string;
}

export interface Review {
  id: number;
  product_id: number;
  user_id: string;
  user_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

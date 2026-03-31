"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Star, Sparkles, Shield, Truck, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Product } from "@/lib/types";

const categories = [
  { name: "Moisturizers", icon: "💧", color: "from-blue-100 to-blue-50" },
  { name: "Serums", icon: "✨", color: "from-purple-100 to-purple-50" },
  { name: "Cleansers", icon: "🫧", color: "from-cyan-100 to-cyan-50" },
  { name: "Sunscreen", icon: "☀️", color: "from-yellow-100 to-yellow-50" },
  { name: "Masks", icon: "🎭", color: "from-green-100 to-green-50" },
  { name: "Lip Care", icon: "💋", color: "from-pink-100 to-pink-50" },
];

const features = [
  { icon: Leaf, title: "Natural Ingredients", desc: "100% organic & cruelty-free products" },
  { icon: Shield, title: "Dermatologist Tested", desc: "Safe for all skin types" },
  { icon: Truck, title: "Free Delivery", desc: "On orders above ₹999" },
  { icon: Sparkles, title: "Premium Quality", desc: "Luxury skincare at best prices" },
];

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products?sort=rating")
      .then((res) => res.json())
      .then((data) => {
        setProducts(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-pink-50 via-rose-50 to-amber-50">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-10 h-72 w-72 rounded-full bg-pink-300 blur-3xl" />
          <div className="absolute bottom-10 right-10 h-96 w-96 rounded-full bg-rose-200 blur-3xl" />
          <div className="absolute top-40 right-40 h-64 w-64 rounded-full bg-amber-200 blur-3xl" />
        </div>

        <div className="container relative mx-auto px-4 py-20 md:py-32">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-6"
            >
              <Badge className="bg-pink-100 text-pink-700 border-pink-200 rounded-full px-4 py-1">
                ✨ New Collection 2026
              </Badge>
              <h1 className="text-4xl md:text-6xl font-bold leading-tight">
                <span className="text-gray-800">Unlock Your</span>
                <br />
                <span className="bg-gradient-to-r from-pink-500 to-rose-500 bg-clip-text text-transparent">
                  Natural Glow
                </span>
              </h1>
              <p className="text-gray-500 text-lg max-w-md leading-relaxed">
                Premium skincare crafted with nature&apos;s finest ingredients. Experience the
                transformation your skin deserves.
              </p>
              <div className="flex items-center gap-4">
                <Link href="/products">
                  <Button className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white rounded-full px-8 py-6 text-base shadow-lg shadow-pink-200">
                    Shop Now <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/products?category=Serums">
                  <Button variant="outline" className="rounded-full px-8 py-6 text-base border-pink-200 text-pink-600 hover:bg-pink-50">
                    Bestsellers
                  </Button>
                </Link>
              </div>
              <div className="flex items-center gap-6 pt-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-800">10K+</p>
                  <p className="text-xs text-gray-400">Happy Customers</p>
                </div>
                <div className="h-10 w-px bg-pink-200" />
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-800">100+</p>
                  <p className="text-xs text-gray-400">Products</p>
                </div>
                <div className="h-10 w-px bg-pink-200" />
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-800">4.8⭐</p>
                  <p className="text-xs text-gray-400">Avg Rating</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative hidden md:block"
            >
              <div className="relative h-[500px] w-full">
                <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-pink-200 to-rose-100 rotate-3 shadow-xl" />
                <div className="absolute inset-0 rounded-3xl overflow-hidden -rotate-2">
                  <img
                    src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600"
                    alt="PureGlow Beauty Products"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="border-pink-100 hover:border-pink-200 transition-colors text-center p-6 shadow-none">
                  <CardContent className="p-0 space-y-3">
                    <div className="mx-auto h-12 w-12 rounded-full bg-pink-50 flex items-center justify-center">
                      <feature.icon className="h-6 w-6 text-pink-500" />
                    </div>
                    <h3 className="font-semibold text-gray-800 text-sm">{feature.title}</h3>
                    <p className="text-xs text-gray-400">{feature.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-gradient-to-b from-white to-pink-50/50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-gray-800">Shop by Category</h2>
            <p className="text-gray-400 mt-2">Find the perfect products for your skincare routine</p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat, i) => (
              <motion.div
                key={cat.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <Link href={`/products?category=${cat.name}`}>
                  <Card className={`bg-gradient-to-b ${cat.color} border-0 hover:shadow-md transition-all hover:-translate-y-1 cursor-pointer`}>
                    <CardContent className="p-6 text-center">
                      <span className="text-3xl">{cat.icon}</span>
                      <p className="mt-2 text-sm font-medium text-gray-700">{cat.name}</p>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="flex items-center justify-between mb-12"
          >
            <div>
              <h2 className="text-3xl font-bold text-gray-800">Featured Products</h2>
              <p className="text-gray-400 mt-2">Our most loved skincare essentials</p>
            </div>
            <Link href="/products">
              <Button variant="outline" className="rounded-full border-pink-200 text-pink-600 hover:bg-pink-50">
                View All <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </motion.div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <Card key={i} className="animate-pulse">
                  <div className="h-56 bg-gray-100 rounded-t-xl" />
                  <CardContent className="p-4 space-y-3">
                    <div className="h-4 bg-gray-100 rounded w-3/4" />
                    <div className="h-3 bg-gray-100 rounded w-1/2" />
                    <div className="h-4 bg-gray-100 rounded w-1/4" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.slice(0, 8).map((product, i) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link href={`/products/${product.id}`}>
                    <Card className="group overflow-hidden border-pink-100 hover:border-pink-200 hover:shadow-lg transition-all duration-300 cursor-pointer">
                      <div className="relative h-56 overflow-hidden bg-pink-50">
                        <img
                          src={product.image || "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=400"}
                          alt={product.name}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        {product.stock < 10 && product.stock > 0 && (
                          <Badge className="absolute top-3 left-3 bg-amber-500 text-white border-0 text-[10px]">
                            Few Left
                          </Badge>
                        )}
                        {product.stock === 0 && (
                          <Badge className="absolute top-3 left-3 bg-red-500 text-white border-0 text-[10px]">
                            Out of Stock
                          </Badge>
                        )}
                      </div>
                      <CardContent className="p-4">
                        <p className="text-xs text-pink-500 font-medium mb-1">{product.category}</p>
                        <h3 className="font-semibold text-gray-800 line-clamp-1 group-hover:text-pink-600 transition-colors">
                          {product.name}
                        </h3>
                        <div className="flex items-center gap-1 mt-1">
                          <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
                          <span className="text-xs text-gray-500">
                            {product.rating} ({product.reviews_count})
                          </span>
                        </div>
                        <p className="mt-2 text-lg font-bold text-gray-800">
                          ₹{Number(product.price).toLocaleString("en-IN")}
                        </p>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Promo Banner */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Card className="bg-gradient-to-r from-pink-500 to-rose-500 border-0 overflow-hidden">
              <CardContent className="p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="text-white space-y-3 text-center md:text-left">
                  <Badge className="bg-white/20 text-white border-white/30 rounded-full">
                    Limited Time Offer
                  </Badge>
                  <h3 className="text-3xl md:text-4xl font-bold">Get 20% Off</h3>
                  <p className="text-pink-100 text-lg">
                    On your first order! Use code <span className="font-bold text-white">GLOW20</span>
                  </p>
                </div>
                <Link href="/products">
                  <Button className="bg-white text-pink-600 hover:bg-pink-50 rounded-full px-8 py-6 text-base font-semibold shadow-lg">
                    Shop Now <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

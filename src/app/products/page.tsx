"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, Star, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Product } from "@/lib/types";

function ProductsContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "all";

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState("newest");

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      const params = new URLSearchParams();
      if (category !== "all") params.set("category", category);
      if (search) params.set("search", search);
      if (sort) params.set("sort", sort);

      try {
        const res = await fetch(`/api/products?${params.toString()}`);
        const data = await res.json();
        setProducts(Array.isArray(data) ? data : []);
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [category, sort, search]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50/50 to-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-800">Our Products</h1>
          <p className="text-gray-400 mt-1">
            Discover premium skincare for your daily routine
          </p>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col md:flex-row gap-4 mb-8"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 border-pink-100 focus:border-pink-300 rounded-xl"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex gap-3">
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="w-[180px] border-pink-100 rounded-xl">
                <SlidersHorizontal className="mr-2 h-4 w-4 text-pink-400" />
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger className="w-[180px] border-pink-100 rounded-xl">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
                <SelectItem value="rating">Highest Rated</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </motion.div>

        {/* Active filters */}
        {(category !== "all" || search) && (
          <div className="flex items-center gap-2 mb-6">
            <span className="text-sm text-gray-400">Active filters:</span>
            {category !== "all" && (
              <Badge
                variant="secondary"
                className="bg-pink-100 text-pink-600 cursor-pointer hover:bg-pink-200"
                onClick={() => setCategory("all")}
              >
                {category} <X className="ml-1 h-3 w-3" />
              </Badge>
            )}
            {search && (
              <Badge
                variant="secondary"
                className="bg-pink-100 text-pink-600 cursor-pointer hover:bg-pink-200"
                onClick={() => setSearch("")}
              >
                &quot;{search}&quot; <X className="ml-1 h-3 w-3" />
              </Badge>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setCategory("all");
                setSearch("");
              }}
              className="text-xs text-gray-400 hover:text-pink-600"
            >
              Clear all
            </Button>
          </div>
        )}

        {/* Products Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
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
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-lg text-gray-400">No products found.</p>
            <Button
              onClick={() => {
                setCategory("all");
                setSearch("");
              }}
              className="mt-4 bg-pink-500 hover:bg-pink-600 text-white rounded-full"
            >
              Clear Filters
            </Button>
          </div>
        ) : (
          <>
            <p className="text-sm text-gray-400 mb-4">{products.length} products found</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product, i) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                >
                  <Link href={`/products/${product.id}`}>
                    <Card className="group overflow-hidden border-pink-100 hover:border-pink-200 hover:shadow-lg transition-all duration-300 cursor-pointer h-full">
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
                        <p className="text-xs text-gray-400 line-clamp-2 mt-1">{product.description}</p>
                        <div className="flex items-center gap-1 mt-2">
                          <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
                          <span className="text-xs text-gray-500">
                            {product.rating} ({product.reviews_count} reviews)
                          </span>
                        </div>
                        <div className="flex items-center justify-between mt-3">
                          <p className="text-lg font-bold text-gray-800">
                            ₹{Number(product.price).toLocaleString("en-IN")}
                          </p>
                          <Badge
                            variant="outline"
                            className={`text-[10px] ${
                              product.stock > 0
                                ? "border-green-200 text-green-600"
                                : "border-red-200 text-red-600"
                            }`}
                          >
                            {product.stock > 0 ? "In Stock" : "Out of Stock"}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500" /></div>}>
      <ProductsContent />
    </Suspense>
  );
}

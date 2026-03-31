"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Star,
  ShoppingCart,
  Zap,
  Minus,
  Plus,
  ArrowLeft,
  Package,
  Leaf,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Product, Review } from "@/lib/types";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);
  const { addToCart } = useCart();
  const { user, dbUser } = useAuth();
  const router = useRouter();

  useEffect(() => {
    Promise.all([
      fetch(`/api/products/${id}`).then((r) => r.json()),
      fetch(`/api/reviews/${id}`).then((r) => r.json()),
    ])
      .then(([productData, reviewsData]) => {
        setProduct(productData);
        setReviews(Array.isArray(reviewsData) ? reviewsData : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, quantity);
    toast.success(`${product.name} added to cart!`);
  };

  const handleBuyNow = () => {
    if (!product) return;
    addToCart(product, quantity);
    router.push("/checkout");
  };

  const handleSubmitReview = async () => {
    if (!user || !product) {
      toast.error("Please login to leave a review.");
      return;
    }
    if (!reviewText.trim()) {
      toast.error("Please write a review.");
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/reviews/${product.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user.uid,
          user_name: dbUser?.name || user.displayName || "Anonymous",
          rating: reviewRating,
          comment: reviewText,
        }),
      });
      if (res.ok) {
        const newReview = await res.json();
        setReviews([newReview, ...reviews]);
        setReviewText("");
        setReviewRating(5);
        toast.success("Review submitted!");
      }
    } catch {
      toast.error("Failed to submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-8 animate-pulse">
          <div className="h-[500px] bg-gray-100 rounded-2xl" />
          <div className="space-y-4">
            <div className="h-8 bg-gray-100 rounded w-3/4" />
            <div className="h-4 bg-gray-100 rounded w-1/2" />
            <div className="h-6 bg-gray-100 rounded w-1/4" />
            <div className="h-20 bg-gray-100 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-lg text-gray-400">Product not found.</p>
        <Button onClick={() => router.push("/products")} className="mt-4 bg-pink-500 text-white rounded-full">
          Back to Products
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50/30 to-white">
      <div className="container mx-auto px-4 py-8">
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="mb-6 text-gray-500 hover:text-pink-600"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>

        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
          {/* Product Image */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="relative rounded-2xl overflow-hidden bg-pink-50 aspect-square">
              <img
                src={product.image || "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=600"}
                alt={product.name}
                className="h-full w-full object-cover"
              />
              {product.stock < 10 && product.stock > 0 && (
                <Badge className="absolute top-4 left-4 bg-amber-500 text-white border-0">
                  Only {product.stock} left
                </Badge>
              )}
              {product.stock === 0 && (
                <Badge className="absolute top-4 left-4 bg-red-500 text-white border-0">
                  Out of Stock
                </Badge>
              )}
            </div>
          </motion.div>

          {/* Product Details */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div>
              <Badge className="bg-pink-100 text-pink-600 border-pink-200 rounded-full mb-3">
                {product.category}
              </Badge>
              <h1 className="text-3xl font-bold text-gray-800">{product.name}</h1>
              <div className="flex items-center gap-2 mt-2">
                <div className="flex items-center">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-4 w-4 ${
                        star <= Math.round(Number(product.rating))
                          ? "text-amber-400 fill-amber-400"
                          : "text-gray-200"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm text-gray-500">
                  {product.rating} ({product.reviews_count} reviews)
                </span>
              </div>
            </div>

            <div className="flex items-baseline gap-3">
              <p className="text-3xl font-bold text-gray-800">
                ₹{Number(product.price).toLocaleString("en-IN")}
              </p>
              <p className="text-lg text-gray-400 line-through">
                ₹{Math.round(Number(product.price) * 1.3).toLocaleString("en-IN")}
              </p>
              <Badge className="bg-green-100 text-green-700 border-0">30% OFF</Badge>
            </div>

            <p className="text-gray-500 leading-relaxed">{product.description}</p>

            <div className="flex items-center gap-6 text-sm text-gray-500">
              <div className="flex items-center gap-1">
                <Package className="h-4 w-4 text-pink-400" />
                {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
              </div>
              <div className="flex items-center gap-1">
                <Leaf className="h-4 w-4 text-green-400" />
                Organic
              </div>
              <div className="flex items-center gap-1">
                <Shield className="h-4 w-4 text-blue-400" />
                Tested
              </div>
            </div>

            <Separator className="bg-pink-100" />

            {/* Quantity Selector */}
            {product.stock > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-gray-600">Quantity:</span>
                  <div className="flex items-center gap-2 border border-pink-200 rounded-full px-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-full"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="w-8 text-center font-medium">{quantity}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-full"
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button
                    onClick={handleAddToCart}
                    variant="outline"
                    className="flex-1 rounded-full border-pink-300 text-pink-600 hover:bg-pink-50 py-6"
                  >
                    <ShoppingCart className="mr-2 h-5 w-5" /> Add to Cart
                  </Button>
                  <Button
                    onClick={handleBuyNow}
                    className="flex-1 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white rounded-full py-6"
                  >
                    <Zap className="mr-2 h-5 w-5" /> Buy Now
                  </Button>
                </div>
              </div>
            )}

            {/* Ingredients */}
            {product.ingredients && (
              <Card className="border-pink-100">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Leaf className="h-4 w-4 text-green-500" /> Key Ingredients
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {product.ingredients.split(",").map((ing, i) => (
                      <Badge key={i} variant="outline" className="rounded-full border-pink-200 text-gray-600">
                        {ing.trim()}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </motion.div>
        </div>

        {/* Reviews Section */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            Customer Reviews ({reviews.length})
          </h2>

          {/* Write Review */}
          {user && (
            <Card className="mb-8 border-pink-100">
              <CardContent className="p-6 space-y-4">
                <h3 className="font-semibold text-gray-700">Write a Review</h3>
                <div className="flex items-center gap-2">
                  <Label className="text-sm text-gray-500">Rating:</Label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button key={star} onClick={() => setReviewRating(star)}>
                        <Star
                          className={`h-5 w-5 cursor-pointer transition-colors ${
                            star <= reviewRating ? "text-amber-400 fill-amber-400" : "text-gray-200"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <Textarea
                  placeholder="Share your experience with this product..."
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  className="border-pink-100 focus:border-pink-300 rounded-xl"
                />
                <Button
                  onClick={handleSubmitReview}
                  disabled={submittingReview}
                  className="bg-pink-500 hover:bg-pink-600 text-white rounded-full"
                >
                  {submittingReview ? "Submitting..." : "Submit Review"}
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Reviews List */}
          <div className="space-y-4">
            {reviews.length === 0 ? (
              <p className="text-gray-400 text-center py-8">No reviews yet. Be the first to review!</p>
            ) : (
              reviews.map((review) => (
                <Card key={review.id} className="border-pink-100">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full bg-pink-100 flex items-center justify-center font-semibold text-pink-600 text-sm">
                          {review.user_name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-sm text-gray-700">{review.user_name}</p>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`h-3 w-3 ${
                                  star <= review.rating ? "text-amber-400 fill-amber-400" : "text-gray-200"
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs text-gray-400">
                        {new Date(review.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-gray-600">{review.comment}</p>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

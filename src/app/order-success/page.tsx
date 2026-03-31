"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { CheckCircle, Package, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("id");

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 bg-gradient-to-b from-pink-50/30 to-white">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="border-pink-100 shadow-xl shadow-pink-100/50 text-center">
          <CardContent className="p-8 space-y-6">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            >
              <div className="mx-auto h-20 w-20 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle className="h-10 w-10 text-green-500" />
              </div>
            </motion.div>

            <div>
              <h1 className="text-2xl font-bold text-gray-800">Order Placed!</h1>
              <p className="text-gray-400 mt-2">
                Thank you for shopping with PureGlow. Your order has been confirmed.
              </p>
            </div>

            {orderId && (
              <div className="bg-pink-50 rounded-xl p-4">
                <p className="text-sm text-gray-500">Order ID</p>
                <p className="text-xl font-bold text-pink-600">#{orderId}</p>
              </div>
            )}

            <div className="bg-amber-50 rounded-xl p-4 text-left">
              <div className="flex items-center gap-2 text-amber-700 font-medium text-sm mb-1">
                <Package className="h-4 w-4" /> What&apos;s next?
              </div>
              <p className="text-xs text-amber-600">
                We&apos;ll prepare your order and update you at each step. Track your order status in My Orders.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <Link href="/orders">
                <Button className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white rounded-full py-5">
                  <Package className="mr-2 h-4 w-4" /> Track My Orders
                </Button>
              </Link>
              <Link href="/products">
                <Button variant="outline" className="w-full rounded-full border-pink-200 text-pink-600 hover:bg-pink-50">
                  Continue Shopping <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-[70vh] flex items-center justify-center"><p>Loading...</p></div>}>
      <OrderSuccessContent />
    </Suspense>
  );
}

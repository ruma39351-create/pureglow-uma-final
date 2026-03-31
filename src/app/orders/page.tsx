"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Package, Clock, Truck, CheckCircle, XCircle, ChevronDown, ChevronUp, BoxIcon, Warehouse } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { Order, OrderItem } from "@/lib/types";

const statusConfig: Record<string, { icon: React.ElementType; color: string; bg: string; label: string }> = {
  pending: { icon: Clock, color: "text-amber-600", bg: "bg-amber-100", label: "Order Placed" },
  packed: { icon: BoxIcon, color: "text-blue-600", bg: "bg-blue-100", label: "Packed" },
  shipped: { icon: Truck, color: "text-purple-600", bg: "bg-purple-100", label: "Shipped" },
  delivered: { icon: CheckCircle, color: "text-green-600", bg: "bg-green-100", label: "Delivered" },
  cancelled: { icon: XCircle, color: "text-red-600", bg: "bg-red-100", label: "Cancelled" },
};

const statusSteps = ["pending", "packed", "shipped", "delivered"];

const stepIcons: Record<string, React.ElementType> = {
  pending: Clock,
  packed: Warehouse,
  shipped: Truck,
  delivered: CheckCircle,
};

const stepColors = {
  completed: {
    iconBg: "bg-pink-500",
    iconText: "text-white",
    line: "bg-pink-400",
    label: "text-pink-700 font-semibold",
    ring: "ring-pink-200",
  },
  active: {
    iconBg: "bg-pink-100",
    iconText: "text-pink-600",
    line: "bg-gray-200",
    label: "text-pink-600 font-semibold",
    ring: "ring-pink-300 ring-4",
  },
  upcoming: {
    iconBg: "bg-gray-100",
    iconText: "text-gray-400",
    line: "bg-gray-200",
    label: "text-gray-400",
    ring: "",
  },
};

function OrderStatusTracker({ status }: { status: string }) {
  if (status === "cancelled") {
    return (
      <div className="flex items-center justify-center py-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex flex-col items-center gap-2"
        >
          <div className="h-14 w-14 rounded-full bg-red-100 flex items-center justify-center ring-4 ring-red-200">
            <XCircle className="h-7 w-7 text-red-500" />
          </div>
          <p className="text-sm font-semibold text-red-600">Order Cancelled</p>
        </motion.div>
      </div>
    );
  }

  const currentStep = statusSteps.indexOf(status);

  return (
    <div className="py-4 px-2">
      <div className="flex items-center justify-between relative">
        {statusSteps.map((step, idx) => {
          const StepIcon = stepIcons[step];
          const isCompleted = idx < currentStep;
          const isActive = idx === currentStep;
          const colors = isCompleted
            ? stepColors.completed
            : isActive
            ? stepColors.active
            : stepColors.upcoming;

          return (
            <div key={step} className="flex flex-col items-center relative z-10 flex-1">
              {/* Connector line (before each step except first) */}
              {idx > 0 && (
                <div
                  className="absolute top-5 right-1/2 w-full h-0.5 -z-10"
                  style={{ transform: "translateX(0%)" }}
                >
                  <div
                    className={`h-full w-full rounded-full transition-all duration-500 ${
                      idx <= currentStep ? "bg-pink-400" : "bg-gray-200"
                    }`}
                  />
                </div>
              )}

              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: idx * 0.1 }}
                className={`h-10 w-10 rounded-full ${colors.iconBg} flex items-center justify-center ${colors.ring} transition-all duration-300`}
              >
                {isCompleted ? (
                  <CheckCircle className="h-5 w-5 text-white" />
                ) : (
                  <StepIcon className={`h-5 w-5 ${colors.iconText}`} />
                )}
              </motion.div>

              <motion.p
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 + 0.1 }}
                className={`text-xs mt-2 text-center ${colors.label}`}
              >
                {statusConfig[step]?.label || step}
              </motion.p>

              {isActive && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0.4, 1, 0.4] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="absolute -top-1 -right-1"
                >
                  <div className="h-2.5 w-2.5 rounded-full bg-pink-500" />
                </motion.div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function OrderStatusGraphic({ status }: { status: string }) {
  const graphics: Record<string, { emoji: string; title: string; desc: string; gradient: string }> = {
    pending: {
      emoji: "📋",
      title: "Order Confirmed",
      desc: "Your order has been placed and is being reviewed.",
      gradient: "from-amber-50 to-orange-50",
    },
    packed: {
      emoji: "📦",
      title: "Packing Your Order",
      desc: "We're carefully packing your items with love!",
      gradient: "from-blue-50 to-indigo-50",
    },
    shipped: {
      emoji: "🚚",
      title: "On The Way!",
      desc: "Your package is on its way to you. Hang tight!",
      gradient: "from-purple-50 to-violet-50",
    },
    delivered: {
      emoji: "🎉",
      title: "Delivered!",
      desc: "Your order has been delivered. Enjoy your products!",
      gradient: "from-green-50 to-emerald-50",
    },
    cancelled: {
      emoji: "❌",
      title: "Order Cancelled",
      desc: "This order was cancelled.",
      gradient: "from-red-50 to-rose-50",
    },
  };

  const graphic = graphics[status] || graphics.pending;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-gradient-to-r ${graphic.gradient} rounded-xl p-4 flex items-center gap-4 border border-gray-100`}
    >
      <motion.span
        className="text-4xl"
        animate={status === "shipped" ? { x: [0, 6, 0] } : status === "delivered" ? { scale: [1, 1.1, 1] } : {}}
        transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
      >
        {graphic.emoji}
      </motion.span>
      <div>
        <p className="font-semibold text-gray-800 text-sm">{graphic.title}</p>
        <p className="text-xs text-gray-500 mt-0.5">{graphic.desc}</p>
      </div>
    </motion.div>
  );
}

export default function OrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState<number | null>(null);
  const [orderItems, setOrderItems] = useState<Record<number, OrderItem[]>>({});

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }
    if (user) {
      fetch(`/api/orders?user_id=${user.uid}`)
        .then((r) => r.json())
        .then((data) => {
          setOrders(Array.isArray(data) ? data : []);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [user, authLoading, router]);

  const toggleExpand = async (orderId: number) => {
    if (expandedOrder === orderId) {
      setExpandedOrder(null);
      return;
    }
    setExpandedOrder(orderId);
    if (!orderItems[orderId]) {
      const res = await fetch(`/api/orders/${orderId}`);
      const data = await res.json();
      setOrderItems((prev) => ({ ...prev, [orderId]: data.items || [] }));
    }
  };

  if (authLoading || loading) {
    return (
      <div className="container mx-auto px-4 py-8 space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-6 bg-gray-100 rounded w-1/3 mb-3" />
              <div className="h-4 bg-gray-100 rounded w-1/2" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50/30 to-white">
      <div className="container mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            <Package className="h-8 w-8 text-pink-500" /> My Orders
          </h1>
          <p className="text-gray-400 mt-1">Track all your orders here</p>
        </motion.div>

        {orders.length === 0 ? (
          <div className="text-center py-20">
            <div className="mx-auto h-20 w-20 rounded-full bg-pink-50 flex items-center justify-center mb-4">
              <Package className="h-10 w-10 text-pink-300" />
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">No orders yet</h2>
            <p className="text-gray-400 mb-6">Start shopping to see your orders here!</p>
            <Button onClick={() => router.push("/products")} className="bg-pink-500 hover:bg-pink-600 text-white rounded-full px-8">
              Shop Now
            </Button>
          </div>
        ) : (
          <div className="space-y-4 mt-8">
            {orders.map((order, i) => {
              const config = statusConfig[order.status] || statusConfig.pending;
              const StatusIcon = config.icon;

              return (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Card className="border-pink-100 overflow-hidden">
                    <CardContent className="p-0">
                      {/* Order Header */}
                      <div
                        className="p-4 md:p-6 cursor-pointer hover:bg-pink-50/30 transition-colors"
                        onClick={() => toggleExpand(order.id)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`h-10 w-10 rounded-full ${config.bg} flex items-center justify-center`}>
                              <StatusIcon className={`h-5 w-5 ${config.color}`} />
                            </div>
                            <div>
                              <p className="font-semibold text-gray-800">Order #{order.id}</p>
                              <p className="text-xs text-gray-400">
                                {new Date(order.created_at).toLocaleDateString("en-IN", {
                                  year: "numeric",
                                  month: "long",
                                  day: "numeric",
                                })}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <Badge className={`${config.bg} ${config.color} border-0 capitalize`}>
                                {order.status}
                              </Badge>
                              <p className="text-sm font-bold text-gray-800 mt-1">
                                ₹{Number(order.total_amount).toLocaleString("en-IN")}
                              </p>
                            </div>
                            {expandedOrder === order.id ? (
                              <ChevronUp className="h-5 w-5 text-gray-400" />
                            ) : (
                              <ChevronDown className="h-5 w-5 text-gray-400" />
                            )}
                          </div>
                        </div>

                        {/* Status Progress Tracker */}
                        <OrderStatusTracker status={order.status} />
                      </div>

                      {/* Expanded Details */}
                      {expandedOrder === order.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          className="border-t border-pink-100 p-4 md:p-6 bg-pink-50/20"
                        >
                          {/* Status Graphic Banner */}
                          <div className="mb-5">
                            <OrderStatusGraphic status={order.status} />
                          </div>

                          <div className="grid md:grid-cols-2 gap-6">
                            <div>
                              <h4 className="font-medium text-gray-800 mb-3">Delivery Address</h4>
                              <div className="text-sm text-gray-500 space-y-1">
                                <p>{order.name}</p>
                                <p>{order.address}</p>
                                <p>{order.city} - {order.pincode}</p>
                                <p>Phone: {order.phone}</p>
                              </div>
                            </div>
                            <div>
                              <h4 className="font-medium text-gray-800 mb-3">Order Items</h4>
                              <div className="space-y-2">
                                {orderItems[order.id]?.map((item) => (
                                  <div key={item.id} className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-lg overflow-hidden bg-pink-50 flex-shrink-0">
                                      <img src={item.product_image} alt={item.product_name} className="h-full w-full object-cover" />
                                    </div>
                                    <div className="flex-1">
                                      <p className="text-sm font-medium text-gray-700">{item.product_name}</p>
                                      <p className="text-xs text-gray-400">Qty: {item.quantity} × ₹{Number(item.price).toLocaleString("en-IN")}</p>
                                    </div>
                                  </div>
                                )) || <p className="text-sm text-gray-400">Loading items...</p>}
                              </div>
                            </div>
                          </div>
                          <div className="mt-4 text-sm text-gray-500">
                            <span className="font-medium">Payment:</span>{" "}
                            {order.payment_method === "cod"
                              ? "Cash on Delivery"
                              : order.payment_method === "online_upi"
                              ? "Online - UPI"
                              : order.payment_method === "online_card"
                              ? "Online - Card"
                              : order.payment_method}
                          </div>
                        </motion.div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

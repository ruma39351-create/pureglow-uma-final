"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ShoppingCart,
  Eye,
  Clock,
  Package,
  Truck,
  CheckCircle,
  XCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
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
import { Order, OrderItem } from "@/lib/types";
import { toast } from "sonner";

const statusConfig: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  pending: { icon: Clock, color: "text-amber-600", bg: "bg-amber-100" },
  packed: { icon: Package, color: "text-blue-600", bg: "bg-blue-100" },
  shipped: { icon: Truck, color: "text-purple-600", bg: "bg-purple-100" },
  delivered: { icon: CheckCircle, color: "text-green-600", bg: "bg-green-100" },
  cancelled: { icon: XCircle, color: "text-red-600", bg: "bg-red-100" },
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState<number | null>(null);
  const [orderItems, setOrderItems] = useState<Record<number, OrderItem[]>>({});
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetch("/api/orders")
      .then((r) => r.json())
      .then((data) => {
        setOrders(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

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

  const updateStatus = async (orderId: number, status: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setOrders(
          orders.map((o) =>
            o.id === orderId ? { ...o, status: status as Order["status"] } : o
          )
        );
        toast.success(`Order #${orderId} status updated to ${status}`);
      }
    } catch {
      toast.error("Failed to update order status.");
    }
  };

  const filteredOrders =
    filter === "all" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <ShoppingCart className="h-6 w-6 text-pink-500" /> Order Management
          </h1>
          <p className="text-gray-400 text-sm mt-1">{orders.length} total orders</p>
        </div>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-[180px] border-pink-100 rounded-xl">
            <SelectValue placeholder="Filter" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Orders</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="packed">Packed</SelectItem>
            <SelectItem value="shipped">Shipped</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-6 bg-gray-100 rounded w-1/3 mb-3" />
                <div className="h-4 bg-gray-100 rounded w-1/2" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="text-center py-20 text-gray-400">No orders found.</div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order, i) => {
            const config = statusConfig[order.status] || statusConfig.pending;
            const StatusIcon = config.icon;

            return (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Card className="border-pink-100 overflow-hidden">
                  <CardContent className="p-0">
                    <div
                      className="p-4 md:p-6 cursor-pointer hover:bg-pink-50/30 transition-colors"
                      onClick={() => toggleExpand(order.id)}
                    >
                      <div className="flex items-center justify-between flex-wrap gap-4">
                        <div className="flex items-center gap-3">
                          <div className={`h-10 w-10 rounded-full ${config.bg} flex items-center justify-center`}>
                            <StatusIcon className={`h-5 w-5 ${config.color}`} />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-800">Order #{order.id}</p>
                            <p className="text-xs text-gray-400">{order.name} • {new Date(order.created_at).toLocaleDateString("en-IN")}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <p className="font-bold text-gray-800">
                            ₹{Number(order.total_amount).toLocaleString("en-IN")}
                          </p>

                          <Select
                            value={order.status}
                            onValueChange={(val) => updateStatus(order.id, val)}
                          >
                            <SelectTrigger
                              className="w-[140px] rounded-full text-xs h-8"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="packed">Packed</SelectItem>
                              <SelectItem value="shipped">Shipped</SelectItem>
                              <SelectItem value="delivered">Delivered</SelectItem>
                              <SelectItem value="cancelled">Cancelled</SelectItem>
                            </SelectContent>
                          </Select>

                          {expandedOrder === order.id ? (
                            <ChevronUp className="h-5 w-5 text-gray-400" />
                          ) : (
                            <ChevronDown className="h-5 w-5 text-gray-400" />
                          )}
                        </div>
                      </div>
                    </div>

                    {expandedOrder === order.id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        className="border-t border-pink-100 p-4 md:p-6 bg-pink-50/20"
                      >
                        <div className="grid md:grid-cols-2 gap-6">
                          <div className="space-y-3">
                            <h4 className="font-medium text-gray-800">Customer Details</h4>
                            <div className="text-sm text-gray-500 space-y-1">
                              <p><strong>Name:</strong> {order.name}</p>
                              <p><strong>Phone:</strong> {order.phone}</p>
                              <p><strong>Address:</strong> {order.address}</p>
                              <p><strong>City:</strong> {order.city} - {order.pincode}</p>
                              <p><strong>Payment:</strong> {order.payment_method === "cod" ? "Cash on Delivery" : order.payment_method}</p>
                              <p><strong>User ID:</strong> <span className="font-mono text-xs">{order.user_id}</span></p>
                            </div>
                          </div>
                          <div className="space-y-3">
                            <h4 className="font-medium text-gray-800">Order Items</h4>
                            <div className="space-y-2">
                              {orderItems[order.id]?.map((item) => (
                                <div key={item.id} className="flex items-center gap-3 bg-white rounded-lg p-2">
                                  <div className="h-10 w-10 rounded-lg overflow-hidden bg-pink-50 flex-shrink-0">
                                    <img src={item.product_image} alt={item.product_name} className="h-full w-full object-cover" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-700 truncate">{item.product_name}</p>
                                    <p className="text-xs text-gray-400">
                                      {item.quantity} × ₹{Number(item.price).toLocaleString("en-IN")} = ₹{(item.quantity * Number(item.price)).toLocaleString("en-IN")}
                                    </p>
                                  </div>
                                </div>
                              )) || <p className="text-sm text-gray-400">Loading...</p>}
                            </div>
                          </div>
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
  );
}

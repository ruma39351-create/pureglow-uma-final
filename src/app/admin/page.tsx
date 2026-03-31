"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  IndianRupee,
  ShoppingCart,
  Package,
  Clock,
  Users,
  TrendingUp,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface DashboardData {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  pendingOrders: number;
  totalUsers: number;
  recentOrders: Array<{
    id: number;
    total_amount: number;
    status: string;
    name: string;
    created_at: string;
  }>;
}

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/dashboard")
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const stats = data
    ? [
        {
          title: "Total Revenue",
          value: `₹${data.totalRevenue.toLocaleString("en-IN")}`,
          icon: IndianRupee,
          color: "text-green-600",
          bg: "bg-green-100",
        },
        {
          title: "Total Orders",
          value: data.totalOrders.toString(),
          icon: ShoppingCart,
          color: "text-blue-600",
          bg: "bg-blue-100",
        },
        {
          title: "Total Products",
          value: data.totalProducts.toString(),
          icon: Package,
          color: "text-purple-600",
          bg: "bg-purple-100",
        },
        {
          title: "Pending Orders",
          value: data.pendingOrders.toString(),
          icon: Clock,
          color: "text-amber-600",
          bg: "bg-amber-100",
        },
        {
          title: "Total Users",
          value: data.totalUsers.toString(),
          icon: Users,
          color: "text-pink-600",
          bg: "bg-pink-100",
        },
      ]
    : [];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-10 w-10 bg-gray-100 rounded-full mb-3" />
                <div className="h-4 bg-gray-100 rounded w-1/2 mb-2" />
                <div className="h-6 bg-gray-100 rounded w-3/4" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <TrendingUp className="h-6 w-6 text-pink-500" /> Dashboard
        </h1>
        <p className="text-gray-400 text-sm mt-1">Overview of your store performance</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="border-pink-100 hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className={`h-10 w-10 rounded-full ${stat.bg} flex items-center justify-center mb-3`}>
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
                <p className="text-xs text-gray-400 font-medium">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">{stat.value}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Recent Orders */}
      <Card className="border-pink-100">
        <CardHeader>
          <CardTitle className="text-lg text-gray-800">Recent Orders</CardTitle>
        </CardHeader>
        <CardContent>
          {data?.recentOrders && data.recentOrders.length > 0 ? (
            <div className="space-y-3">
              {data.recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-pink-50/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-pink-100 flex items-center justify-center text-xs font-bold text-pink-600">
                      #{order.id}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800">{order.name}</p>
                      <p className="text-xs text-gray-400">
                        {new Date(order.created_at).toLocaleDateString("en-IN")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge
                      className={`capitalize text-xs border-0 ${
                        order.status === "delivered"
                          ? "bg-green-100 text-green-600"
                          : order.status === "cancelled"
                          ? "bg-red-100 text-red-600"
                          : order.status === "pending"
                          ? "bg-amber-100 text-amber-600"
                          : "bg-blue-100 text-blue-600"
                      }`}
                    >
                      {order.status}
                    </Badge>
                    <p className="text-sm font-bold text-gray-800">
                      ₹{Number(order.total_amount).toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-400 py-8">No orders yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

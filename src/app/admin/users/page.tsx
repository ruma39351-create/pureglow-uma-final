"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Users, Shield, User } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UserProfile } from "@/lib/types";
import { toast } from "sonner";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/users")
      .then((r) => r.json())
      .then((data) => {
        setUsers(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const updateRole = async (uid: string, role: string, currentUser: UserProfile) => {
    try {
      const res = await fetch(`/api/users/${uid}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: currentUser.name, phone: currentUser.phone, role }),
      });
      if (res.ok) {
        setUsers(users.map((u) => (u.firebase_uid === uid ? { ...u, role: role as "user" | "admin" } : u)));
        toast.success(`User role updated to ${role}`);
      }
    } catch {
      toast.error("Failed to update role.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Users className="h-6 w-6 text-pink-500" /> User Management
        </h1>
        <p className="text-gray-400 text-sm mt-1">{users.length} registered users</p>
      </div>

      <Card className="border-pink-100">
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-gray-400 animate-pulse">Loading users...</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-pink-100">
                    <TableHead>User</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user, i) => (
                    <motion.tr
                      key={user.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.03 }}
                      className="border-pink-50 hover:bg-pink-50/30"
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-pink-100 flex items-center justify-center">
                            {user.role === "admin" ? (
                              <Shield className="h-4 w-4 text-pink-600" />
                            ) : (
                              <User className="h-4 w-4 text-gray-400" />
                            )}
                          </div>
                          <span className="font-medium text-gray-800">{user.name || "Unnamed"}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-gray-500">{user.email}</TableCell>
                      <TableCell className="text-sm text-gray-500">{user.phone || "-"}</TableCell>
                      <TableCell>
                        <Badge className={`border-0 text-xs capitalize ${user.role === "admin" ? "bg-pink-100 text-pink-600" : "bg-gray-100 text-gray-600"}`}>
                          {user.role}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-gray-400">
                        {new Date(user.created_at).toLocaleDateString("en-IN")}
                      </TableCell>
                      <TableCell className="text-right">
                        <Select
                          value={user.role}
                          onValueChange={(val) => updateRole(user.firebase_uid, val, user)}
                        >
                          <SelectTrigger className="w-[100px] rounded-full text-xs h-8">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="user">User</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                    </motion.tr>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

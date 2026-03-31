"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { User, Mail, Phone, Shield, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

export default function ProfilePage() {
  const { user, dbUser, loading: authLoading, refreshUser } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }
    if (dbUser) {
      setName(dbUser.name || "");
      setPhone(dbUser.phone || "");
    }
  }, [user, dbUser, authLoading, router]);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/users/${user.uid}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone }),
      });
      if (res.ok) {
        await refreshUser();
        toast.success("Profile updated successfully!");
      }
    } catch {
      toast.error("Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (authLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-lg mx-auto animate-pulse">
          <CardContent className="p-8 space-y-4">
            <div className="h-20 w-20 rounded-full bg-gray-100 mx-auto" />
            <div className="h-6 bg-gray-100 rounded w-1/2 mx-auto" />
            <div className="h-10 bg-gray-100 rounded" />
            <div className="h-10 bg-gray-100 rounded" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50/30 to-white">
      <div className="container mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="max-w-lg mx-auto border-pink-100 shadow-lg shadow-pink-100/30">
            <CardHeader className="text-center">
              <div className="mx-auto h-20 w-20 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center text-2xl font-bold text-white">
                {(dbUser?.name || user?.displayName || "U").charAt(0).toUpperCase()}
              </div>
              <CardTitle className="text-2xl text-gray-800 mt-2">
                {dbUser?.name || user?.displayName || "User"}
              </CardTitle>
              <Badge className="mx-auto bg-pink-100 text-pink-600 border-pink-200 capitalize">
                <Shield className="mr-1 h-3 w-3" /> {dbUser?.role || "user"}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-4 px-6 pb-8">
              <div className="space-y-2">
                <Label className="text-gray-600 flex items-center gap-1">
                  <User className="h-3 w-3" /> Full Name
                </Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="border-pink-100 rounded-xl"
                  placeholder="Your name"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-gray-600 flex items-center gap-1">
                  <Mail className="h-3 w-3" /> Email
                </Label>
                <Input
                  value={user?.email || ""}
                  disabled
                  className="border-pink-100 rounded-xl bg-gray-50"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-gray-600 flex items-center gap-1">
                  <Phone className="h-3 w-3" /> Phone Number
                </Label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="border-pink-100 rounded-xl"
                  placeholder="Your phone number"
                />
              </div>

              <Button
                onClick={handleSave}
                disabled={saving}
                className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white rounded-full py-5 mt-4"
              >
                <Save className="mr-2 h-4 w-4" />
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

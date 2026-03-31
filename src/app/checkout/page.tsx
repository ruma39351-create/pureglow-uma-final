"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  MapPin,
  Phone,
  User,
  CreditCard,
  Truck,
  Smartphone,
  Wallet,
  Lock,
  CheckCircle,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

export default function CheckoutPage() {
  const { cart, totalPrice, clearCart } = useCart();
  const { user, dbUser } = useAuth();
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: dbUser?.name || "",
    phone: dbUser?.phone || "",
    address: "",
    city: "",
    pincode: "",
  });
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "online">("cod");
  const [onlineMethod, setOnlineMethod] = useState<"upi" | "card" | null>(null);
  const [upiId, setUpiId] = useState("");
  const [cardDetails, setCardDetails] = useState({ number: "", expiry: "", cvv: "" });
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);
  const [confirmingPayment, setConfirmingPayment] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!user) {
    router.push("/login");
    return null;
  }

  if (cart.length === 0) {
    router.push("/cart");
    return null;
  }

  const shipping = totalPrice >= 999 ? 0 : 99;
  const finalTotal = totalPrice + shipping;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const formatCardNumber = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 16);
    return digits.replace(/(.{4})/g, "$1 ").trim();
  };

  const formatExpiry = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 4);
    if (digits.length >= 2) return digits.slice(0, 2) + "/" + digits.slice(2);
    return digits;
  };

  const handleConfirmPayment = () => {
    if (onlineMethod === "upi") {
      if (!upiId || !upiId.includes("@")) {
        toast.error("Please enter a valid UPI ID (e.g. name@upi)");
        return;
      }
    } else if (onlineMethod === "card") {
      const cardNum = cardDetails.number.replace(/\s/g, "");
      if (cardNum.length < 16) {
        toast.error("Please enter a valid 16-digit card number");
        return;
      }
      if (!cardDetails.expiry || cardDetails.expiry.length < 5) {
        toast.error("Please enter a valid expiry date (MM/YY)");
        return;
      }
      if (!cardDetails.cvv || cardDetails.cvv.length < 3) {
        toast.error("Please enter a valid CVV");
        return;
      }
    }
    setConfirmingPayment(true);
    // Simulate payment processing
    setTimeout(() => {
      setConfirmingPayment(false);
      setPaymentConfirmed(true);
      toast.success("Payment confirmed successfully!");
    }, 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.phone || !formData.address || !formData.city || !formData.pincode) {
      toast.error("Please fill in all fields.");
      return;
    }

    if (paymentMethod === "online" && !paymentConfirmed) {
      toast.error("Please confirm your online payment first.");
      return;
    }

    setLoading(true);
    try {
      const paymentLabel =
        paymentMethod === "cod"
          ? "cod"
          : onlineMethod === "upi"
          ? "online_upi"
          : "online_card";

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user.uid,
          total_amount: finalTotal,
          name: formData.name,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          pincode: formData.pincode,
          payment_method: paymentLabel,
          items: cart.map((item) => ({
            product_id: item.product.id,
            product_name: item.product.name,
            product_image: item.product.image,
            quantity: item.quantity,
            price: item.product.price,
          })),
        }),
      });

      if (res.ok) {
        const order = await res.json();
        clearCart();
        router.push(`/order-success?id=${order.id}`);
      } else {
        toast.error("Failed to place order. Please try again.");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50/30 to-white">
      <div className="container mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold text-gray-800">Checkout</h1>
          <p className="text-gray-400 mt-1">Complete your order</p>
        </motion.div>

        <form onSubmit={handleSubmit}>
          <div className="grid lg:grid-cols-3 gap-8 mt-8">
            {/* Delivery Info */}
            <div className="lg:col-span-2 space-y-6">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <Card className="border-pink-100">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-gray-800">
                      <MapPin className="h-5 w-5 text-pink-500" /> Delivery Address
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-gray-600">Full Name</Label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                          <Input
                            name="name"
                            placeholder="Your full name"
                            value={formData.name}
                            onChange={handleChange}
                            className="pl-10 border-pink-100 rounded-xl"
                            required
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-gray-600">Phone Number</Label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                          <Input
                            name="phone"
                            placeholder="10-digit phone number"
                            value={formData.phone}
                            onChange={handleChange}
                            className="pl-10 border-pink-100 rounded-xl"
                            required
                          />
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-600">Full Address</Label>
                      <Input
                        name="address"
                        placeholder="House no, street, area, landmark"
                        value={formData.address}
                        onChange={handleChange}
                        className="border-pink-100 rounded-xl"
                        required
                      />
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-gray-600">City</Label>
                        <Input
                          name="city"
                          placeholder="Your city"
                          value={formData.city}
                          onChange={handleChange}
                          className="border-pink-100 rounded-xl"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-gray-600">Pincode</Label>
                        <Input
                          name="pincode"
                          placeholder="6-digit pincode"
                          value={formData.pincode}
                          onChange={handleChange}
                          className="border-pink-100 rounded-xl"
                          required
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Payment Method */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <Card className="border-pink-100">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-gray-800">
                      <CreditCard className="h-5 w-5 text-pink-500" /> Payment Method
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Cash on Delivery */}
                    <div
                      onClick={() => {
                        setPaymentMethod("cod");
                        setOnlineMethod(null);
                        setPaymentConfirmed(false);
                      }}
                      className={`flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition-all ${
                        paymentMethod === "cod"
                          ? "border-pink-300 bg-pink-50/50"
                          : "border-gray-200 hover:border-pink-200 hover:bg-pink-50/20"
                      }`}
                    >
                      <Truck className="h-5 w-5 text-pink-500" />
                      <div>
                        <p className="font-medium text-gray-800">Cash on Delivery</p>
                        <p className="text-xs text-gray-400">Pay when your order is delivered</p>
                      </div>
                      <div className="ml-auto h-5 w-5 rounded-full border-2 border-pink-500 flex items-center justify-center">
                        {paymentMethod === "cod" && <div className="h-2.5 w-2.5 rounded-full bg-pink-500" />}
                      </div>
                    </div>

                    {/* Online Payment */}
                    <div
                      onClick={() => {
                        setPaymentMethod("online");
                        setPaymentConfirmed(false);
                      }}
                      className={`flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition-all ${
                        paymentMethod === "online"
                          ? "border-pink-300 bg-pink-50/50"
                          : "border-gray-200 hover:border-pink-200 hover:bg-pink-50/20"
                      }`}
                    >
                      <Wallet className="h-5 w-5 text-pink-500" />
                      <div>
                        <p className="font-medium text-gray-800">Online Payment</p>
                        <p className="text-xs text-gray-400">Pay via UPI or Debit/Credit Card</p>
                      </div>
                      <div className="ml-auto h-5 w-5 rounded-full border-2 border-pink-500 flex items-center justify-center">
                        {paymentMethod === "online" && <div className="h-2.5 w-2.5 rounded-full bg-pink-500" />}
                      </div>
                    </div>

                    {/* Online Payment Sub-Options */}
                    <AnimatePresence>
                      {paymentMethod === "online" && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="mt-2 ml-4 space-y-4">
                            {/* UPI / Card Selection */}
                            <div className="grid sm:grid-cols-2 gap-3">
                              <div
                                onClick={() => {
                                  setOnlineMethod("upi");
                                  setPaymentConfirmed(false);
                                }}
                                className={`flex items-center gap-3 p-3.5 border-2 rounded-xl cursor-pointer transition-all ${
                                  onlineMethod === "upi"
                                    ? "border-purple-300 bg-purple-50/50"
                                    : "border-gray-200 hover:border-purple-200"
                                }`}
                              >
                                <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center">
                                  <Smartphone className="h-5 w-5 text-purple-600" />
                                </div>
                                <div>
                                  <p className="font-medium text-gray-800 text-sm">UPI</p>
                                  <p className="text-xs text-gray-400">GPay, PhonePe, etc.</p>
                                </div>
                                <div className="ml-auto h-4 w-4 rounded-full border-2 border-purple-500 flex items-center justify-center">
                                  {onlineMethod === "upi" && <div className="h-2 w-2 rounded-full bg-purple-500" />}
                                </div>
                              </div>

                              <div
                                onClick={() => {
                                  setOnlineMethod("card");
                                  setPaymentConfirmed(false);
                                }}
                                className={`flex items-center gap-3 p-3.5 border-2 rounded-xl cursor-pointer transition-all ${
                                  onlineMethod === "card"
                                    ? "border-blue-300 bg-blue-50/50"
                                    : "border-gray-200 hover:border-blue-200"
                                }`}
                              >
                                <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                                  <CreditCard className="h-5 w-5 text-blue-600" />
                                </div>
                                <div>
                                  <p className="font-medium text-gray-800 text-sm">Card</p>
                                  <p className="text-xs text-gray-400">Debit / Credit Card</p>
                                </div>
                                <div className="ml-auto h-4 w-4 rounded-full border-2 border-blue-500 flex items-center justify-center">
                                  {onlineMethod === "card" && <div className="h-2 w-2 rounded-full bg-blue-500" />}
                                </div>
                              </div>
                            </div>

                            {/* UPI Form */}
                            <AnimatePresence>
                              {onlineMethod === "upi" && (
                                <motion.div
                                  initial={{ opacity: 0, y: -10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0, y: -10 }}
                                  className="bg-purple-50/40 border border-purple-200 rounded-xl p-4 space-y-4"
                                >
                                  <div className="space-y-2">
                                    <Label className="text-gray-600 text-sm">UPI ID</Label>
                                    <div className="relative">
                                      <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                      <Input
                                        placeholder="yourname@upi"
                                        value={upiId}
                                        onChange={(e) => {
                                          setUpiId(e.target.value);
                                          setPaymentConfirmed(false);
                                        }}
                                        className="pl-10 border-purple-200 rounded-xl bg-white"
                                      />
                                    </div>
                                  </div>
                                  {paymentConfirmed ? (
                                    <div className="flex items-center gap-2 text-green-600 bg-green-50 p-3 rounded-xl">
                                      <CheckCircle className="h-5 w-5" />
                                      <span className="text-sm font-medium">Payment confirmed via UPI</span>
                                    </div>
                                  ) : (
                                    <Button
                                      type="button"
                                      onClick={handleConfirmPayment}
                                      disabled={confirmingPayment}
                                      className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-xl"
                                    >
                                      {confirmingPayment ? (
                                        <span className="flex items-center gap-2">
                                          <motion.div
                                            animate={{ rotate: 360 }}
                                            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                                          >
                                            <Lock className="h-4 w-4" />
                                          </motion.div>
                                          Verifying Payment...
                                        </span>
                                      ) : (
                                        <span className="flex items-center gap-2">
                                          <ShieldCheck className="h-4 w-4" />
                                          Confirm UPI Payment
                                        </span>
                                      )}
                                    </Button>
                                  )}
                                </motion.div>
                              )}
                            </AnimatePresence>

                            {/* Card Form */}
                            <AnimatePresence>
                              {onlineMethod === "card" && (
                                <motion.div
                                  initial={{ opacity: 0, y: -10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0, y: -10 }}
                                  className="bg-blue-50/40 border border-blue-200 rounded-xl p-4 space-y-4"
                                >
                                  <div className="space-y-2">
                                    <Label className="text-gray-600 text-sm">Card Number</Label>
                                    <div className="relative">
                                      <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                      <Input
                                        placeholder="1234 5678 9012 3456"
                                        value={cardDetails.number}
                                        onChange={(e) => {
                                          setCardDetails({ ...cardDetails, number: formatCardNumber(e.target.value) });
                                          setPaymentConfirmed(false);
                                        }}
                                        maxLength={19}
                                        className="pl-10 border-blue-200 rounded-xl bg-white font-mono tracking-wider"
                                      />
                                    </div>
                                  </div>
                                  <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-2">
                                      <Label className="text-gray-600 text-sm">Expiry Date</Label>
                                      <Input
                                        placeholder="MM/YY"
                                        value={cardDetails.expiry}
                                        onChange={(e) => {
                                          setCardDetails({ ...cardDetails, expiry: formatExpiry(e.target.value) });
                                          setPaymentConfirmed(false);
                                        }}
                                        maxLength={5}
                                        className="border-blue-200 rounded-xl bg-white font-mono"
                                      />
                                    </div>
                                    <div className="space-y-2">
                                      <Label className="text-gray-600 text-sm">CVV</Label>
                                      <div className="relative">
                                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <Input
                                          type="password"
                                          placeholder="•••"
                                          value={cardDetails.cvv}
                                          onChange={(e) => {
                                            setCardDetails({
                                              ...cardDetails,
                                              cvv: e.target.value.replace(/\D/g, "").slice(0, 3),
                                            });
                                            setPaymentConfirmed(false);
                                          }}
                                          maxLength={3}
                                          className="pl-10 border-blue-200 rounded-xl bg-white font-mono"
                                        />
                                      </div>
                                    </div>
                                  </div>
                                  {paymentConfirmed ? (
                                    <div className="flex items-center gap-2 text-green-600 bg-green-50 p-3 rounded-xl">
                                      <CheckCircle className="h-5 w-5" />
                                      <span className="text-sm font-medium">Payment confirmed via Card</span>
                                    </div>
                                  ) : (
                                    <Button
                                      type="button"
                                      onClick={handleConfirmPayment}
                                      disabled={confirmingPayment}
                                      className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl"
                                    >
                                      {confirmingPayment ? (
                                        <span className="flex items-center gap-2">
                                          <motion.div
                                            animate={{ rotate: 360 }}
                                            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                                          >
                                            <Lock className="h-4 w-4" />
                                          </motion.div>
                                          Processing Payment...
                                        </span>
                                      ) : (
                                        <span className="flex items-center gap-2">
                                          <ShieldCheck className="h-4 w-4" />
                                          Confirm Card Payment
                                        </span>
                                      )}
                                    </Button>
                                  )}
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <Card className="border-pink-100 sticky top-24">
                  <CardContent className="p-6 space-y-4">
                    <h3 className="text-lg font-bold text-gray-800">Order Summary</h3>
                    <div className="space-y-3 max-h-60 overflow-y-auto">
                      {cart.map((item) => (
                        <div key={item.product.id} className="flex items-center gap-3">
                          <div className="h-12 w-12 rounded-lg overflow-hidden bg-pink-50 flex-shrink-0">
                            <img
                              src={item.product.image}
                              alt={item.product.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-800 truncate">{item.product.name}</p>
                            <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                          </div>
                          <p className="text-sm font-medium text-gray-800">
                            ₹{(Number(item.product.price) * item.quantity).toLocaleString("en-IN")}
                          </p>
                        </div>
                      ))}
                    </div>
                    <Separator className="bg-pink-100" />
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Subtotal</span>
                        <span>₹{totalPrice.toLocaleString("en-IN")}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Shipping</span>
                        <span className="text-green-600">{shipping === 0 ? "FREE" : `₹${shipping}`}</span>
                      </div>
                      {paymentMethod === "online" && paymentConfirmed && (
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">Payment</span>
                          <span className="text-green-600 flex items-center gap-1">
                            <CheckCircle className="h-3.5 w-3.5" /> Paid Online
                          </span>
                        </div>
                      )}
                    </div>
                    <Separator className="bg-pink-100" />
                    <div className="flex justify-between font-bold text-lg">
                      <span>Total</span>
                      <span>₹{finalTotal.toLocaleString("en-IN")}</span>
                    </div>
                    <Button
                      type="submit"
                      disabled={loading || (paymentMethod === "online" && !paymentConfirmed)}
                      className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white rounded-full py-5 disabled:opacity-50"
                    >
                      {loading
                        ? "Placing Order..."
                        : paymentMethod === "online" && !paymentConfirmed
                        ? "Confirm Payment First"
                        : `Place Order • ₹${finalTotal.toLocaleString("en-IN")}`}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

import Link from "next/link";
import { Heart, Mail, Phone, MapPin } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export default function Footer() {
  return (
    <footer className="bg-gradient-to-b from-pink-50 to-white border-t border-pink-100">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-pink-400 to-rose-500">
                <Heart className="h-5 w-5 text-white fill-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-pink-600 to-rose-500 bg-clip-text text-transparent">
                PureGlow
              </span>
            </div>
            <p className="text-sm text-gray-500 leading-relaxed">
              Discover your natural radiance with our premium skincare and beauty products.
              Crafted with love, powered by nature.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-800">Quick Links</h3>
            <nav className="flex flex-col gap-2">
              <Link href="/" className="text-sm text-gray-500 hover:text-pink-600 transition-colors">
                Home
              </Link>
              <Link href="/products" className="text-sm text-gray-500 hover:text-pink-600 transition-colors">
                Products
              </Link>
              <Link href="/cart" className="text-sm text-gray-500 hover:text-pink-600 transition-colors">
                Cart
              </Link>
              <Link href="/orders" className="text-sm text-gray-500 hover:text-pink-600 transition-colors">
                My Orders
              </Link>
            </nav>
          </div>

          {/* Categories */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-800">Categories</h3>
            <nav className="flex flex-col gap-2">
              <Link href="/products?category=Moisturizers" className="text-sm text-gray-500 hover:text-pink-600 transition-colors">
                Moisturizers
              </Link>
              <Link href="/products?category=Serums" className="text-sm text-gray-500 hover:text-pink-600 transition-colors">
                Serums
              </Link>
              <Link href="/products?category=Cleansers" className="text-sm text-gray-500 hover:text-pink-600 transition-colors">
                Cleansers
              </Link>
              <Link href="/products?category=Sunscreen" className="text-sm text-gray-500 hover:text-pink-600 transition-colors">
                Sunscreen
              </Link>
            </nav>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-800">Contact Us</h3>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Mail className="h-4 w-4 text-pink-400" />
                ruma39351@gmail.com
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Phone className="h-4 w-4 text-pink-400" />
                9626189338
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <MapPin className="h-4 w-4 text-pink-400" />
                India
              </div>
            </div>
          </div>
        </div>

        <Separator className="my-8 bg-pink-100" />

        <div className="text-center text-sm text-gray-400">
          © 2026 PureGlow. All rights reserved. Made with{" "}
          <Heart className="inline h-3 w-3 text-pink-400 fill-pink-400" /> for your skin.
        </div>
      </div>
    </footer>
  );
}

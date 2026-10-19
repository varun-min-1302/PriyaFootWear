"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { MessageSquare, Phone, MapPin } from "lucide-react";

export default function Footer() {
  const pathname = usePathname();

  // 1. Hide footer on all admin routes (login, forgot-password, reset-password, dashboard, analytics)
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  // 2. Collection-page exception: Keep the footer hidden on the main product collection/listing page
  if (pathname === "/products" || pathname === "/products/") {
    return null;
  }

  return (
    <footer className="bg-secondary/40 border-t border-border/70 pt-16 pb-28 md:pb-14 text-foreground relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 pb-12 border-b border-border/70">
          
          {/* Brand Info (5 cols on md+) */}
          <div className="md:col-span-5 space-y-4">
            <Link href="/" className="flex items-center gap-3">
              <div className="bg-white rounded-xl p-1 border border-border/60 shadow-xs flex items-center justify-center">
                <Image
                  src="/images/logo.png"
                  alt="Priya Foot Wear"
                  width={120}
                  height={80}
                  className="h-9 w-auto object-contain"
                />
              </div>
              <span className="font-serif font-bold text-xl sm:text-2xl text-foreground tracking-tight">
                Priya Foot Wear
              </span>
            </Link>
            
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-sm">
              Your destination for premium men&apos;s footwear, handcrafted comfort sandals, lightweight EVA slides, and everyday casual shoes in Bhainsa.
            </p>

            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://wa.me/918374284265"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-600/10 text-emerald-700 dark:text-emerald-400 text-xs font-semibold hover:bg-emerald-600/20 transition-colors"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>WhatsApp Order Assistance</span>
              </a>
            </div>
          </div>

          {/* Quick Links (2 cols) */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="font-serif font-bold text-sm text-foreground">Catalog</h4>
            <ul className="space-y-2.5 text-xs text-muted-foreground">
              <li><Link href="/products" className="hover:text-foreground transition-colors">All Footwear</Link></li>
              <li><Link href="/products?category=Sandals" className="hover:text-foreground transition-colors">Men&apos;s Sandals</Link></li>
              <li><Link href="/products?category=Slippers" className="hover:text-foreground transition-colors">Slides &amp; Flip-Flops</Link></li>
              <li><Link href="/products?category=Casual" className="hover:text-foreground transition-colors">Casual Shoes</Link></li>
              <li><Link href="/products?category=Belts" className="hover:text-foreground transition-colors">Leather Belts</Link></li>
            </ul>
          </div>

          {/* Customer Assistance (2 cols) */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="font-serif font-bold text-sm text-foreground">Navigation</h4>
            <ul className="space-y-2.5 text-xs text-muted-foreground">
              <li><Link href="/about" className="hover:text-foreground transition-colors">About Our Store</Link></li>
              <li><Link href="/contact" className="hover:text-foreground transition-colors">Contact &amp; Location</Link></li>
              <li><Link href="/wishlist" className="hover:text-foreground transition-colors">My Wishlist</Link></li>
              <li><Link href="/compare" className="hover:text-foreground transition-colors">Compare Products</Link></li>
              <li><Link href="/admin" className="hover:text-foreground transition-colors">Admin Portal</Link></li>
            </ul>
          </div>

          {/* Visit Us (3 cols) */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="font-serif font-bold text-sm text-foreground">Store Location</h4>
            <div className="text-xs text-muted-foreground space-y-1.5 leading-relaxed">
              <p className="flex items-start gap-1.5">
                <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0 text-foreground" />
                <span>Shop # 02, Jeep Stand, Opposite Gandhi Ganj, Beside Nerolac Paint Shop, Bhainsa, Telangana - 504103</span>
              </p>
              <p className="flex items-center gap-1.5 pt-1">
                <Phone className="h-3.5 w-3.5 shrink-0 text-foreground" />
                <span>+91 83742 84265</span>
              </p>
              <p className="text-[11px] text-muted-foreground pt-1">
                Mon - Sat: 10:00 AM – 8:30 PM
              </p>
            </div>
          </div>

        </div>

        {/* Bottom Credits & Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p>© 2026 Priya Foot Wear. All rights reserved.</p>
          <p>
            Made with ❤️ by{" "}
            <Link href="https://github.com" className="font-medium text-foreground hover:underline">
              Varun
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, Heart, User, Phone } from "lucide-react";
import { useCustomerExperience } from "@/context/CustomerExperienceContext";

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { wishlist } = useCustomerExperience();

  // Hide on admin routes
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const tabs = [
    { name: "Home", href: "/", icon: Home },
    { name: "Categories", href: "/products", icon: LayoutGrid },
    { name: "Wishlist", href: "/wishlist", icon: Heart, badge: wishlist.length },
    { name: "Contact", href: "/contact", icon: Phone },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-md border-t border-border/80 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center justify-around h-15 px-2">
        {tabs.map((tab) => {
          const isActive =
            tab.href === "/"
              ? pathname === "/"
              : pathname?.startsWith(tab.href);
          const Icon = tab.icon;

          return (
            <Link
              key={tab.name}
              href={tab.href}
              className={`flex-1 flex flex-col items-center justify-center py-1 transition-colors relative ${
                isActive ? "text-foreground font-bold" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <div className="relative">
                <Icon className={`h-5 w-5 ${isActive ? "stroke-[2.5]" : "stroke-[1.8]"}`} />
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className="absolute -top-1 -right-2 h-3.5 min-w-[14px] px-1 bg-foreground text-background text-[9px] font-bold rounded-full flex items-center justify-center leading-none">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] mt-1 tracking-tight">
                {tab.name}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

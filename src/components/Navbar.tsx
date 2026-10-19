"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "@/components/ThemeProvider";
import { useCustomerExperience } from "@/context/CustomerExperienceContext";
import { Search, Heart, Scale, User, Sun, Moon, Menu, X, ArrowRight, Phone } from "lucide-react";
import Image from "next/image";
import NaturalSearchBar from "@/components/NaturalSearchBar";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { wishlist, compareList } = useCustomerExperience();

  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Men", href: "/products" },
    { label: "New Arrivals", href: "/products?filter=newArrival" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-background/95 backdrop-blur-md border-b border-border shadow-xs py-3.5"
          : "bg-background/80 backdrop-blur-xs border-b border-border/50 py-4.5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 sm:gap-8">
          
          {/* 1. Brand Wordmark & Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 sm:gap-3 shrink-0 group focus:outline-none"
          >
            <div className="bg-white rounded-xl p-1 border border-border/60 shadow-xs flex items-center justify-center">
              <Image
                src="/images/logo.png"
                alt="Priya Foot Wear"
                width={120}
                height={80}
                className="h-8 sm:h-9 w-auto object-contain"
                priority
              />
            </div>
            <span className="font-serif font-bold text-xl sm:text-2xl tracking-tight text-foreground group-hover:text-foreground/80 transition-colors">
              Priya Foot Wear
            </span>
          </Link>

          {/* 2. Desktop Navigation Links (with Reference active indicator) */}
          <nav className="hidden lg:flex items-center gap-7">
            {navLinks.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname?.startsWith(item.href.split("?")[0]) && item.href !== "/";

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`text-sm tracking-wide transition-all relative py-1 ${
                    isActive
                      ? "text-foreground font-semibold"
                      : "text-muted-foreground hover:text-foreground font-medium"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-foreground rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* 3. Right Action Tools: Search, Wishlist, Compare, Account, Theme */}
          <div className="flex items-center gap-2.5 sm:gap-3.5">
            {/* Desktop Natural Language Search Bar */}
            <NaturalSearchBar className="hidden md:block w-48 lg:w-64 xl:w-72" />

            {/* Mobile Search Toggle */}
            <button
              onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
              className="md:hidden p-2 rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-colors"
              aria-label="Search"
            >
              <Search className="h-4.5 w-4.5" />
            </button>

            {/* Wishlist Link with Badge */}
            <Link
              href="/wishlist"
              className="p-2 rounded-full text-foreground hover:text-foreground/70 hover:bg-secondary/80 transition-colors relative"
              aria-label="Wishlist"
            >
              <Heart className="h-4.5 w-4.5" />
              {mounted && wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4 min-w-[16px] px-1 bg-foreground text-background text-[9px] font-bold rounded-full flex items-center justify-center leading-none">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Compare Link */}
            <Link
              href="/compare"
              className="hidden sm:flex p-2 rounded-full text-foreground hover:text-foreground/70 hover:bg-secondary/80 transition-colors relative"
              aria-label="Compare Products"
            >
              <Scale className="h-4.5 w-4.5" />
              {mounted && compareList.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4 min-w-[16px] px-1 bg-foreground text-background text-[9px] font-bold rounded-full flex items-center justify-center leading-none">
                  {compareList.length}
                </span>
              )}
            </Link>

            {/* Admin / Account Icon */}
            <Link
              href="/admin"
              className="p-2 rounded-full text-foreground hover:text-foreground/70 hover:bg-secondary/80 transition-colors"
              aria-label="Admin Dashboard"
              title="Admin Portal"
            >
              <User className="h-4.5 w-4.5" />
            </Link>

            {/* Theme Toggle */}
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="p-2 rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-colors cursor-pointer"
              aria-label="Toggle Theme"
            >
              {mounted && theme === "dark" ? (
                <Sun className="h-4.5 w-4.5 text-foreground" />
              ) : (
                <Moon className="h-4.5 w-4.5" />
              )}
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-full text-foreground hover:bg-secondary/80 transition-colors"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Expandable Search Bar */}
        {mobileSearchOpen && (
          <div className="md:hidden pt-3 pb-1 border-t border-border/50 mt-3 animate-in fade-in slide-in-from-top-2">
            <NaturalSearchBar isMobile onCloseMobile={() => setMobileSearchOpen(false)} className="w-full" />
          </div>
        )}
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-[65px] bg-background/98 backdrop-blur-xl border-b border-border shadow-xl px-6 py-6 space-y-4 animate-in fade-in slide-in-from-top-4">
          <div className="flex items-center gap-2.5 pb-4 border-b border-border/50">
            <div className="bg-white rounded-xl p-1 border border-border/60 shadow-xs flex items-center justify-center">
              <Image
                src="/images/logo.png"
                alt="Priya Foot Wear"
                width={120}
                height={80}
                className="h-8 w-auto object-contain"
              />
            </div>
            <span className="font-serif font-bold text-lg text-foreground">
              Priya Foot Wear
            </span>
          </div>

          {/* Natural Search in Drawer */}
          <div className="pb-1">
            <NaturalSearchBar isMobile onCloseMobile={() => setMobileMenuOpen(false)} className="w-full" />
          </div>

          <nav className="flex flex-col space-y-3">
            {navLinks.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-2 text-base font-medium text-foreground hover:text-foreground/70 border-b border-border/30"
              >
                <span>{item.label}</span>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            ))}
          </nav>

          <div className="pt-2 flex items-center justify-between text-xs text-muted-foreground">
            <span>Direct WhatsApp Help:</span>
            <a
              href="https://wa.me/918374284265"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-foreground hover:underline flex items-center gap-1"
            >
              <Phone className="h-3.5 w-3.5" /> +91 83742 84265
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

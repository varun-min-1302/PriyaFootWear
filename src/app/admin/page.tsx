"use client";

import { useEffect, useState, useCallback } from "react";
import { Product } from "@/types/product";
import { Plus, Pencil, Trash2, Star, Sparkles, X, ShieldAlert, Archive, Lock, Phone, Eye, EyeOff, LogIn, LogOut, Loader2, Copy, TrendingUp, MessageCircle, Share2, KeyRound, CheckCircle2, AlertCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { createProductAction, updateProductAction, deleteProductAction, toggleFeaturedAction, toggleNewArrivalAction, uploadImageAction, changePasswordAction } from "@/app/actions/adminActions";

const generateId = () => Math.random().toString(36).substring(2,6);

const compressImage = (file: File): Promise<File> => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new window.Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 1600;
        let width = img.width;
        let height = img.height;
        if (width > MAX_WIDTH) {
          height = Math.round((height * MAX_WIDTH) / width);
          width = MAX_WIDTH;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const compressed = new File([blob], file.name.replace(/\.[^/.]+$/, ".webp"), { type: "image/webp" });
              resolve(compressed);
            } else {
              resolve(file);
            }
          },
          "image/webp",
          0.85
        );
      };
    };
  });
};

export default function AdminDashboard() {
  const supabase = createClient();

  // Authentication State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(true);

  // Data State
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);

  const fetchProducts = useCallback(async () => {
    setIsLoadingProducts(true);
    const { data } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });
    
    if (data) {
      const formatted: Product[] = data.map(row => ({
        id: row.id,
        name: row.name,
        slug: row.slug,
        description: row.description,
        price: Number(row.price),
        category: row.category,
        sizes: row.sizes || [],
        colors: row.colors || [],
        images: row.images || [],
        material: row.material,
        featured: row.featured,
        newArrival: row.newArrival,
        status: row.status,
        view_count: row.view_count || 0,
        enquiry_count: row.enquiry_count || 0,
        share_count: row.share_count || 0,
        createdAt: row.created_at || row.createdAt,
      }));
      setProducts(formatted);
    }
    setIsLoadingProducts(false);
  }, [supabase]);

  // Check Session (verified via Auth server + public.admins membership)
  useEffect(() => {
    const checkSession = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data: adminRecord } = await supabase
          .from("admins")
          .select("id")
          .eq("id", user.id)
          .maybeSingle();

        if (adminRecord?.id) {
          setIsLoggedIn(true);
          fetchProducts();
        } else {
          await supabase.auth.signOut();
          setIsLoggedIn(false);
        }
      }
      setIsLoggingIn(false);
    };
    checkSession();
  }, [supabase, fetchProducts]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError("");

    const cleanInput = phone.trim();
    const mappedEmail = cleanInput.includes("@")
      ? cleanInput.toLowerCase()
      : `${cleanInput.replace(/\D/g, "")}@admin.com`;

    const { data, error } = await supabase.auth.signInWithPassword({
      email: mappedEmail,
      password: password,
    });

    if (error || !data.user) {
      setLoginError("Invalid credentials or security password.");
      setIsLoggingIn(false);
      return;
    }

    const { data: adminRecord } = await supabase
      .from("admins")
      .select("id")
      .eq("id", data.user.id)
      .maybeSingle();

    if (!adminRecord?.id) {
      await supabase.auth.signOut();
      setLoginError("Access denied: administrator privileges required.");
      setIsLoggingIn(false);
      return;
    }

    setIsLoggedIn(true);
    fetchProducts();
    setIsLoggingIn(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsLoggedIn(false);
  };

  // Security / Change Password State
  const [isSecurityOpen, setIsSecurityOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [securityError, setSecurityError] = useState("");
  const [securitySuccess, setSecuritySuccess] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSecurityError("");
    setSecuritySuccess("");

    if (newPassword.length < 8) {
      setSecurityError("New password must be at least 8 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setSecurityError("New password and confirmation do not match.");
      return;
    }

    if (newPassword === currentPassword) {
      setSecurityError("New password must be different from current password.");
      return;
    }

    setIsChangingPassword(true);
    try {
      const result = await changePasswordAction({
        currentPassword,
        newPassword,
        confirmPassword,
      });

      if (!result.success) {
        setSecurityError(result.error || "Failed to change password.");
      } else {
        setSecuritySuccess(result.message || "Password successfully changed!");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch (err: unknown) {
      setSecurityError((err as Error).message || "An unexpected error occurred.");
    } finally {
      setIsChangingPassword(false);
    }
  };

  // Dialog / Modal Visibility States
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form Fields State
  const [name, setName] = useState("");
  const [price, setPrice] = useState(1999);
  const [category, setCategory] = useState<"Formal" | "Casual" | "Sports" | "Sandals" | "Slippers" | "Belts">("Casual");
  const [material, setMaterial] = useState("");
  const [description, setDescription] = useState("");
  const [sizesInput, setSizesInput] = useState("7, 8, 9, 10, 11");
  const [colorsInput, setColorsInput] = useState("Black, Brown");
  const [imageUrls, setImageUrls] = useState("");
  const [uploadFiles, setUploadFiles] = useState<File[]>([]);
  const [featured, setFeatured] = useState(false);
  const [newArrival, setNewArrival] = useState(false);
  const [status, setStatus] = useState<"published" | "draft" | "archived" | "coming_soon">("published");

  // Stats calculation
  const totalProducts = products.length;
  const featuredCount = products.filter((p) => p.featured).length;
  const newArrivalsCount = products.filter((p) => p.newArrival).length;

  const handleEditClick = (product: Product) => {
    setEditingProduct(product);
    setName(product.name);
    setPrice(product.price);
    setCategory(product.category as "Formal" | "Casual" | "Sports" | "Sandals" | "Slippers" | "Belts");
    setMaterial(product.material || "");
    setDescription(product.description);
    setSizesInput(product.sizes.join(", "));
    setColorsInput(product.colors.join(", "));
    setImageUrls(product.images.join(", "));
    setUploadFiles([]);
    setFeatured(product.featured);
    setNewArrival(product.newArrival);
    setStatus(product.status || "published");
    setIsEditOpen(true);
  };

  const handleDuplicateClick = (product: Product) => {
    setEditingProduct(null); // It's a new product, not editing
    setName(`${product.name} (Copy)`);
    setPrice(product.price);
    setCategory(product.category as "Formal" | "Casual" | "Sports" | "Sandals" | "Slippers" | "Belts");
    setMaterial(product.material || "");
    setDescription(product.description);
    setSizesInput(product.sizes.join(", "));
    setColorsInput(product.colors.join(", "));
    setImageUrls(product.images.join(", "));
    setUploadFiles([]);
    setFeatured(false);
    setNewArrival(false);
    setStatus("draft"); // Default to draft for duplicates
    setIsAddOpen(true);
  };

  const uploadImagesIfPresent = async (): Promise<string[]> => {
    if (uploadFiles.length === 0) return [];
    
    const uploadedUrls: string[] = [];
    for (const file of uploadFiles) {
      const formData = new FormData();
      formData.append("file", file);

      const { publicUrl } = await uploadImageAction(formData);
      uploadedUrls.push(publicUrl);
    }
    return uploadedUrls;
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsSubmitting(true);

    try {
      const uploadedUrls = await uploadImagesIfPresent();
      
      let finalImageUrls = uploadedUrls.length > 0 
        ? uploadedUrls 
        : imageUrls.split(",").map(url => url.trim()).filter(url => url && !url.startsWith("blob:"));

      if (finalImageUrls.length === 0) {
        finalImageUrls = ["https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80&w=800"];
      }

      const sizes = sizesInput.split(",").map((s) => s.trim()).filter(Boolean);
      const colors = colorsInput.split(",").map((c) => c.trim()).filter(Boolean);
      const slug = name.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "") + "-" + generateId();

      const productData = {
        name: name.trim(),
        slug,
        price: Number(price) || 0,
        category,
        material: material.trim() || null,
        description: description.trim(),
        sizes,
        colors,
        images: finalImageUrls,
        featured,
        "newArrival": newArrival,
        status,
      };

      await createProductAction(productData);
      await fetchProducts();
      resetForm();
      setIsAddOpen(false);
    } catch (err: unknown) {
      console.error(err);
      alert((err as Error).message || "Error adding product");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !name.trim()) return;
    setIsSubmitting(true);

    try {
      const uploadedUrls = await uploadImagesIfPresent();
      
      let finalImageUrls = uploadedUrls.length > 0 
        ? uploadedUrls 
        : imageUrls.split(",").map(url => url.trim()).filter(url => url && !url.startsWith("blob:"));
        
      if (finalImageUrls.length === 0 && editingProduct.images.length > 0) {
        finalImageUrls = editingProduct.images;
      } else if (finalImageUrls.length === 0) {
        finalImageUrls = ["https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80&w=800"];
      }

      const sizes = sizesInput.split(",").map((s) => s.trim()).filter(Boolean);
      const colors = colorsInput.split(",").map((c) => c.trim()).filter(Boolean);

      const productData = {
        name: name.trim(),
        price: Number(price) || 0,
        category,
        material: material.trim() || null,
        description: description.trim(),
        sizes,
        colors,
        images: finalImageUrls,
        featured,
        "newArrival": newArrival,
        status,
      };

      await updateProductAction(editingProduct.id, productData);
      await fetchProducts();
      resetForm();
      setIsEditOpen(false);
    } catch (err: unknown) {
      console.error(err);
      alert((err as Error).message || "Error updating product");
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteProduct = async (id: string) => {
    if (!confirm("Are you sure you want to delete this?")) return;
    try {
      await deleteProductAction(id);
      await fetchProducts();
    } catch (err: unknown) {
      alert((err as Error).message || "Error deleting product");
    }
  };

  const toggleFeatured = async (id: string, current: boolean) => {
    try {
      await toggleFeaturedAction(id, current);
      await fetchProducts();
    } catch (err: unknown) {
      alert((err as Error).message || "Error toggling featured");
    }
  };

  const toggleNewArrival = async (id: string, current: boolean) => {
    try {
      await toggleNewArrivalAction(id, current);
      await fetchProducts();
    } catch (err: unknown) {
      alert((err as Error).message || "Error toggling new arrival");
    }
  };

  const toggleStatus = async (id: string, current: string) => {
    try {
      const nextStatus = current === "published" ? "draft" : current === "draft" ? "archived" : "published";
      await updateProductAction(id, { status: nextStatus });
      await fetchProducts();
    } catch (err: unknown) {
      alert((err as Error).message || "Error toggling status");
    }
  };

  const resetForm = () => {
    setName("");
    setPrice(1999);
    setCategory("Casual");
    setMaterial("");
    setDescription("");
    setSizesInput("7, 8, 9, 10, 11");
    setColorsInput("Black, Brown");
    setImageUrls("");
    setUploadFiles([]);
    setFeatured(false);
    setNewArrival(false);
    setStatus("published");
    setEditingProduct(null);
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md relative z-10">
          <div className="flex flex-col items-center text-center mb-8 space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-white border border-border flex items-center justify-center p-2 shadow-xs">
              <Image 
                src="/images/logo.png" 
                alt="Priya Foot Wear" 
                width={120} 
                height={80} 
                className="w-auto h-auto max-h-12 object-contain"
              />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold tracking-[0.25em] uppercase text-muted-foreground">
                Staff Secure Access
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight text-foreground">
                Priya Footwear
              </h2>
              <p className="text-xs text-muted-foreground font-medium">
                Enter your credentials to manage inventory and catalog settings.
              </p>
            </div>
          </div>

          <div className="bg-card border border-border/80 rounded-2xl p-7 sm:p-9 shadow-xs relative overflow-hidden">
            <form onSubmit={handleLoginSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-foreground block">
                  Registered Mobile Number or Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted-foreground">
                    <Phone className="h-4 w-4" />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Enter 10-digit number or admin email"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-secondary/40 border border-border rounded-xl text-sm placeholder-muted-foreground focus:outline-none focus:border-foreground focus:ring-1 focus:ring-foreground text-foreground transition-all duration-200 font-medium"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-foreground block">
                    Security Password
                  </label>
                  <Link
                    href="/admin/forgot-password"
                    className="text-xs font-semibold text-foreground hover:underline transition-colors duration-200"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted-foreground">
                    <Lock className="h-4 w-4" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Enter staff security key"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-11 pr-11 py-3 bg-secondary/40 border border-border rounded-xl text-sm placeholder-muted-foreground focus:outline-none focus:border-foreground focus:ring-1 focus:ring-foreground text-foreground transition-all duration-200 font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-muted-foreground hover:text-foreground transition-colors duration-200 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {loginError && (
                <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse shrink-0" />
                  {loginError}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full py-3.5 rounded-xl bg-foreground hover:bg-foreground/90 text-background font-semibold text-xs uppercase tracking-wider transition-all duration-200 shadow-xs active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isLoggingIn ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Authenticating...</>
                ) : (
                  <><LogIn className="h-4 w-4" /> Sign In to Console</>
                )}
              </button>
            </form>
          </div>

          <div className="flex justify-center mt-6">
            <Link href="/" className="text-muted-foreground hover:text-foreground text-xs font-semibold transition-colors duration-200 flex items-center gap-1.5">
              ← Back to Main Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 bg-background min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40 pb-6">
          <div className="flex items-center gap-3">
            <ShieldAlert className="h-8 w-8 text-foreground" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight text-foreground">Admin Console</h1>
              <p className="text-xs text-muted-foreground font-medium">Manage shoe inventory, pricing, featured collections, and catalog details.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                resetForm();
                setIsAddOpen(true);
              }}
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-foreground text-background font-semibold text-xs uppercase tracking-wider hover:bg-foreground/90 transition-all duration-200 shadow-xs cursor-pointer"
            >
              <Plus className="h-4.5 w-4.5" />
              Add Footwear
            </button>
            <button
              onClick={() => {
                setSecurityError("");
                setSecuritySuccess("");
                setCurrentPassword("");
                setNewPassword("");
                setConfirmPassword("");
                setIsSecurityOpen(true);
              }}
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-border text-foreground font-semibold text-xs uppercase tracking-wider hover:bg-secondary transition-all duration-200 cursor-pointer"
            >
              <KeyRound className="h-4.5 w-4.5" />
              Change Password
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-red-500/20 text-red-600 dark:text-red-400 font-semibold text-xs uppercase tracking-wider hover:bg-red-500/10 transition-all duration-200 cursor-pointer"
            >
              <LogOut className="h-4.5 w-4.5" />
              Logout
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-card border border-border/80 flex items-center justify-between shadow-xs">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Total Collection</span>
              <p className="text-3xl font-black mt-1 text-foreground">{totalProducts} Items</p>
            </div>
            <div className="p-3.5 rounded-xl bg-secondary text-foreground">
              <Archive className="h-5 w-5" />
            </div>
          </div>
          <div className="p-6 rounded-2xl bg-card border border-border/80 flex items-center justify-between shadow-xs">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Featured Treads</span>
              <p className="text-3xl font-black mt-1 text-foreground">{featuredCount} Models</p>
            </div>
            <div className="p-3.5 rounded-xl bg-secondary text-foreground">
              <Star className="h-5 w-5 fill-current" />
            </div>
          </div>
          <div className="p-6 rounded-2xl bg-card border border-border/80 flex items-center justify-between shadow-xs">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">New Arrivals</span>
              <p className="text-3xl font-black mt-1 text-foreground">{newArrivalsCount} Shoes</p>
            </div>
            <div className="p-3.5 rounded-xl bg-secondary text-foreground">
              <Sparkles className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-card border border-border/80 rounded-2xl overflow-hidden shadow-xs">
          <div className="px-6 py-5 border-b border-border/60 flex items-center justify-between">
            <h3 className="font-serif font-bold text-base text-foreground tracking-wide">
              Inventory Catalog ({products.length})
            </h3>
          </div>
          
          <div className="w-full">
            {isLoadingProducts ? (
              <div className="text-center py-16 text-muted-foreground font-semibold flex justify-center"><Loader2 className="animate-spin text-foreground" /></div>
            ) : products.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground font-semibold">No items in database.</div>
            ) : (
              <>
                {/* Mobile Cards View */}
                <div className="md:hidden divide-y divide-border/40">
                  {products.map((p) => (
                    <div key={p.id} className="p-4 flex flex-col gap-3 hover:bg-secondary/40 transition-colors">
                      <div className="flex gap-4 items-center">
                        <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-secondary border border-border/60 shrink-0">
                          <Image src={p.images[0] || "/placeholder.jpg"} alt={p.name} fill className="object-contain p-1" sizes="64px" />
                        </div>
                        <div className="flex-1">
                          <p className="font-bold text-sm leading-tight text-foreground">{p.name}</p>
                          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mt-0.5">ID: {p.id}</p>
                          <p className="text-xs font-semibold mt-1">{p.category} • ₹{p.price}</p>
                        </div>
                      </div>
                      <div className="flex justify-between items-center pt-2">
                        <div className="flex gap-2">
                          <button onClick={() => toggleFeatured(p.id, p.featured)} className={`flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border transition-all ${p.featured ? "bg-foreground text-background border-foreground font-semibold" : "border-border text-muted-foreground"}`}>
                            <Star className="h-3 w-3 fill-current" /> Featured
                          </button>
                          <button onClick={() => toggleNewArrival(p.id, p.newArrival)} className={`flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border transition-all ${p.newArrival ? "bg-foreground text-background border-foreground font-semibold" : "border-border text-muted-foreground"}`}>
                            <Sparkles className="h-3 w-3" /> New
                          </button>
                        </div>
                        <div className="flex justify-end gap-2">
                          <button onClick={() => toggleStatus(p.id, p.status || 'published')} className={`text-[10px] font-bold uppercase px-2 py-1 rounded-lg border ${p.status === 'published' ? 'bg-[#EAF5EC] text-[#2E7D32] border-[#2E7D32]/30' : 'bg-secondary text-muted-foreground border-border'}`}>
                            {p.status || 'published'}
                          </button>
                          <button onClick={() => handleDuplicateClick(p)} className="p-2 rounded-lg border border-border text-muted-foreground hover:text-foreground">
                            <Copy className="h-4 w-4" />
                          </button>
                          <button onClick={() => handleEditClick(p)} className="p-2 rounded-lg border border-border text-muted-foreground hover:text-foreground">
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button onClick={() => deleteProduct(p.id)} className="p-2 rounded-lg border border-border text-muted-foreground hover:text-red-500">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Table View */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-border/40 text-xs font-bold uppercase tracking-wider text-muted-foreground bg-secondary/30">
                        <th className="py-4 px-6">Product</th>
                        <th className="py-4 px-6">Category</th>
                        <th className="py-4 px-6">Price</th>
                        <th className="py-4 px-6">Status Details</th>
                        <th className="py-4 px-6">Analytics</th>
                        <th className="py-4 px-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/40">
                      {products.map((p) => (
                        <tr key={p.id} className="hover:bg-secondary/30 transition-colors duration-150">
                          <td className="py-4 px-6 flex items-center gap-4">
                            <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-secondary border border-border/60 shrink-0">
                              <Image src={p.images[0] || "/placeholder.jpg"} alt={p.name} fill className="object-contain p-1" sizes="48px" />
                            </div>
                            <div>
                              <p className="font-bold text-sm leading-tight text-foreground line-clamp-1">{p.name}</p>
                              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mt-0.5 truncate w-32">ID: {p.id}</p>
                            </div>
                          </td>
                          <td className="py-4 px-6 text-sm font-semibold">{p.category}</td>
                          <td className="py-4 px-6 text-sm font-bold">₹{p.price}</td>
                          <td className="py-4 px-6">
                            <div className="flex gap-2">
                              <button
                                onClick={() => toggleFeatured(p.id, p.featured)}
                                className={`flex items-center gap-1 text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full border transition-all ${
                                  p.featured ? "bg-foreground text-background border-foreground font-semibold" : "border-border text-muted-foreground hover:text-foreground"
                                }`}
                              >
                                <Star className="h-3 w-3 fill-current" /> Featured
                              </button>
                              <button
                                onClick={() => toggleNewArrival(p.id, p.newArrival)}
                                className={`flex items-center gap-1 text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full border transition-all ${
                                  p.newArrival ? "bg-foreground text-background border-foreground font-semibold" : "border-border text-muted-foreground hover:text-foreground"
                                }`}
                              >
                                <Sparkles className="h-3 w-3" /> New
                              </button>
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex flex-col gap-1 text-[10px] font-bold text-muted-foreground">
                              <span className="flex items-center gap-1"><Eye className="h-3 w-3" /> {p.view_count || 0} Views</span>
                              <span className="flex items-center gap-1"><MessageCircle className="h-3 w-3" /> {p.enquiry_count || 0} Enquiries</span>
                              <span className="flex items-center gap-1"><Share2 className="h-3 w-3" /> {p.share_count || 0} Shares</span>
                            </div>
                          </td>
                          <td className="py-4 px-6 text-right">
                            <div className="flex justify-end gap-2">
                              <button onClick={() => toggleStatus(p.id, p.status || 'published')} className={`text-[10px] font-bold uppercase px-2 py-1 rounded-lg border ${p.status === 'published' ? 'bg-[#EAF5EC] text-[#2E7D32] border-[#2E7D32]/30' : 'bg-secondary text-muted-foreground border-border'}`}>
                                {p.status || 'published'}
                              </button>
                              <button onClick={() => handleDuplicateClick(p)} className="p-2 rounded-lg border border-border text-muted-foreground hover:text-foreground" title="Duplicate">
                                <Copy className="h-4 w-4" />
                              </button>
                              <button onClick={() => handleEditClick(p)} className="p-2 rounded-lg border border-border text-muted-foreground hover:text-foreground">
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button onClick={() => deleteProduct(p.id)} className="p-2 rounded-lg border border-border text-muted-foreground hover:text-red-500">
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Security & Password Section Card */}
        <div className="bg-card border border-border/80 rounded-2xl p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="p-3.5 rounded-2xl bg-secondary text-foreground shrink-0">
              <KeyRound className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                Account Security
              </span>
              <h3 className="text-lg font-serif font-bold text-foreground">
                Administrator Password & Security
              </h3>
              <p className="text-xs text-muted-foreground max-w-xl leading-relaxed">
                Update your administrative credentials securely. A minimum of 8 characters is required, along with validation of your current password.
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setSecurityError("");
              setSecuritySuccess("");
              setCurrentPassword("");
              setNewPassword("");
              setConfirmPassword("");
              setIsSecurityOpen(true);
            }}
            className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-foreground hover:bg-foreground/90 text-background font-semibold text-xs uppercase tracking-wider transition-all duration-200 shadow-xs shrink-0 cursor-pointer active:scale-[0.98]"
          >
            <KeyRound className="h-4 w-4" />
            Change Password
          </button>
        </div>

        {/* Modal: ADD / EDIT DIALOG FORM SHEET */}
        {(isAddOpen || isEditOpen) && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              onClick={() => {
                if (!isSubmitting) {
                  setIsAddOpen(false);
                  setIsEditOpen(false);
                  resetForm();
                }
              }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />
            
            <div className="relative bg-card border border-border/80 rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden z-10 shadow-xl">
              <div className="px-6 py-5 border-b border-border/60 flex justify-between items-center">
                <h3 className="font-serif font-bold text-xl text-foreground">
                  {isEditOpen ? "Edit Footwear Item" : "Add New Footwear"}
                </h3>
                <button
                  disabled={isSubmitting}
                  onClick={() => {
                    setIsAddOpen(false);
                    setIsEditOpen(false);
                    resetForm();
                  }}
                  className="p-1.5 rounded-full bg-secondary text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={isEditOpen ? handleEditSubmit : handleAddSubmit} className="flex-grow overflow-y-auto p-6 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold block">Shoe Name</label>
                    <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Aurelius Oxford" className="w-full px-4 py-3 bg-secondary/40 border border-border rounded-xl text-sm focus:outline-none focus:border-foreground focus:ring-1 focus:ring-foreground text-foreground" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold block">Price (INR)</label>
                    <input type="number" required min={1} value={price} onChange={(e) => setPrice(Number(e.target.value) || 0)} className="w-full px-4 py-3 bg-secondary/40 border border-border rounded-xl text-sm focus:outline-none focus:border-foreground focus:ring-1 focus:ring-foreground text-foreground" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold block">Category</label>
                    <select value={category} onChange={(e) => setCategory(e.target.value as "Formal" | "Casual" | "Sports" | "Sandals" | "Slippers" | "Belts")} className="w-full px-4 py-3 bg-secondary/40 border border-border rounded-xl text-sm focus:outline-none focus:border-foreground focus:ring-1 focus:ring-foreground text-foreground">
                      <option value="Formal">Formal Shoes</option>
                      <option value="Casual">Casual Shoes</option>
                      <option value="Sports">Sports Shoes</option>
                      <option value="Sandals">Sandals</option>
                      <option value="Slippers">Slippers</option>
                      <option value="Belts">Belts</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold block">Status</label>
                    <select value={status} onChange={(e) => setStatus(e.target.value as any)} className="w-full px-4 py-3 bg-secondary/40 border border-border rounded-xl text-sm focus:outline-none focus:border-foreground focus:ring-1 focus:ring-foreground text-foreground">
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                      <option value="archived">Archived</option>
                      <option value="coming_soon">Coming Soon</option>
                    </select>
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold block">Material Details</label>
                    <input type="text" value={material} onChange={(e) => setMaterial(e.target.value)} placeholder="e.g., Handcrafted Full-Grain Leather" className="w-full px-4 py-3 bg-secondary/40 border border-border rounded-xl text-sm focus:outline-none focus:border-foreground focus:ring-1 focus:ring-foreground text-foreground" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold block">Description</label>
                  <textarea rows={3} required value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-4 py-3 bg-secondary/40 border border-border rounded-xl text-sm focus:outline-none focus:border-foreground focus:ring-1 focus:ring-foreground text-foreground resize-none" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold block">Sizes (Comma Separated)</label>
                    <input type="text" required value={sizesInput} onChange={(e) => setSizesInput(e.target.value)} className="w-full px-4 py-3 bg-secondary/40 border border-border rounded-xl text-sm focus:outline-none focus:border-foreground focus:ring-1 focus:ring-foreground text-foreground" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold block">Colors (Comma Separated)</label>
                    <input type="text" required value={colorsInput} onChange={(e) => setColorsInput(e.target.value)} className="w-full px-4 py-3 bg-secondary/40 border border-border rounded-xl text-sm focus:outline-none focus:border-foreground focus:ring-1 focus:ring-foreground text-foreground" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold block">Product Image</label>
                  <div className="flex gap-3 items-center">
                    <label className="flex-shrink-0 px-4 py-3 bg-secondary hover:bg-secondary/80 border border-border text-xs font-semibold uppercase rounded-xl cursor-pointer transition-colors">
                      <span>Upload Files</span>
                      <input 
                        type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" 
                        onChange={(e) => {
                          const files = Array.from(e.target.files || []);
                          if (files.length > 0) {
                            setUploadFiles(files);
                            setImageUrls(files.map(f => URL.createObjectURL(f)).join(", "));
                          }
                        }}
                      />
                    </label>
                    <span className="text-xs text-muted-foreground">OR</span>
                    <input type="text" value={imageUrls} onChange={(e) => setImageUrls(e.target.value)} placeholder="Comma separated URLs..." className="flex-grow px-4 py-3 bg-secondary/40 border border-border rounded-xl text-sm focus:outline-none focus:border-foreground focus:ring-1 focus:ring-foreground text-foreground" />
                  </div>
                </div>

                <div className="flex gap-6 items-center pt-2">
                  <label className="flex items-center gap-2.5 text-sm font-semibold cursor-pointer">
                    <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="w-4 h-4 accent-foreground" /> Featured
                  </label>
                  <label className="flex items-center gap-2.5 text-sm font-semibold cursor-pointer">
                    <input type="checkbox" checked={newArrival} onChange={(e) => setNewArrival(e.target.checked)} className="w-4 h-4 accent-foreground" /> New Arrival
                  </label>
                </div>

                <div className="pt-5 border-t border-border/60 flex justify-end gap-3">
                  <button type="button" disabled={isSubmitting} onClick={() => { setIsAddOpen(false); setIsEditOpen(false); resetForm(); }} className="px-5 py-3 rounded-xl border border-border text-xs uppercase font-semibold text-muted-foreground hover:bg-secondary transition-colors cursor-pointer">Cancel</button>
                  <button type="submit" disabled={isSubmitting} className="px-6 py-3 rounded-xl bg-foreground hover:bg-foreground/90 text-background font-semibold text-xs uppercase tracking-wider shadow-xs disabled:opacity-50 flex items-center gap-2 cursor-pointer">
                    {isSubmitting && <Loader2 className="animate-spin h-4 w-4" />}
                    {isEditOpen ? "Save Changes" : "Create Product"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: SECURITY / CHANGE PASSWORD */}
        {isSecurityOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              onClick={() => {
                if (!isChangingPassword) {
                  setIsSecurityOpen(false);
                }
              }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />

            <div className="relative bg-card border border-border/80 rounded-2xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden z-10 shadow-xl">
              <div className="px-6 py-5 border-b border-border/60 flex justify-between items-center">
                <div className="flex items-center gap-2.5">
                  <KeyRound className="h-5 w-5 text-foreground" />
                  <h3 className="font-serif font-bold text-lg text-foreground">
                    Change Password
                  </h3>
                </div>
                <button
                  disabled={isChangingPassword}
                  onClick={() => setIsSecurityOpen(false)}
                  className="p-1.5 rounded-full bg-secondary text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  aria-label="Close dialog"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleChangePasswordSubmit} className="p-6 space-y-5 overflow-y-auto">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Enter your current password to authorize this change, followed by your new password.
                </p>

                {/* Current Password */}
                <div className="space-y-1.5">
                  <label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold block">
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      type={showCurrentPass ? "text" : "password"}
                      required
                      placeholder="Enter current password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full pl-4 pr-11 py-3 bg-secondary/40 border border-border rounded-xl text-sm focus:outline-none focus:border-foreground focus:ring-1 focus:ring-foreground font-medium text-foreground placeholder-muted-foreground"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPass(!showCurrentPass)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-muted-foreground hover:text-foreground cursor-pointer"
                      aria-label={showCurrentPass ? "Hide current password" : "Show current password"}
                    >
                      {showCurrentPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div className="space-y-1.5">
                  <label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold block">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPass ? "text" : "password"}
                      required
                      placeholder="Minimum 8 characters"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full pl-4 pr-11 py-3 bg-secondary/40 border border-border rounded-xl text-sm focus:outline-none focus:border-foreground focus:ring-1 focus:ring-foreground font-medium text-foreground placeholder-muted-foreground"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPass(!showNewPass)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-muted-foreground hover:text-foreground cursor-pointer"
                      aria-label={showNewPass ? "Hide new password" : "Show new password"}
                    >
                      {showNewPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Confirm New Password */}
                <div className="space-y-1.5">
                  <label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold block">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPass ? "text" : "password"}
                      required
                      placeholder="Re-enter new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full pl-4 pr-11 py-3 bg-secondary/40 border border-border rounded-xl text-sm focus:outline-none focus:border-foreground focus:ring-1 focus:ring-foreground font-medium text-foreground placeholder-muted-foreground"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPass(!showConfirmPass)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-muted-foreground hover:text-foreground cursor-pointer"
                      aria-label={showConfirmPass ? "Hide confirm password" : "Show confirm password"}
                    >
                      {showConfirmPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Password validation indicators */}
                <div className="p-3 rounded-xl bg-secondary/60 border border-border text-[11px] space-y-1.5 text-muted-foreground">
                  <div className={`flex items-center gap-1.5 ${newPassword.length >= 8 ? "text-[#2E7D32] font-semibold" : ""}`}>
                    <div className={`w-1.5 h-1.5 rounded-full ${newPassword.length >= 8 ? "bg-[#2E7D32]" : "bg-neutral-400"}`} />
                    <span>Minimum 8 characters</span>
                  </div>
                  <div className={`flex items-center gap-1.5 ${newPassword && confirmPassword && newPassword === confirmPassword ? "text-[#2E7D32] font-semibold" : ""}`}>
                    <div className={`w-1.5 h-1.5 rounded-full ${newPassword && confirmPassword && newPassword === confirmPassword ? "bg-[#2E7D32]" : "bg-neutral-400"}`} />
                    <span>Passwords match</span>
                  </div>
                </div>

                {securityError && (
                  <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
                    <span>{securityError}</span>
                  </div>
                )}

                {securitySuccess && (
                  <div className="p-3.5 rounded-xl bg-[#EAF5EC] border border-[#2E7D32]/30 text-[#2E7D32] text-xs font-semibold flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{securitySuccess}</span>
                  </div>
                )}

                <div className="pt-4 border-t border-border/60 flex justify-end gap-3">
                  <button
                    type="button"
                    disabled={isChangingPassword}
                    onClick={() => setIsSecurityOpen(false)}
                    className="px-5 py-3 rounded-xl border border-border text-xs uppercase font-semibold text-muted-foreground hover:bg-secondary transition-colors cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={isChangingPassword || newPassword.length < 8 || newPassword !== confirmPassword}
                    className="px-6 py-3 rounded-xl bg-foreground hover:bg-foreground/90 text-background font-semibold text-xs uppercase tracking-wider shadow-xs disabled:opacity-50 flex items-center gap-2 cursor-pointer"
                  >
                    {isChangingPassword && <Loader2 className="animate-spin h-4 w-4" />}
                    Update Password
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

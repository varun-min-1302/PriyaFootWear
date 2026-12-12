import { createClient } from "@/lib/supabase/server";
import {
  verifyAdminSession,
  UnauthorizedError,
  ForbiddenError,
} from "@/lib/security/adminAuth";
import { TrendingUp, Users, Share2, MessageSquare, ArrowLeft, ShieldAlert } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AnalyticsDashboard() {
  const supabase = await createClient();

  try {
    await verifyAdminSession(supabase);
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      redirect("/admin");
    }
    if (err instanceof ForbiddenError) {
      return (
        <div className="pt-32 pb-20 px-4 text-center max-w-md mx-auto space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center mx-auto text-red-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="font-serif font-bold text-2xl text-foreground">Access Denied</h1>
          <p className="text-sm text-muted-foreground">
            Your account does not have administrator privileges to view store analytics.
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-foreground text-background text-xs font-semibold uppercase tracking-wider"
          >
            Return to Storefront
          </Link>
        </div>
      );
    }
    redirect("/admin");
  }

  // Fetch products and aggregate stats
  const { data: products } = await supabase
    .from("products")
    .select("id, name, images, view_count, share_count, enquiry_count")
    .order("view_count", { ascending: false });

  const totalViews = products?.reduce((acc, p) => acc + (p.view_count || 0), 0) || 0;
  const totalShares = products?.reduce((acc, p) => acc + (p.share_count || 0), 0) || 0;
  const totalEnquiries = products?.reduce((acc, p) => acc + (p.enquiry_count || 0), 0) || 0;

  const topViewed = (products || []).slice(0, 5);
  const topEnquired = [...(products || [])]
    .sort((a, b) => (b.enquiry_count || 0) - (a.enquiry_count || 0))
    .slice(0, 5);

  return (
    <div className="pt-24 bg-background min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40 pb-6">
          <div className="flex items-center gap-3">
            <TrendingUp className="h-8 w-8 text-foreground" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight text-foreground">
                Analytics Dashboard
              </h1>
              <p className="text-xs text-muted-foreground font-medium">
                Real-time performance metrics and customer engagement tracking.
              </p>
            </div>
          </div>
          <Link
            href="/admin"
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-foreground text-background font-semibold text-xs uppercase tracking-wider hover:bg-foreground/90 transition-all duration-200 shadow-xs"
          >
            <ArrowLeft className="h-4.5 w-4.5" />
            Back to Inventory
          </Link>
        </div>

        {/* High Level Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-card border border-border/80 flex items-center justify-between shadow-xs">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                Total Views
              </span>
              <p className="text-3xl font-black mt-1 text-foreground">{totalViews}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-secondary text-foreground">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="p-6 rounded-2xl bg-card border border-border/80 flex items-center justify-between shadow-xs">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                WhatsApp Enquiries
              </span>
              <p className="text-3xl font-black mt-1 text-[#2E7D32]">{totalEnquiries}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#EAF5EC] text-[#2E7D32]">
              <MessageSquare className="h-5 w-5 fill-current" />
            </div>
          </div>
          <div className="p-6 rounded-2xl bg-card border border-border/80 flex items-center justify-between shadow-xs">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                Total Shares
              </span>
              <p className="text-3xl font-black mt-1 text-foreground">{totalShares}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-secondary text-foreground">
              <Share2 className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Top Products */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-card border border-border/80 rounded-2xl overflow-hidden shadow-xs">
            <div className="px-6 py-5 border-b border-border/60">
              <h3 className="font-serif font-bold text-base text-foreground tracking-wide">
                Most Viewed Footwear
              </h3>
            </div>
            <div className="divide-y divide-border/40">
              {topViewed.map((p, idx) => (
                <div key={p.id} className="p-4 px-6 flex items-center justify-between hover:bg-secondary/30 transition-colors">
                  <div className="flex items-center gap-4">
                    <span className="text-lg font-bold text-muted-foreground/40 w-6">{idx + 1}</span>
                    <div className="relative w-12 h-12 rounded-xl bg-secondary overflow-hidden border border-border/60 shrink-0">
                      <Image
                        src={p.images?.[0] || "/placeholder.jpg"}
                        alt={p.name}
                        fill
                        className="object-contain p-1"
                        sizes="48px"
                      />
                    </div>
                    <p className="font-bold text-sm text-foreground line-clamp-1">{p.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg text-foreground">{p.view_count || 0}</p>
                    <p className="text-[10px] uppercase font-bold text-muted-foreground">Views</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border/80 rounded-2xl overflow-hidden shadow-xs">
            <div className="px-6 py-5 border-b border-border/60">
              <h3 className="font-serif font-bold text-base text-foreground tracking-wide">
                Highest Conversion (Enquiries)
              </h3>
            </div>
            <div className="divide-y divide-border/40">
              {topEnquired.map((p, idx) => (
                <div key={p.id} className="p-4 px-6 flex items-center justify-between hover:bg-secondary/30 transition-colors">
                  <div className="flex items-center gap-4">
                    <span className="text-lg font-bold text-muted-foreground/40 w-6">{idx + 1}</span>
                    <div className="relative w-12 h-12 rounded-xl bg-secondary overflow-hidden border border-border/60 shrink-0">
                      <Image
                        src={p.images?.[0] || "/placeholder.jpg"}
                        alt={p.name}
                        fill
                        className="object-contain p-1"
                        sizes="48px"
                      />
                    </div>
                    <p className="font-bold text-sm text-foreground line-clamp-1">{p.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg text-[#2E7D32]">{p.enquiry_count || 0}</p>
                    <p className="text-[10px] uppercase font-bold text-muted-foreground">Enquiries</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

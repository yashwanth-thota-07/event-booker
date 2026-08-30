import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  CalendarPlus,
  ClipboardList,
  IndianRupee,
  LayoutDashboard,
  Loader2,
  Ticket,
  TicketPlus,
  Users,
} from "lucide-react";
import { SellerShell } from "@/components/ui/seller-shell";
import { CardMediaSwitcher } from "@/components/ui/media-gallery";
import {
  ApiError,
  getSellerDashboard,
  getSellerPosts,
  type SellerPost,
  type SellerStats,
} from "@/lib/api";
import { getCurrentSeller } from "@/lib/auth";

function formatINR(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function StatCard({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: typeof LayoutDashboard;
  label: string;
  value: string;
  accent: string;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/5 p-6">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-400">{label}</span>
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-full ${accent}`}
        >
          <Icon className="h-5 w-5 text-white" />
        </div>
      </div>
      <span className="text-3xl font-bold text-white">{value}</span>
    </div>
  );
}

export function SellerDashboard() {
  const navigate = useNavigate();
  const seller = getCurrentSeller();
  const [stats, setStats] = useState<SellerStats | null>(null);
  const [posts, setPosts] = useState<SellerPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    Promise.all([getSellerDashboard(), getSellerPosts()])
      .then(([statsData, postsData]) => {
        if (!cancelled) {
          setStats(statsData);
          setPosts(postsData);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : "Unable to load dashboard."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <SellerShell>
      <div className="flex flex-col gap-8">
        <header className="flex flex-col gap-1">
          <h1 className="text-3xl font-semibold text-white">
            Welcome back, {seller?.companyName || "Seller"}
          </h1>
          <p className="text-base text-gray-400">
            Here&apos;s how your events are performing.
          </p>
        </header>

        {error && (
          <div className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-gray-400">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p className="mt-3 text-sm">Loading dashboard...</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                icon={LayoutDashboard}
                label="Total Events"
                value={String(stats?.totalEvents ?? 0)}
                accent="bg-gradient-to-br from-purple-500 to-pink-500"
              />
              <StatCard
                icon={TicketPlus}
                label="Tickets Sold"
                value={String(stats?.totalTicketsSold ?? 0)}
                accent="bg-gradient-to-br from-indigo-500 to-blue-500"
              />
              <StatCard
                icon={IndianRupee}
                label="Total Revenue"
                value={formatINR(stats?.totalRevenue ?? 0)}
                accent="bg-gradient-to-br from-amber-500 to-orange-500"
              />
              <StatCard
                icon={Users}
                label="Tickets Remaining"
                value={String(stats?.totalRemainingTickets ?? 0)}
                accent="bg-gradient-to-br from-emerald-500 to-teal-500"
              />
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/5 p-6">
                <div className="flex items-center gap-2">
                  <CalendarPlus className="h-5 w-5 text-white" />
                  <h2 className="text-lg font-semibold text-white">
                    Create a new event
                  </h2>
                </div>
                <p className="text-sm leading-relaxed text-gray-400">
                  List a new event on EventHub with images, videos, pricing and
                  inventory. It will be live for users to discover and book.
                </p>
                <Link
                  to="/seller/create-event"
                  className="mt-2 flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 px-5 py-3 text-base font-semibold text-white shadow-lg shadow-pink-500/30 transition hover:brightness-110"
                >
                  <Ticket className="h-5 w-5" />
                  Create Event
                </Link>
              </div>

              <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/5 p-6">
                <div className="flex items-center gap-2">
                  <ClipboardList className="h-5 w-5 text-white" />
                  <h2 className="text-lg font-semibold text-white">
                    Review your events
                  </h2>
                </div>
                <p className="text-sm leading-relaxed text-gray-400">
                  Track ticket sales, revenue and remaining inventory for every
                  event you have listed.
                </p>
                <button
                  type="button"
                  onClick={() => navigate("/seller/my-events")}
                  className="mt-2 flex items-center justify-center gap-2 rounded-full border border-white/15 px-5 py-3 text-base font-semibold text-white transition hover:bg-white/10"
                >
                  <ClipboardList className="h-5 w-5" />
                  My Events
                </button>
              </div>
            </div>

            {posts.length > 0 && (
              <div className="flex flex-col gap-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-white">
                    Recent Events
                  </h2>
                  <Link
                    to="/seller/my-events"
                    className="text-sm font-medium text-gray-400 transition hover:text-white"
                  >
                    View all
                  </Link>
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {posts.slice(0, 3).map((post) => {
                    const sold = post.totalQuantity - post.remainingQuantity;
                    return (
                      <Link
                        key={post._id}
                        to={`/seller/events/${post._id}`}
                        className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition hover:bg-white/10"
                      >
                        <div className="relative aspect-[16/9] overflow-hidden">
                          <CardMediaSwitcher
                            images={post.images}
                            alt={post.title}
                            placeholder={
                              <div className="flex h-full w-full items-center justify-center bg-white/5">
                                <Ticket className="h-10 w-10 text-white/30" />
                              </div>
                            }
                          />
                          <div className="pointer-events-none absolute left-3 top-3 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white backdrop-blur">
                            {formatDate(post.timestamp)}
                          </div>
                        </div>
                        <div className="flex flex-1 flex-col gap-2 p-5">
                          <h3 className="text-lg font-semibold leading-snug text-white group-hover:underline">
                            {post.title}
                          </h3>
                          <div className="mt-1 flex items-center justify-between text-sm">
                            <span className="text-gray-400">
                              <span className="text-white">{sold}</span>{" "}
                              sold
                            </span>
                            <span className="font-semibold text-white">
                              {formatINR(sold * post.price)}
                            </span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </SellerShell>
  );
}
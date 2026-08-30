import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bookmark,
  BookmarkCheck,
  CalendarDays,
  ChevronDown,
  Loader2,
  MapPin,
  Search,
  Ticket,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/ui/app-shell";
import { BorderBeam } from "@/components/ui/border-beam-search";
import { CardMediaSwitcher, MediaGallery } from "@/components/ui/media-gallery";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";
import {
  ApiError,
  fetchSaved,
  getEvents,
  toggleSavedPost,
  type SellerPost,
} from "@/lib/api";
import { payForEvent } from "@/lib/payment";

type SortValue = "" | "low" | "high";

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

function EventCard({
  post,
  saved,
  onToggleSave,
  onViewMore,
  onPay,
  paying,
}: {
  post: SellerPost;
  saved: boolean;
  onToggleSave: () => void;
  onViewMore: () => void;
  onPay: () => void;
  paying: boolean;
}) {
  const soldOut = post.remainingQuantity <= 0;

  return (
    <div
      onClick={onViewMore}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onViewMore();
        }
      }}
      className="flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition hover:bg-white/10"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <CardMediaSwitcher
          images={post.images}
          alt={post.title}
          placeholder={
            <div className="flex h-full w-full items-center justify-center bg-white/5">
              <CalendarDays className="h-10 w-10 text-white/30" />
            </div>
          }
        />
        <div className="pointer-events-none absolute left-3 top-3 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white backdrop-blur">
          {formatDate(post.timestamp)}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-semibold leading-snug text-white">
            {post.title}
          </h3>
          <span className="shrink-0 text-lg font-bold text-white">
            {formatINR(post.price)}
          </span>
        </div>

        <div className="relative text-[15px] text-gray-400">
          <p className="line-clamp-2 pr-16">{post.description}</p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onViewMore();
            }}
            className="absolute bottom-0 right-0 whitespace-nowrap rounded-full border border-white/15 px-3 py-1 text-xs font-medium text-white transition hover:bg-white/10"
          >
            View more
          </button>
        </div>

        <div className="mt-1 flex flex-wrap items-center justify-center gap-x-10 gap-y-1 text-base text-white">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-[18px] w-[18px]" />
            {post.city}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-[18px] w-[18px]" />
            {post.time}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-[18px] w-[18px]" />
            {Math.max(post.remainingQuantity, 0)} left
          </span>
        </div>

        <div className="mt-3 flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onPay();
            }}
            disabled={soldOut || paying}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 py-3 text-base font-semibold transition disabled:cursor-not-allowed disabled:opacity-50",
              soldOut
                ? "bg-white/5 text-gray-500"
                : "bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white shadow-lg shadow-pink-500/30 hover:brightness-110 hover:shadow-pink-500/50"
            )}
          >
            {paying ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Ticket className="h-5 w-5" />
            )}
            {soldOut ? "Sold out" : `Book now ${formatINR(post.price)}`}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave();
            }}
            aria-label={saved ? "Unsave event" : "Save event"}
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition",
              saved
                ? "border-white/25 bg-white/15 text-white"
                : "border-white/15 text-white hover:bg-white/10"
            )}
          >
            {saved ? (
              <BookmarkCheck className="h-5 w-5" />
            ) : (
              <Bookmark className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function DetailModal({
  post,
  onClose,
  onPay,
  paying,
  payingId,
}: {
  post: SellerPost | null;
  onClose: () => void;
  onPay: () => void;
  paying: boolean;
  payingId: string | null;
}) {
  if (!post) return null;
  const soldOut = post.remainingQuantity <= 0;

  return (
    <Modal open={!!post} onClose={onClose}>
      <div className="relative max-h-[55vh] w-full overflow-hidden">
        <MediaGallery
          images={post.images}
          videos={post.videos}
          alt={post.title}
          aspect="aspect-[21/9]"
          overlay={
            <div className="absolute inset-0 bg-gradient-to-t from-[#161616] via-[#161616]/40 to-transparent" />
          }
        />
      </div>
      <div className="relative -mt-24 flex flex-col gap-6 px-6 pb-8 sm:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold leading-tight text-white sm:text-4xl">
              {post.title}
            </h2>
            <p className="mt-2 text-base text-gray-400">
              by <span className="text-white/80">{post.companyName}</span>
            </p>
          </div>
          <span className="shrink-0 text-2xl font-bold text-white">
            {formatINR(post.price)}
          </span>
        </div>

        <p className="max-w-3xl text-base leading-relaxed text-gray-300 sm:text-lg">
          {post.description}
        </p>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-white/5 p-3">
            <div className="text-xs text-gray-400">Location</div>
            <div className="mt-1 text-base text-white">
              {post.location}, {post.city}
            </div>
          </div>
          <div className="rounded-xl bg-white/5 p-3">
            <div className="text-xs text-gray-400">Date</div>
            <div className="mt-1 text-base text-white">{formatDate(post.timestamp)}</div>
          </div>
          <div className="rounded-xl bg-white/5 p-3">
            <div className="text-xs text-gray-400">Time</div>
            <div className="mt-1 text-base text-white">{post.time}</div>
          </div>
          <div className="rounded-xl bg-white/5 p-3">
            <div className="text-xs text-gray-400">Region</div>
            <div className="mt-1 text-base text-white">
              {post.state}, {post.country}
            </div>
          </div>
          <div className="rounded-xl bg-white/5 p-3">
            <div className="text-xs text-gray-400">Tickets</div>
            <div className="mt-1 text-base text-white">
              {post.remainingQuantity} of {post.totalQuantity} left
            </div>
          </div>
          <div className="rounded-xl bg-white/5 p-3">
            <div className="text-xs text-gray-400">Price</div>
            <div className="mt-1 text-xl font-bold text-white">
              {formatINR(post.price)}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onPay}
          disabled={soldOut || paying}
          className={cn(
            "mt-2 flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-lg font-semibold transition disabled:cursor-not-allowed disabled:opacity-50",
            soldOut
              ? "bg-white/5 text-gray-500"
              : "bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white shadow-lg shadow-pink-500/30 hover:brightness-110 hover:shadow-pink-500/50"
          )}
        >
          {paying && payingId === post._id && (
            <Loader2 className="h-5 w-5 animate-spin" />
          )}
          {soldOut ? "Sold out" : `Book now ${formatINR(post.price)}`}
        </button>
      </div>
    </Modal>
  );
}

export function Home() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [city, setCity] = useState("");
  const [sort, setSort] = useState<SortValue>("");
  const [date, setDate] = useState("");
  const [posts, setPosts] = useState<SellerPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<SellerPost | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [saved, setSaved] = useState<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;
    fetchSaved()
      .then((data) => {
        if (!cancelled) setSaved(new Set(data.map((p) => p._id)));
      })
      .catch(() => {
        /* ignore saved-load errors */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const cities = useMemo(() => {
    const set = new Set<string>();
    posts.forEach((p) => {
      if (p.city) set.add(p.city);
    });
    return Array.from(set).sort();
  }, [posts]);

  useEffect(() => {
    let cancelled = false;
    getEvents({ search: debouncedSearch, city, sort, date })
      .then((data) => {
        if (!cancelled) {
          setPosts(data);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled)
          setError(err instanceof ApiError ? err.message : "Unable to load events.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, city, sort, date]);

  const handlePay = async (post: SellerPost) => {
    if (payingId) return;
    setPayingId(post._id);
    try {
      await payForEvent(post._id);
      navigate("/my-tickets");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to start payment.");
      setPayingId(null);
    }
  };

  const handleToggleSave = async (post: SellerPost) => {
    const prev = new Set(saved);
    try {
      const nowSaved = await toggleSavedPost(post._id);
      setSaved((curr) => {
        const next = new Set(curr);
        if (nowSaved) {
          next.add(post._id);
        } else {
          next.delete(post._id);
        }
        return next;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update saved events.");
      setSaved(prev);
    }
  };

  const hasFilters = debouncedSearch || city || sort || date;

  return (
    <AppShell>
      <div className="-mt-5 flex flex-col gap-8">
        <header className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-center gap-x-10  gap-y-3">
            <div className="relative w-full min-w-[260px] max-w-3xl">
              <BorderBeam
                size="line"
                colorVariant="colorful"
                duration={3.1}
                borderRadius={34}
              >
                <div
                  className="flex h-14 w-full items-center gap-3 rounded-[34px] px-5"
                  style={{
                    background: "#1d1d1d",
                    boxShadow:
                      "inset 0 0 0 1px rgba(44,47,54,0.52), inset 0 0 50px 0 rgba(255,255,255,0.02)",
                  }}
                >
                  <Search className="h-6 w-6 shrink-0 text-gray-500" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search events by title..."
                    className="w-full bg-transparent text-lg text-white placeholder-gray-500 focus:outline-none"
                  />
                </div>
              </BorderBeam>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="h-12 appearance-none rounded-[28px] py-2 pl-5 pr-10 text-sm text-white focus:outline-none focus:ring-2 focus:ring-white/20"
                  style={{
                    background: "#1d1d1d",
                    boxShadow:
                      "inset 0 0 0 1px rgba(44,47,54,0.52), inset 0 0 50px 0 rgba(255,255,255,0.02)",
                  }}
                >
                  <option value="" className="bg-[#1a1a1a]">
                    All cities
                  </option>
                  {cities.map((c) => (
                    <option key={c} value={c} className="bg-[#1a1a1a]">
                      {c}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
              </div>

              <div className="relative">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortValue)}
                  className="h-12 appearance-none rounded-[28px] py-2 pl-5 pr-10 text-sm text-white focus:outline-none focus:ring-2 focus:ring-white/20"
                  style={{
                    background: "#1d1d1d",
                    boxShadow:
                      "inset 0 0 0 1px rgba(44,47,54,0.52), inset 0 0 50px 0 rgba(255,255,255,0.02)",
                  }}
                >
                  <option value="" className="bg-[#1a1a1a]">
                    Prices
                  </option>
                  <option value="low" className="bg-[#1a1a1a]">
                    Price: Low to High
                  </option>
                  <option value="high" className="bg-[#1a1a1a]">
                    Price: High to Low
                  </option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
              </div>

              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-12 rounded-[28px] py-2 pl-5 pr-10 text-sm text-white focus:outline-none focus:ring-2 focus:ring-white/20"
                style={{
                  background: "#1d1d1d",
                  boxShadow:
                    "inset 0 0 0 1px rgba(44,47,54,0.52), inset 0 0 50px 0 rgba(255,255,255,0.02)",
                  colorScheme: "dark",
                }}
              />
            </div>
          </div>
        </header>

        {error && (
          <div className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-gray-400">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p className="mt-3 text-sm">Loading events...</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <p className="text-lg font-medium text-white">No events found</p>
            <p className="mt-1 text-sm text-gray-400">
              Try adjusting your search or filters.
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setDebouncedSearch("");
                  setCity("");
                  setSort("");
                  setDate("");
                }}
                className="mt-4 rounded-full border border-white/15 px-5 py-2 text-sm text-white transition hover:bg-white/10"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <EventCard
                key={post._id}
                post={post}
                saved={saved.has(post._id)}
                onToggleSave={() => handleToggleSave(post)}
                onViewMore={() => setSelected(post)}
                onPay={() => handlePay(post)}
                paying={payingId === post._id}
              />
            ))}
          </div>
        )}
      </div>

      <DetailModal
        post={selected}
        onClose={() => setSelected(null)}
        onPay={() => selected && handlePay(selected)}
        paying={payingId !== null}
        payingId={payingId}
      />
    </AppShell>
  );
}

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bookmark,
  BookmarkCheck,
  CalendarDays,
  Loader2,
  MapPin,
  Ticket,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/ui/app-shell";
import { CardMediaSwitcher, MediaGallery } from "@/components/ui/media-gallery";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";
import {
  ApiError,
  fetchSaved,
  toggleSavedPost,
  type SellerPost,
} from "@/lib/api";
import { payForEvent } from "@/lib/payment";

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

export function Saved() {
  const navigate = useNavigate();
  const [posts, setPosts] = useState<SellerPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<SellerPost | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchSaved()
      .then((data) => {
        if (!cancelled) {
          setPosts(data);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled)
          setError(err instanceof ApiError ? err.message : "Unable to load saved events.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleUnsave = async (post: SellerPost) => {
    try {
      await toggleSavedPost(post._id);
      setPosts((curr) => curr.filter((p) => p._id !== post._id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update saved events.");
    }
  };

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

  const selectedSoldOut = selected ? selected.remainingQuantity <= 0 : false;

  return (
    <AppShell>
      <div className="flex flex-col gap-8">
        <h1 className="text-2xl font-semibold text-white">Saved</h1>

        {error && (
          <div className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-gray-400">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p className="mt-3 text-sm">Loading saved events...</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <Bookmark className="h-10 w-10 text-white/30" />
            <p className="mt-3 text-lg font-medium text-white">Nothing saved yet</p>
            <p className="mt-1 text-sm text-gray-400">
              Tap the bookmark icon on an event to save it here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => {
              const soldOut = post.remainingQuantity <= 0;
              return (
                <div
                  key={post._id}
                  onClick={() => setSelected(post)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelected(post);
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
                          setSelected(post);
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
                          handlePay(post);
                        }}
                        disabled={soldOut || payingId === post._id}
                        className={cn(
                          "flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 py-3 text-base font-semibold transition disabled:cursor-not-allowed disabled:opacity-50",
                          soldOut
                            ? "bg-white/5 text-gray-500"
                            : "bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white shadow-lg shadow-pink-500/30 hover:brightness-110 hover:shadow-pink-500/50"
                        )}
                      >
                        {payingId === post._id ? (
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
                          handleUnsave(post);
                        }}
                        aria-label="Unsave event"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white transition hover:bg-white/10"
                      >
                        <BookmarkCheck className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Modal open={!!selected} onClose={() => setSelected(null)}>
        {selected && (
          <>
            <div className="relative max-h-[55vh] w-full overflow-hidden">
              <MediaGallery
                images={selected.images}
                videos={selected.videos}
                alt={selected.title}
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
                    {selected.title}
                  </h2>
                  <p className="mt-2 text-base text-gray-400">
                    by <span className="text-white/80">{selected.companyName}</span>
                  </p>
                </div>
                <span className="shrink-0 text-2xl font-bold text-white">
                  {formatINR(selected.price)}
                </span>
              </div>

              <p className="max-w-3xl text-base leading-relaxed text-gray-300 sm:text-lg">
                {selected.description}
              </p>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-white/5 p-3">
                  <div className="text-xs text-gray-400">Location</div>
                  <div className="mt-1 text-base text-white">
                    {selected.location}, {selected.city}
                  </div>
                </div>
                <div className="rounded-xl bg-white/5 p-3">
                  <div className="text-xs text-gray-400">Date</div>
                  <div className="mt-1 text-base text-white">{formatDate(selected.timestamp)}</div>
                </div>
                <div className="rounded-xl bg-white/5 p-3">
                  <div className="text-xs text-gray-400">Time</div>
                  <div className="mt-1 text-base text-white">{selected.time}</div>
                </div>
                <div className="rounded-xl bg-white/5 p-3">
                  <div className="text-xs text-gray-400">Region</div>
                  <div className="mt-1 text-base text-white">
                    {selected.state}, {selected.country}
                  </div>
                </div>
                <div className="rounded-xl bg-white/5 p-3">
                  <div className="text-xs text-gray-400">Tickets</div>
                  <div className="mt-1 text-base text-white">
                    {selected.remainingQuantity} of {selected.totalQuantity} left
                  </div>
                </div>
                <div className="rounded-xl bg-white/5 p-3">
                  <div className="text-xs text-gray-400">Price</div>
                  <div className="mt-1 text-xl font-bold text-white">
                    {formatINR(selected.price)}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handlePay(selected)}
                disabled={selectedSoldOut || payingId === selected._id}
                className={cn(
                  "mt-2 flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-lg font-semibold transition disabled:cursor-not-allowed disabled:opacity-50",
                  selectedSoldOut
                    ? "bg-white/5 text-gray-500"
                    : "bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white shadow-lg shadow-pink-500/30 hover:brightness-110 hover:shadow-pink-500/50"
                )}
              >
                {payingId === selected._id && (
                  <Loader2 className="h-5 w-5 animate-spin" />
                )}
                {selectedSoldOut
                  ? "Sold out"
                  : `Book now ${formatINR(selected.price)}`}
              </button>
            </div>
          </>
        )}
      </Modal>
    </AppShell>
  );
}

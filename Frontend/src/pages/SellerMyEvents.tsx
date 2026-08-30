import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CalendarDays,
  ClipboardList,
  IndianRupee,
  Loader2,
  MapPin,
  Ticket,
  TicketPlus,
  Trash2,
  Users,
} from "lucide-react";
import { SellerShell } from "@/components/ui/seller-shell";
import { CardMediaSwitcher } from "@/components/ui/media-gallery";
import {
  ApiError,
  deleteSellerPost,
  getSellerPosts,
  type SellerPost,
} from "@/lib/api";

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

export function SellerMyEvents() {
  const [posts, setPosts] = useState<SellerPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const navigate = useNavigate();

  const handleDelete = async (postId: string) => {
    setDeletingId(postId);
    setError("");
    try {
      await deleteSellerPost(postId);
      setPosts((current) => current.filter((post) => post._id !== postId));
      setConfirmDeleteId(null);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Unable to delete the event."
      );
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    let cancelled = false;
    getSellerPosts()
      .then((data) => {
        if (!cancelled) {
          setPosts(data);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : "Unable to load your events."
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
      <div className="flex flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-white">My Events</h1>
            <p className="mt-1 text-base text-gray-400">
              Every event you have listed on EventHub.
            </p>
          </div>
          <Link
            to="/seller/create-event"
            className="flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 px-5 py-3 text-base font-semibold text-white shadow-lg shadow-pink-500/30 transition hover:brightness-110"
          >
            <TicketPlus className="h-5 w-5" />
            Create Event
          </Link>
        </header>

        {error && (
          <div className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-gray-400">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p className="mt-3 text-sm">Loading your events...</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <ClipboardList className="h-10 w-10 text-white/30" />
            <p className="mt-3 text-lg font-medium text-white">No events yet</p>
            <p className="mt-1 text-sm text-gray-400">
              Create your first event to start selling tickets.
            </p>
            <Link
              to="/seller/create-event"
              className="mt-4 flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 px-5 py-2.5 text-base font-semibold text-white shadow-lg shadow-pink-500/30 transition hover:brightness-110"
            >
              <TicketPlus className="h-5 w-5" />
              Create Event
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => {
              const sold = Math.max(post.totalQuantity - post.remainingQuantity, 0);
              const revenue = sold * post.price;
              const soldOut = post.remainingQuantity <= 0;
              return (
                <div
                  key={post._id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition group"
                >
                  <div
                      className="relative aspect-[16/10] cursor-pointer overflow-hidden"
                      onClick={() => navigate(`/seller/events/${post._id}`)}
                    >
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
                    {soldOut ? (
                      <div className="pointer-events-none absolute right-3 top-3 rounded-full bg-red-500/80 px-3 py-1 text-xs font-medium text-white backdrop-blur">
                        Sold out
                      </div>
                    ) : (
                      <div className="pointer-events-none absolute right-3 top-3 rounded-full bg-emerald-600/80 px-3 py-1 text-xs font-medium text-white backdrop-blur">
                        Live
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col gap-4 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <Link
                        to={`/seller/events/${post._id}`}
                        className="text-lg font-semibold leading-snug text-white group-hover:underline"
                      >
                        {post.title}
                      </Link>
                      <span className="shrink-0 text-lg font-bold text-white">
                        {formatINR(post.price)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-1 text-sm text-white">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-4 w-4" />
                        {post.city}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Ticket className="h-4 w-4" />
                        {sold} sold
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-4 w-4" />
                        {post.remainingQuantity} left
                      </span>
                    </div>

                    <div className="mt-auto flex items-center justify-between rounded-xl bg-white/5 px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 text-sm text-gray-400">
                        <IndianRupee className="h-4 w-4" />
                        Revenue
                      </span>
                      <span className="text-base font-bold text-white">
                        {formatINR(revenue)}
                      </span>
                    </div>

                    {confirmDeleteId === post._id ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleDelete(post._id)}
                          disabled={deletingId === post._id}
                          className="flex flex-1 items-center justify-center gap-2 rounded-full bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {deletingId === post._id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                          Yes, delete event
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          disabled={deletingId === post._id}
                          className="rounded-full border border-white/15 px-4 py-2.5 text-sm font-semibold text-gray-300 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(post._id)}
                        className="flex w-full items-center justify-center gap-2 rounded-full border border-red-500/50 px-4 py-2.5 text-sm font-semibold text-red-400 transition hover:bg-red-500/10"
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete Event
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </SellerShell>
  );
}
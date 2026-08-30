import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  IndianRupee,
  Loader2,
  MapPin,
  Ticket,
  Trash2,
  Users,
} from "lucide-react";
import { SellerShell } from "@/components/ui/seller-shell";
import { MediaGallery } from "@/components/ui/media-gallery";
import {
  ApiError,
  deleteSellerPost,
  getSellerPostDetails,
  getSellerPosts,
  type SellerPost,
  type SellerPostDetails,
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

function StatTile({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Ticket;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-white/5 p-5">
      <div className="flex items-center gap-2 text-xs text-gray-400">
        <Icon className="h-4 w-4" />
        {label}
      </div>
      <div className="mt-2 text-2xl font-bold text-white">{value}</div>
    </div>
  );
}

export function SellerEventDetails() {
  const navigate = useNavigate();
  const { postId } = useParams<{ postId: string }>();
  const [post, setPost] = useState<SellerPost | null>(null);
  const [stats, setStats] = useState<SellerPostDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const missingId = !postId;

  useEffect(() => {
    if (!postId) return;
    let cancelled = false;

    Promise.all([getSellerPostDetails(postId), getSellerPosts()])
      .then(([statsData, postsData]) => {
        if (cancelled) return;
        const match = postsData.find((p) => p._id === postId) ?? null;
        setStats(statsData);
        setPost(match);
        setError(match ? "" : "Event not found for your account.");
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : "Unable to load event details."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [postId]);

  const sold = Math.max((post?.totalQuantity ?? 0) - (post?.remainingQuantity ?? 0), 0);
  const ticketsSold = stats?.ticketsSold ?? sold;
  const totalRevenue = stats?.totalRevenue ?? sold * (post?.price ?? 0);

  const handleDelete = async () => {
    if (!postId) return;
    setDeleting(true);
    setError("");
    try {
      await deleteSellerPost(postId);
      navigate("/seller/my-events");
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Unable to delete the event."
      );
      setDeleting(false);
      setConfirmingDelete(false);
    }
  };

  return (
    <SellerShell>
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate("/seller/my-events")}
            className="flex w-fit items-center gap-2 text-sm font-medium text-gray-400 transition hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to My Events
          </button>

          {(post || missingId) && (
            <div className="flex items-center gap-2">
              {confirmingDelete ? (
                <>
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={deleting || !postId}
                    className="flex items-center gap-2 rounded-full bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {deleting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                    Yes, delete event
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(false)}
                    disabled={deleting}
                    className="rounded-full border border-white/15 px-4 py-2.5 text-sm font-semibold text-gray-300 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  className="flex items-center gap-2 rounded-full border border-red-500/50 px-4 py-2.5 text-sm font-semibold text-red-400 transition hover:bg-red-500/10"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete Event
                </button>
              )}
            </div>
          )}
        </div>

        {missingId && (
          <div className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400">
            No event specified.
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        {loading && !missingId ? (
          <div className="flex flex-col items-center justify-center py-24 text-gray-400">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p className="mt-3 text-sm">Loading event details...</p>
          </div>
        ) : post ? (
          <>
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
              <MediaGallery
                images={post.images}
                videos={post.videos}
                alt={post.title}
                aspect="aspect-[21/9] max-h-[45vh]"
                overlay={
                  <div className="absolute inset-0 bg-gradient-to-t from-[#161616] via-[#161616]/40 to-transparent" />
                }
              />
              <div className="relative -mt-24 flex flex-col gap-4 px-6 pb-8 sm:px-10">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h1 className="text-3xl font-bold leading-tight text-white sm:text-4xl">
                      {stats?.eventName ?? post.title}
                    </h1>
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

                <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-base text-white">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-[18px] w-[18px]" />
                    {post.location}, {post.city}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-[18px] w-[18px]" />
                    {formatDate(stats?.date ?? post.timestamp)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Ticket className="h-[18px] w-[18px]" />
                    {post.time}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <StatTile
                icon={Ticket}
                label="Tickets Sold"
                value={String(ticketsSold)}
              />
              <StatTile
                icon={IndianRupee}
                label="Total Revenue"
                value={formatINR(totalRevenue)}
              />
              <StatTile
                icon={Users}
                label="Tickets Remaining"
                value={String(stats?.remainingTickets ?? post.remainingQuantity)}
              />
              <StatTile
                icon={Ticket}
                label="Total Inventory"
                value={String(post.totalQuantity)}
              />
            </div>
          </>
        ) : null}
      </div>
    </SellerShell>
  );
}
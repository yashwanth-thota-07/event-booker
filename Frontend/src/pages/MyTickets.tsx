import { useEffect, useState } from "react";
import { CalendarDays, Check, Copy, Loader2, MapPin, Ticket } from "lucide-react";
import { AppShell } from "@/components/ui/app-shell";
import { CardMediaSwitcher } from "@/components/ui/media-gallery";
import { Modal } from "@/components/ui/modal";
import { ApiError, fetchTickets, type SellerPost, type Ticket as TicketType } from "@/lib/api";
import { cn } from "@/lib/utils";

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

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label="Copy to clipboard"
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 text-gray-300 transition hover:bg-white/10 hover:text-white"
    >
      {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
    </button>
  );
}

function TicketDetailModal({
  ticket,
  event,
  onClose,
}: {
  ticket: TicketType;
  event: SellerPost;
  onClose: () => void;
}) {
  const used = ticket.isUsed ? "Yes" : "No";

  return (
    <Modal open onClose={onClose}>
      <div className="flex flex-col gap-6 p-6 sm:p-8">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold leading-tight text-white sm:text-3xl">
              {event.title}
            </h2>
            <p className="mt-1 text-sm text-gray-400">
              by <span className="text-white/80">{event.companyName}</span>
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <span className="rounded-full bg-green-600/80 px-3 py-1 text-xs font-medium text-white">
              {ticket.status}
            </span>
            <span className="text-sm text-gray-400">
              Booked on {formatDate(ticket.createdAt)}
            </span>
          </div>
        </header>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-white/5 p-4">
            <div className="text-xs text-gray-400">Ticket ID</div>
            <div className="mt-1 flex items-center justify-between gap-2">
              <span className="truncate text-sm font-semibold text-white">
                {ticket.ticketId}
              </span>
              <CopyButton value={ticket.ticketId} />
            </div>
          </div>
          <div className="rounded-xl bg-white/5 p-4">
            <div className="text-xs text-gray-400">Order ID</div>
            <div className="mt-1 flex items-center justify-between gap-2">
              <span className="truncate text-sm font-semibold text-white">
                {ticket.razorpayOrderId}
              </span>
              <CopyButton value={ticket.razorpayOrderId} />
            </div>
          </div>
          <div className="rounded-xl bg-white/5 p-4">
            <div className="text-xs text-gray-400">Amount</div>
            <div className="mt-1 text-lg font-bold text-white">
              {formatINR(ticket.amount)}
            </div>
          </div>
          <div className="rounded-xl bg-white/5 p-4">
            <div className="text-xs text-gray-400">Quantity</div>
            <div className="mt-1 text-lg font-bold text-white">
              {ticket.quantity} ticket{ticket.quantity === 1 ? "" : "s"}
            </div>
          </div>
          <div className="rounded-xl bg-white/5 p-4">
            <div className="text-xs text-gray-400">Status</div>
            <div className="mt-1 text-lg font-semibold text-white">{ticket.status}</div>
          </div>
          <div className="rounded-xl bg-white/5 p-4">
            <div className="text-xs text-gray-400">Used</div>
            <div className="mt-1 text-lg font-semibold text-white">{used}</div>
          </div>
        </div>

        <p className="text-sm text-gray-400">
          Keep this information safe. Your Order ID is used for support and refunds.
        </p>
      </div>
    </Modal>
  );
}

export function MyTickets() {
  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedTicket, setSelectedTicket] = useState<TicketType | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchTickets()
      .then((data) => {
        if (!cancelled) {
          setTickets(data);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled)
          setError(err instanceof ApiError ? err.message : "Unable to load tickets.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <AppShell>
      <div className="flex flex-col gap-6">
        <h1 className="text-2xl font-semibold text-white">My Tickets</h1>

        {error && (
          <div className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-gray-400">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p className="mt-3 text-sm">Loading tickets...</p>
          </div>
        ) : tickets.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <Ticket className="h-10 w-10 text-white/30" />
            <p className="mt-3 text-lg font-medium text-white">No tickets yet</p>
            <p className="mt-1 text-sm text-gray-400">
              Book an event to see your tickets here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {tickets.map((ticket) => {
              const event = ticket.event;
              if (!event) return null;
              const soldOut = event.remainingQuantity <= 0;
              return (
                <div
                  key={ticket._id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/5"
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <CardMediaSwitcher
                      images={event.images}
                      alt={event.title}
                      placeholder={
                        <div className="flex h-full w-full items-center justify-center bg-white/5">
                          <CalendarDays className="h-10 w-10 text-white/30" />
                        </div>
                      }
                    />
                    <div
                      className={cn(
                        "absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-medium text-white backdrop-blur",
                        ticket.status === "paid" ? "bg-green-600/80" : "bg-black/60"
                      )}
                    >
                      {ticket.status}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col gap-2 p-4">
                    <h3 className="text-base font-semibold leading-snug text-white">
                      {event.title}
                    </h3>
                    <p className="text-xs text-gray-400">{ticket.ticketId}</p>

                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-400">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {event.city}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {formatDate(event.timestamp)}
                      </span>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-3">
                      <span className="text-lg font-bold text-white">
                        {formatINR(ticket.amount)}
                      </span>
                      {soldOut && (
                        <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-gray-300">
                          Sold out
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedTicket(ticket)}
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-pink-500/30 transition hover:brightness-110 hover:shadow-pink-500/50"
                    >
                      <Ticket className="h-4 w-4" />
                      Ticket Detail
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {selectedTicket && selectedTicket.event && (
        <TicketDetailModal
          ticket={selectedTicket}
          event={selectedTicket.event}
          onClose={() => setSelectedTicket(null)}
        />
      )}
    </AppShell>
  );
}

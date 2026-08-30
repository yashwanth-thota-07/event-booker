import { createBuyOrder, verifyPayment } from "./api";
import { getToken } from "./auth";

const RAZORPAY_CHECKOUT_JS = "https://checkout.razorpay.com/v1/checkout.js";

interface RazorpaySuccessResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayErrorResponse {
  error?: {
    description?: string;
    reason?: string;
  };
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: RazorpaySuccessResponse) => void;
  prefill: { email: string; name?: string };
  theme: { color: string };
  modal: {
    ondismiss: () => void;
  };
}

interface RazorpayStatic {
  open: () => void;
  on: (event: string, handler: (response: RazorpayErrorResponse) => void) => void;
}

type RazorpayConstructor = new (options: RazorpayOptions) => RazorpayStatic;

function getWindowRazorpay(): RazorpayConstructor | null {
  return (window as unknown as { Razorpay?: RazorpayConstructor }).Razorpay ?? null;
}

/** Loads Razorpay's checkout.js once and returns the Razorpay constructor. */
async function loadRazorpayScript(): Promise<RazorpayConstructor> {
  const cached = getWindowRazorpay();
  if (cached) return cached;

  const existing = document.getElementById("razorpay-checkout-js");
  if (!existing) {
    const script = document.createElement("script");
    script.id = "razorpay-checkout-js";
    script.src = RAZORPAY_CHECKOUT_JS;
    script.async = true;
    document.body.appendChild(script);
    await new Promise<void>((resolve, reject) => {
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Unable to load Razorpay."));
    });
  }

  const razorpay = getWindowRazorpay();
  if (!razorpay) throw new Error("Razorpay failed to load.");
  return razorpay;
}

/**
 * Runs the full "Book now" flow for an event:
 * 1. Requires a logged-in user.
 * 2. Creates a Razorpay order via POST /create-order.
 * 3. Opens Razorpay's checkout modal.
 * 4. On success, verifies the payment via POST /verify-payment (which
 *    issues the ticket), then resolves so the caller can navigate.
 *
 * Resolves on success; rejects on payment failure or modal dismiss.
 * The caller is responsible for navigating (e.g. to /my-tickets).
 */
export async function payForEvent(eventId: string): Promise<void> {
  if (!getToken()) {
    throw new Error("You must be signed in to pay.");
  }

  const { orderId, key, amount } = await createBuyOrder(eventId);
  const Razorpay = await loadRazorpayScript();

  return new Promise<void>((resolve, reject) => {
    const options: RazorpayOptions = {
      key,
      amount,
      currency: "INR",
      name: "EventHub",
      description: "Event booking",
      order_id: orderId,
      handler: async () => {
        try {
          await verifyPayment({ razorpay_order_id: orderId });
          resolve();
        } catch (err) {
          reject(err instanceof Error ? err : new Error("Payment verification failed."));
        }
      },
      prefill: {
        email: "",
        name: "",
      },
      theme: {
        color: "#7c3aed",
      },
      modal: {
        ondismiss: () => reject(new Error("Payment cancelled.")),
      },
    };

    const razorpay = new Razorpay(options);

    razorpay.on("payment.failed", (response) => {
      const description =
        response.error?.description ?? response.error?.reason ?? "Payment failed.";
      reject(new Error(description));
    });

    razorpay.open();
  });
}

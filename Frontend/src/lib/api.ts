import { getToken, saveSession, type Role } from "./auth";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export interface SellerPost {
  _id: string;
  images: string[];
  videos: string[];
  title: string;
  description: string;
  price: number;
  location: string;
  city: string;
  state: string;
  country: string;
  timestamp: string;
  time: string;
  totalQuantity: number;
  remainingQuantity: number;
  companyEmail: string;
  companyName: string;
}

/**
 * Calls a backend endpoint. The backend auth routes register (user/seller)
 * return text for user and JSON for seller. This helper handles both,
 * always resolving to the message string.
 */
async function request<T extends { message?: string; token?: string }>(
  url: string,
  body: object
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Unable to reach the server. Please try again.", 0);
  }

  const contentType = res.headers.get("content-type") ?? "";
  let data: unknown = null;

  if (contentType.includes("application/json") || contentType.includes("json")) {
    try {
      data = await res.json();
    } catch {
      data = null;
    }
  } else {
    data = await res.text();
  }

  if (!res.ok) {
    const message =
      typeof data === "string" && data
        ? data
        : (data as { message?: string } | null)?.message ??
          "Something went wrong. Please try again.";
    throw new ApiError(message, res.status);
  }

  return data as T;
}

interface AuthResponse {
  message?: string;
  token?: string;
}

export interface UserLoginFields {
  emailID: string;
  password: string;
}

export interface UserRegisterFields {
  userID: string;
  emailID: string;
  password: string;
}

export interface SellerLoginFields {
  emailID: string;
  password: string;
}

export interface SellerRegisterFields {
  companyName: string;
  emailID: string;
  password: string;
  phoneNumber: string;
}

type Endpoint = {
  user: { login: string; register: string };
  seller: { login: string; register: string };
};

const ENDPOINTS: Endpoint = {
  user: { login: "/login", register: "/register" },
  seller: { login: "/loginSeller", register: "/registerSeller" },
};

async function login(role: Role, fields: UserLoginFields | SellerLoginFields) {
  const res = await request<AuthResponse>(ENDPOINTS[role].login, fields);
  if (!res.token) {
    throw new ApiError("No token returned from the server.", 500);
  }
  saveSession(res.token, role);
  return res;
}

async function register(
  role: Role,
  fields: UserRegisterFields | SellerRegisterFields
) {
  const res = await request<AuthResponse>(ENDPOINTS[role].register, fields);
  return res;
}

export const authApi = { login, register };

/**
 * Authenticated fetch wrapper: attaches the JWT Bearer token from storage.
 */
async function authedFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const token = getToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return fetch(url, { ...options, headers });
}

async function readJson(res: Response): Promise<unknown> {
  const contentType = res.headers.get("content-type") ?? "";
  if (contentType.includes("application/json") || contentType.includes("json")) {
    try {
      return await res.json();
    } catch {
      return null;
    }
  }
  return res.text();
}

export interface GetEventsParams {
  search?: string;
  city?: string;
  sort?: "low" | "high" | "";
  date?: string;
}

/**
 * Fetch events from the public search/filter endpoint.
 * GET /posts?search=&city=&sort=low|high&date=YYYY-MM-DD
 */
export async function getEvents(params: GetEventsParams = {}): Promise<SellerPost[]> {
  const query = new URLSearchParams();
  if (params.search) query.set("search", params.search);
  if (params.city) query.set("city", params.city);
  if (params.sort) query.set("sort", params.sort);
  if (params.date) query.set("date", params.date);
  const qs = query.toString();

  let res: Response;
  try {
    res = await fetch(`/posts${qs ? `?${qs}` : ""}`);
  } catch {
    throw new ApiError("Unable to reach the server. Please try again.", 0);
  }

  const data = (await readJson(res)) as {
    posts?: SellerPost[];
    message?: string;
  } | null;

  if (!res.ok) {
    throw new ApiError(data?.message ?? "Unable to load events.", res.status);
  }

  return data?.posts ?? [];
}

interface CreateOrderResponse {
  success?: boolean;
  order?: { id: string; amount?: number };
  key?: string;
  message?: string;
}

/**
 * Create a Razorpay order for an event (requires a logged-in user).
 * POST /create-order  { eventId }
 */
export async function createBuyOrder(
  eventId: string
): Promise<{ orderId: string; key: string; amount: number }> {
  let res: Response;
  try {
    res = await authedFetch("/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventId }),
    });
  } catch {
    throw new ApiError("Unable to reach the server. Please try again.", 0);
  }

  const data = (await readJson(res)) as CreateOrderResponse | null;

  if (!res.ok) {
    const message =
      data?.message ??
      (typeof data === "string" && data ? data : "Unable to create order.");
    throw new ApiError(message, res.status);
  }

  if (!data?.order?.id) {
    throw new ApiError("No order returned from the server.", 500);
  }

  return { orderId: data.order.id, key: data.key ?? "", amount: data.order.amount ?? 0 };
}

export interface PaymentVerificationParams {
  razorpay_order_id: string;
}

interface VerifyPaymentResponse {
  success?: boolean;
  message?: string;
}

/**
 * Complete a Razorpay payment in test mode and issue the ticket.
 * POST /verify-payment  { razorpay_order_id }
 */
export async function verifyPayment(
  params: PaymentVerificationParams
): Promise<void> {
  let res: Response;
  try {
    res = await authedFetch("/verify-payment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
  } catch {
    throw new ApiError("Unable to reach the server. Please try again.", 0);
  }

  const data = (await readJson(res)) as VerifyPaymentResponse | null;

  if (!res.ok) {
    const message =
      data?.message ??
      (typeof data === "string" && data ? data : "Payment verification failed.");
    throw new ApiError(message, res.status);
  }
}

export interface Ticket {
  _id: string;
  ticketId: string;
  razorpayOrderId: string;
  amount: number;
  quantity: number;
  status: string;
  isUsed: boolean;
  createdAt: string;
  event: SellerPost | null;
}

/**
 * Fetch the logged-in user's tickets joined with event details.
 * GET /my-tickets
 */
export async function fetchTickets(): Promise<Ticket[]> {
  let res: Response;
  try {
    res = await authedFetch("/my-tickets");
  } catch {
    throw new ApiError("Unable to reach the server. Please try again.", 0);
  }

  const data = (await readJson(res)) as { tickets?: Ticket[]; message?: string } | null;

  if (!res.ok) {
    throw new ApiError(data?.message ?? "Unable to load tickets.", res.status);
  }

  return data?.tickets ?? [];
}

/**
 * Toggle a post saved/un-saved for the logged-in user.
 * POST /saved/toggle  { eventId }
 */
export async function toggleSavedPost(eventId: string): Promise<boolean> {
  let res: Response;
  try {
    res = await authedFetch("/saved/toggle", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventId }),
    });
  } catch {
    throw new ApiError("Unable to reach the server. Please try again.", 0);
  }

  const data = (await readJson(res)) as { saved?: boolean; message?: string } | null;

  if (!res.ok) {
    throw new ApiError(data?.message ?? "Unable to update saved events.", res.status);
  }

  return !!data?.saved;
}

/**
 * Fetch the logged-in user's saved posts.
 * GET /saved
 */
export async function fetchSaved(): Promise<SellerPost[]> {
  let res: Response;
  try {
    res = await authedFetch("/saved");
  } catch {
    throw new ApiError("Unable to reach the server. Please try again.", 0);
  }

  const data = (await readJson(res)) as { posts?: SellerPost[]; message?: string } | null;

  if (!res.ok) {
    throw new ApiError(data?.message ?? "Unable to load saved events.", res.status);
  }

  return data?.posts ?? [];
}

export interface SellerStats {
  totalEvents: number;
  totalTicketsSold: number;
  totalRevenue: number;
  totalRemainingTickets: number;
}

/**
 * Fetch the logged-in seller's aggregate dashboard stats.
 * GET /seller/dashboard
 */
export async function getSellerDashboard(): Promise<SellerStats> {
  let res: Response;
  try {
    res = await authedFetch("/seller/dashboard");
  } catch {
    throw new ApiError("Unable to reach the server. Please try again.", 0);
  }

  const data = (await readJson(res)) as SellerStats | { message?: string } | null;

  if (!res.ok) {
    throw new ApiError(
      (data as { message?: string } | null)?.message ?? "Unable to load dashboard.",
      res.status
    );
  }

  return (data as SellerStats) ?? {
    totalEvents: 0,
    totalTicketsSold: 0,
    totalRevenue: 0,
    totalRemainingTickets: 0,
  };
}

/**
 * Fetch all events created by the logged-in seller.
 * GET /seller/posts
 */
export async function getSellerPosts(): Promise<SellerPost[]> {
  let res: Response;
  try {
    res = await authedFetch("/seller/posts");
  } catch {
    throw new ApiError("Unable to reach the server. Please try again.", 0);
  }

  const data = (await readJson(res)) as { posts?: SellerPost[]; message?: string } | null;

  if (!res.ok) {
    throw new ApiError(data?.message ?? "Unable to load your events.", res.status);
  }

  return data?.posts ?? [];
}

export interface SellerPostDetails {
  images?: string[];
  eventName?: string;
  ticketsSold: number;
  totalRevenue: number;
  remainingTickets: number;
  date?: string;
}

/**
 * Fetch per-event stats for one of the seller's events.
 * GET /seller/post/:postId
 */
export async function getSellerPostDetails(postId: string): Promise<SellerPostDetails> {
  let res: Response;
  try {
    res = await authedFetch(`/seller/post/${postId}`);
  } catch {
    throw new ApiError("Unable to reach the server. Please try again.", 0);
  }

  const data = (await readJson(res)) as SellerPostDetails | { message?: string } | null;

  if (!res.ok) {
    throw new ApiError(
      (data as { message?: string } | null)?.message ?? "Unable to load event details.",
      res.status
    );
  }

  return (data as SellerPostDetails) ?? {
    ticketsSold: 0,
    totalRevenue: 0,
    remainingTickets: 0,
  };
}

/**
 * Create a new event post for the logged-in seller (multipart upload).
 * POST /seller/post
 */
export async function createSellerPost(formData: FormData): Promise<SellerPost> {
  let res: Response;
  try {
    res = await authedFetch("/seller/post", {
      method: "POST",
      body: formData,
    });
  } catch {
    throw new ApiError("Unable to reach the server. Please try again.", 0);
  }

  const data = (await readJson(res)) as { post?: SellerPost; message?: string; error?: string } | null;

  if (!res.ok) {
    const message =
      data?.message ??
      data?.error ??
      (typeof data === "string" && data ? data : "Unable to create your event.");
    throw new ApiError(message, res.status);
  }

  if (!data?.post) {
    throw new ApiError("No post returned from the server.", 500);
  }

  return data.post;
}

/**
 * Delete one of the seller's own event posts.
 * DELETE /seller/post/:postId
 */
export async function deleteSellerPost(postId: string): Promise<void> {
  let res: Response;
  try {
    res = await authedFetch(`/seller/post/${postId}`, {
      method: "DELETE",
    });
  } catch {
    throw new ApiError("Unable to reach the server. Please try again.", 0);
  }

  const data = (await readJson(res)) as { message?: string; error?: string } | null;

  if (!res.ok) {
    const message =
      data?.message ??
      data?.error ??
      (typeof data === "string" && data ? data : "Unable to delete the event.");
    throw new ApiError(message, res.status);
  }
}

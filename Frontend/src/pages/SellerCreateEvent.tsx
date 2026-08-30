import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CalendarPlus,
  CloudUpload,
  ImagePlus,
  Loader2,
  Video,
  X,
} from "lucide-react";
import { SellerShell } from "@/components/ui/seller-shell";
import { ApiError, createSellerPost } from "@/lib/api";
import { cn } from "@/lib/utils";

const MAX_IMAGES = 5;
const MAX_VIDEOS = 2;

function LabeledInput({
  id,
  label,
  className,
  ...props
}: {
  id: string;
  label: string;
  className?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={cn("flex w-full flex-col gap-2", className)}>
      <label htmlFor={id} className="text-xs font-medium text-gray-400">
        {label}
      </label>
      <input
        id={id}
        className="w-full rounded-xl bg-white/10 px-5 py-3.5 text-base text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-400"
        {...props}
      />
    </div>
  );
}

function PreviewThumb({
  url,
  name,
  onRemove,
  video,
}: {
  url: string;
  name: string;
  onRemove: () => void;
  video?: boolean;
}) {
  return (
    <div className="relative h-20 w-28 overflow-hidden rounded-xl border border-white/10 bg-white/5">
      {video ? (
        <video src={url} className="h-full w-full object-cover" muted />
      ) : (
        <img src={url} alt={name} className="h-full w-full object-cover" />
      )}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${name}`}
        className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white transition hover:bg-black/90"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}

export function SellerCreateEvent() {
  const navigate = useNavigate();
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [country, setCountry] = useState("");
  const [time, setTime] = useState("");
  const [totalQuantity, setTotalQuantity] = useState("");
  const [remainingQuantity, setRemainingQuantity] = useState("");

  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [videos, setVideos] = useState<File[]>([]);
  const [videoPreviews, setVideoPreviews] = useState<string[]>([]);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const addFiles = (
    e: ChangeEvent<HTMLInputElement>,
    kind: "image" | "video"
  ) => {
    const selected = Array.from(e.target.files ?? []);
    if (kind === "image") {
      const room = MAX_IMAGES - images.length;
      const picked = selected.slice(0, room);
      setImages((curr) => [...curr, ...picked]);
      setImagePreviews((curr) => [
        ...curr,
        ...picked.map((f) => URL.createObjectURL(f)),
      ]);
    } else {
      const room = MAX_VIDEOS - videos.length;
      const picked = selected.slice(0, room);
      setVideos((curr) => [...curr, ...picked]);
      setVideoPreviews((curr) => [
        ...curr,
        ...picked.map((f) => URL.createObjectURL(f)),
      ]);
    }
    e.target.value = "";
  };

  const removeFile = (index: number, kind: "image" | "video") => {
    if (kind === "image") {
      setImages((curr) => curr.filter((_, i) => i !== index));
      setImagePreviews((curr) => {
        URL.revokeObjectURL(curr[index]);
        return curr.filter((_, i) => i !== index);
      });
    } else {
      setVideos((curr) => curr.filter((_, i) => i !== index));
      setVideoPreviews((curr) => {
        URL.revokeObjectURL(curr[index]);
        return curr.filter((_, i) => i !== index);
      });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const priceNum = Number(price);
    const totalNum = Number(totalQuantity);
    const remainingNum = Number(remainingQuantity);

    if (!title || !description) {
      setError("Please enter a title and description.");
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      setError("Please enter a valid price.");
      return;
    }
    if (!location || !city || !state || !country) {
      setError("Please fill in the full event location.");
      return;
    }
    if (!date) {
      setError("Please select the date of the event.");
      return;
    }
    if (Number.isNaN(new Date(`${date}T00:00:00`).getTime())) {
      setError("Please enter a valid event date.");
      return;
    }
    if (!Number.isInteger(totalNum) || totalNum <= 0) {
      setError("Please enter a valid total quantity.");
      return;
    }
    if (!Number.isInteger(remainingNum) || remainingNum < 0 || remainingNum > totalNum) {
      setError("Remaining quantity must be between 0 and total quantity.");
      return;
    }
    if (images.length === 0) {
      setError("Please add at least one image.");
      return;
    }

    const formData = new FormData();
    images.forEach((f) => formData.append("images", f));
    videos.forEach((f) => formData.append("videos", f));
    formData.append("title", title.trim());
    formData.append("description", description.trim());
    formData.append("price", String(priceNum));
    formData.append("date", date);
    formData.append("location", location.trim());
    formData.append("city", city.trim());
    formData.append("state", state.trim());
    formData.append("country", country.trim());
    formData.append("time", time.trim() || "TBA");
    formData.append("totalQuantity", String(totalNum));
    formData.append("remainingQuantity", String(remainingNum));

    setLoading(true);
    try {
      await createSellerPost(formData);
      setSuccess("Event created successfully! Redirecting...");
      setTimeout(() => navigate("/seller/my-events"), 900);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to create your event.");
      setLoading(false);
    }
  };

  return (
    <SellerShell>
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
        <button
          type="button"
          onClick={() => navigate("/seller/my-events")}
          className="flex w-fit items-center gap-2 text-sm font-medium text-gray-400 transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Events
        </button>

        <header className="flex flex-col gap-1">
          <h1 className="flex items-center gap-3 text-3xl font-semibold text-white">
            <CalendarPlus className="h-8 w-8" />
            Create Event
          </h1>
          <p className="text-base text-gray-400">
            List a new event. It will go live for users immediately.
          </p>
        </header>

        {error && (
          <div className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}
        {success && (
          <div className="rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <section className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/5 p-6">
            <h2 className="text-lg font-semibold text-white">Event details</h2>
            <LabeledInput
              id="title"
              label="Title"
              placeholder="Sunrise Rock Festival 2026"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <div className="flex w-full flex-col gap-2">
              <label htmlFor="description" className="text-xs font-medium text-gray-400">
                Description
              </label>
              <textarea
                id="description"
                rows={4}
                placeholder="Describe your event..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full resize-none rounded-xl bg-white/10 px-5 py-3.5 text-base text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-400"
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex w-full flex-col gap-2">
                <label htmlFor="date" className="text-xs font-medium text-gray-400">
                  Date
                </label>
                <input
                  id="date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl bg-white/10 px-5 py-3.5 text-base text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-400 [color-scheme:dark]"
                />
              </div>
              <LabeledInput
                id="price"
                label="Price (₹)"
                type="number"
                min={0}
                placeholder="1499"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
            <LabeledInput
              id="time"
              label="Time"
              placeholder="3:00 PM - 11:30 PM"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </section>

          <section className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/5 p-6">
            <h2 className="text-lg font-semibold text-white">Location</h2>
            <LabeledInput
              id="location"
              label="Venue"
              placeholder="Marine Drive Amphitheatre"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <LabeledInput
                id="city"
                label="City"
                placeholder="Mumbai"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
              <LabeledInput
                id="state"
                label="State"
                placeholder="Maharashtra"
                value={state}
                onChange={(e) => setState(e.target.value)}
              />
              <LabeledInput
                id="country"
                label="Country"
                placeholder="India"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              />
            </div>
          </section>

          <section className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/5 p-6">
            <h2 className="text-lg font-semibold text-white">Inventory</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <LabeledInput
                id="totalQuantity"
                label="Total Quantity"
                type="number"
                min={0}
                placeholder="300"
                value={totalQuantity}
                onChange={(e) => setTotalQuantity(e.target.value)}
              />
              <LabeledInput
                id="remainingQuantity"
                label="Remaining Quantity"
                type="number"
                min={0}
                placeholder="240"
                value={remainingQuantity}
                onChange={(e) => setRemainingQuantity(e.target.value)}
              />
            </div>
          </section>

          <section className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/5 p-6">
            <h2 className="text-lg font-semibold text-white">Media</h2>

            <div className="flex flex-col gap-3">
              <input
                ref={imageInputRef}
                id="images"
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => addFiles(e, "image")}
              />
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                disabled={images.length >= MAX_IMAGES}
                className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-white/20 bg-white/5 px-5 py-8 text-base font-medium text-gray-300 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ImagePlus className="h-6 w-6" />
                Add images ({images.length}/{MAX_IMAGES})
              </button>
              {imagePreviews.length > 0 && (
                <div className="flex flex-wrap gap-3">
                  {imagePreviews.map((url, i) => (
                    <PreviewThumb
                      key={url}
                      url={url}
                      name={`Image ${i + 1}`}
                      onRemove={() => removeFile(i, "image")}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3">
              <input
                ref={videoInputRef}
                id="videos"
                type="file"
                accept="video/*"
                multiple
                className="hidden"
                onChange={(e) => addFiles(e, "video")}
              />
              <button
                type="button"
                onClick={() => videoInputRef.current?.click()}
                disabled={videos.length >= MAX_VIDEOS}
                className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-white/20 bg-white/5 px-5 py-8 text-base font-medium text-gray-300 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Video className="h-6 w-6" />
                Add videos ({videos.length}/{MAX_VIDEOS})
              </button>
              {videoPreviews.length > 0 && (
                <div className="flex flex-wrap gap-3">
                  {videoPreviews.map((url, i) => (
                    <PreviewThumb
                      key={url}
                      url={url}
                      name={`Video ${i + 1}`}
                      video
                      onRemove={() => removeFile(i, "video")}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 px-6 py-4 text-lg font-semibold text-white shadow-lg shadow-pink-500/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <CloudUpload className="h-5 w-5" />
            )}
            {loading ? "Creating event..." : "Publish Event"}
          </button>
        </form>
      </div>
    </SellerShell>
  );
}
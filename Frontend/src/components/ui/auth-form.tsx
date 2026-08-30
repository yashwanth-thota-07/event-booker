import type { InputHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface AuthInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export function AuthInput({ label, id, className, ...props }: AuthInputProps) {
  return (
    <div className="flex w-full flex-col gap-2">
      <label
        htmlFor={id}
        className="text-xs font-medium text-gray-400"
      >
        {label}
      </label>
      <input
        id={id}
        className={cn(
          "w-full rounded-xl bg-white/10 px-6 py-4 text-base text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400",
          className
        )}
        {...props}
      />
    </div>
  );
}

interface AuthButtonProps {
  type?: "submit" | "button";
  loading?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  children: ReactNode;
  className?: string;
}

export function AuthButton({
  type = "submit",
  loading = false,
  disabled = false,
  onClick,
  children,
  className,
}: AuthButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={cn(
        "flex w-full items-center justify-center gap-2 rounded-full bg-white/10 px-6 py-4 text-base font-medium text-white shadow transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-60",
        className
      )}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

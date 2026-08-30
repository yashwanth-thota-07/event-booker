import { User, Store } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Role } from "@/lib/auth";

interface RoleToggleProps {
  role: Role;
  onChange: (role: Role) => void;
}

export function RoleToggle({ role, onChange }: RoleToggleProps) {
  const options: { value: Role; label: string; icon: typeof User }[] = [
    { value: "user", label: "User", icon: User },
    { value: "seller", label: "Seller", icon: Store },
  ];

  return (
    <div className="grid w-full grid-cols-2 gap-1 rounded-full bg-white/5 p-1">
      {options.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          onClick={() => onChange(value)}
          className={cn(
            "flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-base font-medium transition",
            role === value
              ? "bg-white/15 text-white shadow"
              : "text-gray-400 hover:text-white/80"
          )}
        >
          <Icon className="h-4 w-4" />
          {label}
        </button>
      ))}
    </div>
  );
}

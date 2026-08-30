import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthLayout } from "@/components/ui/auth-layout";
import { RoleToggle } from "@/components/ui/role-toggle";
import { AuthButton } from "@/components/ui/auth-form";
import { authApi, ApiError } from "@/lib/api";
import { isValidEmail, type Role } from "@/lib/auth";

export function Login() {
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>("user");
  const [emailID, setEmailID] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!emailID || !password) {
      setError("Please enter both email and password.");
      return;
    }
    if (!isValidEmail(emailID)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      await authApi.login(role, { emailID, password });
      navigate(role === "seller" ? "/seller/dashboard" : "/home");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to login.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="flex flex-col items-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-white/20 shadow-lg">
          <img src="/logo.png" alt="EventHub logo" className="h-full w-full object-contain" />
        </div>
        <h2 className="mb-1 text-center text-3xl font-semibold text-white">
          EventHub
        </h2>
        <p className="mb-6 text-center text-base text-gray-400">
          Login to continue
        </p>
      </div>

      <div className="mb-6 w-full">
        <RoleToggle role={role} onChange={setRole} />
      </div>

      <form onSubmit={handleSubmit} className="flex w-full flex-col gap-4">
        <div className="flex w-full flex-col gap-3">
          <input
            value={emailID}
            onChange={(e) => setEmailID(e.target.value)}
            type="email"
            autoComplete="email"
            placeholder="Email"
            className="w-full rounded-xl bg-white/10 px-6 py-4 text-base text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400"
          />
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            autoComplete="current-password"
            placeholder="Password"
            className="w-full rounded-xl bg-white/10 px-6 py-4 text-base text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400"
          />
          {error && <div className="text-left text-sm text-red-400">{error}</div>}
        </div>

        <hr className="opacity-10" />

        <div className="flex flex-col gap-2">
          <AuthButton type="submit" loading={loading}>
            Login
          </AuthButton>

          <div className="mt-1 text-center">
            <span className="text-xs text-gray-400">
              Don&apos;t have an account?{" "}
              <Link to="/signup" className="underline text-white/80 hover:text-white">
                Sign up
              </Link>
            </span>
          </div>
        </div>
      </form>
    </AuthLayout>
  );
}

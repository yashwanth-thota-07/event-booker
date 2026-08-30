import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { AuthLayout } from "@/components/ui/auth-layout";
import { RoleToggle } from "@/components/ui/role-toggle";
import { AuthButton, AuthInput } from "@/components/ui/auth-form";
import { authApi, ApiError } from "@/lib/api";
import { isValidEmail, type Role } from "@/lib/auth";

export function Signup() {
  const [role, setRole] = useState<Role>("user");
  const [companyName, setCompanyName] = useState("");
  const [name, setName] = useState("");
  const [emailID, setEmailID] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!emailID || !password) {
      setError("Please fill in all required fields.");
      return;
    }
    if (!isValidEmail(emailID)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (role === "user" && !name) {
      setError("Please enter your name.");
      return;
    }
    if (role === "seller" && (!companyName || !phoneNumber)) {
      setError("Please enter your company name and phone number.");
      return;
    }

    setLoading(true);
    try {
      const fields =
        role === "user"
          ? { userID: name, emailID, password }
          : { companyName, emailID, password, phoneNumber };
      await authApi.register(role, fields);
      setMessage("Account created successfully! You can now sign in.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to register.");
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
          Create your account to get started
        </p>
      </div>

      <div className="mb-6 w-full">
        <RoleToggle role={role} onChange={setRole} />
      </div>

      <form onSubmit={handleSubmit} className="flex w-full flex-col gap-4">
        <div className="flex w-full flex-col gap-3">
          {role === "seller" ? (
            <AuthInput
              id="companyName"
              label="Company Name"
              placeholder="Your company name"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
            />
          ) : (
            <AuthInput
              id="name"
              label="Name"
              placeholder="Your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          )}

          <AuthInput
            id="emailID"
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={emailID}
            onChange={(e) => setEmailID(e.target.value)}
          />

          {role === "seller" && (
            <AuthInput
              id="phoneNumber"
              label="Phone Number"
              type="tel"
              placeholder="+91 00000 00000"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
            />
          )}

          <AuthInput
            id="password"
            label="Password"
            type="password"
            placeholder="Create a password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <AuthInput
            id="confirmPassword"
            label="Confirm Password"
            type="password"
            placeholder="Re-enter password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          {error && <div className="text-left text-sm text-red-400">{error}</div>}
          {message && (
            <div className="text-left text-sm text-emerald-400">{message}</div>
          )}
        </div>

        <hr className="opacity-10" />

        <div className="flex flex-col gap-2">
          <AuthButton type="submit" loading={loading}>
            Sign up
          </AuthButton>

          <div className="mt-1 text-center">
            <span className="text-xs text-gray-400">
              Already have an account?{" "}
              <Link to="/login" className="underline text-white/80 hover:text-white">
                Sign in
              </Link>
            </span>
          </div>
        </div>
      </form>
    </AuthLayout>
  );
}

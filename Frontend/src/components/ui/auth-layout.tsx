import type { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#121212]">
      <div className="pointer-events-none absolute inset-0 flex items-start justify-center">
        <div className="h-96 w-96 rounded-full bg-white/5 blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md rounded-3xl bg-gradient-to-br from-[#ffffff10] to-[#121212] p-8 shadow-2xl backdrop-blur-sm">
        {children}
      </div>

      <div className="relative z-10 mt-14 flex flex-col items-center px-8 text-center">
        <p className="mb-5 max-w-md text-base text-gray-400">
          Join <span className="font-medium text-white">thousands</span> of users
          who are using <span className="font-medium text-white">EventHub</span>
        </p>
        <div className="flex items-center">
          <img
            src="https://randomuser.me/api/portraits/men/32.jpg"
            alt="user"
            className="h-10 w-10 rounded-full border-[3px] border-[#121212] object-cover"
          />
          <img
            src="https://randomuser.me/api/portraits/women/44.jpg"
            alt="user"
            className="-ml-2 h-10 w-10 rounded-full border-[3px] border-[#121212] object-cover"
          />
          <img
            src="https://randomuser.me/api/portraits/men/54.jpg"
            alt="user"
            className="-ml-2 h-10 w-10 rounded-full border-[3px] border-[#121212] object-cover"
          />
          <img
            src="https://randomuser.me/api/portraits/women/68.jpg"
            alt="user"
            className="-ml-2 h-10 w-10 rounded-full border-[3px] border-[#121212] object-cover"
          />
        </div>
      </div>
    </div>
  );
}

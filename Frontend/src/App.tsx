import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";
import { Login } from "@/pages/Login";
import { Signup } from "@/pages/Signup";
import { Home } from "@/pages/Home";
import { MyTickets } from "@/pages/MyTickets";
import { Saved } from "@/pages/Saved";
import { SellerDashboard } from "@/pages/SellerDashboard";
import { SellerCreateEvent } from "@/pages/SellerCreateEvent";
import { SellerMyEvents } from "@/pages/SellerMyEvents";
import { SellerEventDetails } from "@/pages/SellerEventDetails";
import { getRole, getToken, type Role } from "@/lib/auth";

function ProtectedRoute({
  role,
  children,
}: {
  role: Role;
  children: React.ReactNode;
}) {
  const token = getToken();
  const currentRole = getRole();

  if (!token) {
    return <Navigate to="/login" replace />;
  }
  if (currentRole !== role) {
    return <Navigate to={currentRole === "seller" ? "/seller/dashboard" : "/"} replace />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route
          path="/home"
          element={
            <ProtectedRoute role="user">
              <Home />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-tickets"
          element={
            <ProtectedRoute role="user">
              <MyTickets />
            </ProtectedRoute>
          }
        />
        <Route
          path="/saved"
          element={
            <ProtectedRoute role="user">
              <Saved />
            </ProtectedRoute>
          }
        />
        <Route
          path="/seller/dashboard"
          element={
            <ProtectedRoute role="seller">
              <SellerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/seller/create-event"
          element={
            <ProtectedRoute role="seller">
              <SellerCreateEvent />
            </ProtectedRoute>
          }
        />
        <Route
          path="/seller/my-events"
          element={
            <ProtectedRoute role="seller">
              <SellerMyEvents />
            </ProtectedRoute>
          }
        />
        <Route
          path="/seller/events/:postId"
          element={
            <ProtectedRoute role="seller">
              <SellerEventDetails />
            </ProtectedRoute>
          }
        />

        <Route
          path="/"
          element={
            getToken() ? (
              <Navigate
                to={getRole() === "seller" ? "/seller/dashboard" : "/home"}
                replace
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

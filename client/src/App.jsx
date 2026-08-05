import { Suspense, lazy } from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ReportIssue from "./pages/ReportIssue";
import MapView from "./pages/MapView";
import ComplaintDetail from "./pages/ComplaintDetail";
import SOS from "./pages/SOS";
import Traffic from "./pages/Traffic";
import AQI from "./pages/AQI";
import Rewards from "./pages/Rewards";
import Leaderboard from "./pages/Leaderboard";
import AdminRoute from "./components/AdminRoute";

// Lazy-loaded: recharts (Module 12's charts) is the single heaviest dependency in the app,
// and only admins ever load this page — no reason to ship it in everyone else's bundle.
const Admin = lazy(() => import("./pages/Admin"));

const AdminFallback = () => (
  <div className="flex min-h-[50vh] items-center justify-center">
    <span className="font-mono text-xs uppercase tracking-signage text-concrete">
      Loading admin panel…
    </span>
  </div>
);

export default function App() {
  return (
    <div className="flex min-h-screen flex-col bg-paper dark:bg-asphalt">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/map" element={<MapView />} />
          <Route path="/complaints/:id" element={<ComplaintDetail />} />
          <Route path="/sos" element={<SOS />} />
          <Route path="/traffic" element={<Traffic />} />
          <Route path="/aqi" element={<AQI />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route
            path="/rewards"
            element={
              <ProtectedRoute>
                <Rewards />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <Suspense fallback={<AdminFallback />}>
                  <Admin />
                </Suspense>
              </AdminRoute>
            }
          />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/report"
            element={
              <ProtectedRoute>
                <ReportIssue />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

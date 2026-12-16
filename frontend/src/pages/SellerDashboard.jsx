import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Palette, 
  Upload, 
  Layers, 
  LogOut, 
  User, 
  Compass, 
  Menu, 
  X,
  Sparkles,
  ShieldCheck
} from "lucide-react";
import UploadArtwork from "./UploadArtwork";
import MyArtworks from "./MyArtworks";

const SellerDashboard = () => {
  const [activePage, setActivePage] = useState("upload");
  const [sellerName, setSellerName] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSellerInfo = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/signin");
        return;
      }

      try {
        const res = await fetch("/api/auth/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await res.json();
        if (res.ok) setSellerName(data.fullName || data.username);
        else if (res.status === 401) navigate("/signin");
      } catch (err) {
        console.error("Failed to fetch seller info", err);
      }
    };

    fetchSellerInfo();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/signin";
  };

  return (
    <div className="min-h-screen bg-[#faf8f5] text-stone-900 selection:bg-amber-700/15 selection:text-amber-900">
      {/* Studio Header */}
      <header className="sticky top-0 z-40 border-b border-stone-200/90 bg-white/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-100 border border-stone-200 text-amber-800">
                <Palette className="w-5 h-5" />
              </span>
              <div className="flex flex-col">
                <span className="text-base font-bold tracking-widest text-stone-900 font-serif-title">
                  MUSEMARKET
                </span>
                <span className="text-[9px] uppercase tracking-widest text-stone-500 font-sans -mt-0.5">
                  Artist Studio Portal
                </span>
              </div>
            </Link>

            {sellerName && (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-stone-100 border border-stone-200 text-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                <span className="text-stone-500">Resident Artist:</span>
                <span className="font-semibold text-stone-900">{sellerName}</span>
              </div>
            )}
          </div>

          {/* Desktop Navigation Tabs */}
          <div className="hidden md:flex items-center gap-2 p-1 rounded-full bg-stone-100 border border-stone-200 text-xs">
            <button
              onClick={() => setActivePage("upload")}
              className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium transition-all ${
                activePage === "upload"
                  ? "bg-stone-900 text-white font-bold shadow-sm"
                  : "text-stone-600 hover:text-stone-900 hover:bg-white/80"
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Submit Artwork</span>
            </button>
            <button
              onClick={() => setActivePage("myartworks")}
              className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium transition-all ${
                activePage === "myartworks"
                  ? "bg-stone-900 text-white font-bold shadow-sm"
                  : "text-stone-600 hover:text-stone-900 hover:bg-white/80"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Catalog & Archive</span>
            </button>
          </div>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/explore"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-stone-600 hover:text-stone-900 hover:bg-stone-100 transition"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>View Gallery</span>
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700 hover:bg-rose-100 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-xl bg-stone-100 border border-stone-200 text-stone-700"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Dropdown */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-stone-200 bg-white px-6 py-4 space-y-2"
            >
              <button
                onClick={() => {
                  setActivePage("upload");
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium ${
                  activePage === "upload" ? "bg-stone-900 text-white font-bold" : "text-stone-600 hover:bg-stone-100"
                }`}
              >
                <Upload className="w-4 h-4" />
                <span>Submit Artwork</span>
              </button>
              <button
                onClick={() => {
                  setActivePage("myartworks");
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium ${
                  activePage === "myartworks" ? "bg-stone-900 text-white font-bold" : "text-stone-600 hover:bg-stone-100"
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>Catalog & Archive</span>
              </button>
              <Link
                to="/explore"
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium text-stone-600 hover:bg-stone-100"
              >
                <Compass className="w-4 h-4" />
                <span>Public Gallery</span>
              </Link>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Studio Workspace */}
      <main className="py-10 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <AnimatePresence mode="wait">
          {activePage === "upload" ? (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
            >
              <UploadArtwork />
            </motion.div>
          ) : (
            <motion.div
              key="myartworks"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
            >
              <MyArtworks />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default SellerDashboard;

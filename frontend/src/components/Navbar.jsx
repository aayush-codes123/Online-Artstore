import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Sparkles, 
  Compass, 
  Home as HomeIcon, 
  Upload, 
  ShieldCheck, 
  LogOut, 
  User, 
  Menu, 
  X,
  Palette
} from "lucide-react";

const Navbar = () => {
  const [user, setUser] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      fetch("/api/auth/profile", {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => {
          if (!res.ok) throw new Error("Unauthorized");
          return res.json();
        })
        .then((userData) => setUser(userData))
        .catch(() => {
          localStorage.removeItem("token");
          setUser(null);
        });
    } else {
      setUser(null);
    }
  }, [location]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
    setIsOpen(false);
    navigate("/signin");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="fixed left-1/2 top-4 z-50 w-[calc(100%-1.5rem)] max-w-7xl -translate-x-1/2 sm:top-5 sm:w-[94%]"
    >
      <nav className="relative overflow-hidden rounded-2xl border border-stone-200/90 bg-white/85 px-4 py-3 text-stone-900 shadow-lg shadow-stone-900/5 backdrop-blur-xl sm:px-6">
        <div className="relative flex items-center justify-between gap-4">
          
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2.5 group transition-transform duration-200"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-stone-100 border border-stone-200 text-amber-800 shadow-xs transition-all duration-300 group-hover:scale-105 group-hover:border-amber-700/30">
              <Palette className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold tracking-[0.18em] text-stone-900 font-serif-title sm:text-lg">
                MUSEMARKET
              </span>
              <span className="text-[10px] tracking-[0.24em] text-stone-500 uppercase -mt-1 font-sans">
                Fine Art & Archive
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden items-center gap-1.5 rounded-full border border-stone-200/80 bg-stone-100/80 p-1.5 backdrop-blur-lg md:flex">
            <Link
              to="/"
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 ${
                isActive("/")
                  ? "bg-stone-900 text-white shadow-sm font-semibold"
                  : "text-stone-600 hover:text-stone-900 hover:bg-white/80"
              }`}
            >
              <HomeIcon className="w-4 h-4 opacity-80" />
              <span>Gallery</span>
            </Link>
            
            <Link
              to="/explore"
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 ${
                isActive("/explore")
                  ? "bg-stone-900 text-white shadow-sm font-semibold"
                  : "text-stone-600 hover:text-stone-900 hover:bg-white/80"
              }`}
            >
              <Compass className="w-4 h-4 opacity-80" />
              <span>Explore Works</span>
            </Link>

            {user && (
              <Link
                to={
                  user.role === "seller"
                    ? "/sellerdashboard"
                    : user.role === "admin"
                    ? "/admindashboard"
                    : "/explore"
                }
                className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 ${
                  isActive("/sellerdashboard") || isActive("/admindashboard")
                    ? "bg-stone-900 text-white shadow-sm font-semibold"
                    : "text-stone-600 hover:text-stone-900 hover:bg-white/80"
                }`}
              >
                {user.role === "seller" ? (
                  <>
                    <Upload className="w-4 h-4 opacity-80" />
                    <span>Artist Studio</span>
                  </>
                ) : user.role === "admin" ? (
                  <>
                    <ShieldCheck className="w-4 h-4 opacity-80" />
                    <span>Admin Panel</span>
                  </>
                ) : null}
              </Link>
            )}
          </div>

          {/* Desktop Right Actions */}
          <div className="hidden items-center gap-3 md:flex">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-stone-100 border border-stone-200">
                  <div className="w-6 h-6 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center text-xs font-semibold">
                    {user.fullName ? user.fullName[0].toUpperCase() : "U"}
                  </div>
                  <span className="text-sm font-medium text-stone-800">
                    {user.fullName || user.username}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-white border border-stone-200 text-stone-600 font-semibold">
                    {user.role}
                  </span>
                </div>

                <button
                  onClick={handleLogout}
                  title="Logout"
                  className="flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700 transition-all hover:bg-rose-100 hover:border-rose-300"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link
                  to="/signin"
                  className="rounded-full px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:text-stone-900 hover:bg-stone-100"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="group relative inline-flex items-center justify-center rounded-full bg-stone-900 px-5 py-2 text-sm font-semibold text-white transition-all duration-200 hover:bg-stone-800 hover:shadow-md active:scale-95"
                >
                  <span>Join MuseMarket</span>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="inline-flex items-center justify-center rounded-xl border border-stone-200 bg-stone-100 p-2.5 text-stone-700 transition-colors hover:bg-stone-200 md:hidden"
            aria-label="Toggle navigation"
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute left-0 top-full mt-2 w-full overflow-hidden rounded-2xl border border-stone-200 bg-white/95 p-4 shadow-xl backdrop-blur-2xl md:hidden"
          >
            <div className="space-y-1.5">
              <Link
                to="/"
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                  isActive("/")
                    ? "bg-stone-900 text-white font-semibold"
                    : "text-stone-700 hover:bg-stone-100 hover:text-stone-900"
                }`}
              >
                <HomeIcon className="w-4 h-4" />
                <span>Gallery Home</span>
              </Link>
              <Link
                to="/explore"
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                  isActive("/explore")
                    ? "bg-stone-900 text-white font-semibold"
                    : "text-stone-700 hover:bg-stone-100 hover:text-stone-900"
                }`}
              >
                <Compass className="w-4 h-4" />
                <span>Explore Artworks</span>
              </Link>

              {user && (
                <Link
                  to={
                    user.role === "seller"
                      ? "/sellerdashboard"
                      : user.role === "admin"
                      ? "/admindashboard"
                      : "/explore"
                  }
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                    isActive("/sellerdashboard") || isActive("/admindashboard")
                      ? "bg-stone-900 text-white font-semibold"
                      : "text-stone-700 hover:bg-stone-100 hover:text-stone-900"
                  }`}
                >
                  {user.role === "seller" ? (
                    <>
                      <Upload className="w-4 h-4" />
                      <span>Artist Studio</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>Admin Panel</span>
                    </>
                  )}
                </Link>
              )}

              {user ? (
                <div className="mt-3 border-t border-stone-200 pt-3">
                  <div className="flex items-center justify-between px-2 mb-3">
                    <span className="text-xs text-stone-500">Signed in as</span>
                    <span className="text-xs font-semibold text-stone-900">
                      {user.fullName} ({user.role})
                    </span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-50 border border-rose-200 py-2.5 text-sm font-medium text-rose-700 transition hover:bg-rose-100"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </div>
              ) : (
                <div className="mt-3 flex flex-col gap-2 border-t border-stone-200 pt-3">
                  <Link
                    to="/signin"
                    onClick={() => setIsOpen(false)}
                    className="w-full rounded-xl border border-stone-300 py-2.5 text-center text-sm font-medium text-stone-800 transition hover:bg-stone-100"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setIsOpen(false)}
                    className="w-full rounded-xl bg-stone-900 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-stone-800"
                  >
                    Join MuseMarket
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

export default Navbar;

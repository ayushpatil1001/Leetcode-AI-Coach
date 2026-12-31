import { motion, AnimatePresence } from "framer-motion";
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { useEffect, useState } from "react";
import { HiMenu, HiX } from "react-icons/hi";
import { Code2 } from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const { user, logout } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const navItems = [
    {
      name: "Home",
      path: "/",
    },

    ...(user
      ? [
          {
            name: "Dashboard",
            path: "/dashboard",
          },
        ]
      : []),

    {
      name: "AI Coach",
      path: "/coach",
    },

    {
      name: "Features",
      path: "/features",
    },

    {
      name: "Roadmap",
      path: "/roadmap",
    },
  ];

  const handleLogout = () => {
    navigate("/", { replace: true });
    setTimeout(() => logout(), 0);
  };

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-slate-900/20 backdrop-blur-[2px] z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="
          fixed
          top-3
          sm:top-5
          left-1/2
          -translate-x-1/2
          w-[94%]
          sm:w-[95%]
          lg:w-[88%]
          max-w-7xl
          z-50
        "
      >
        <div
          className="
            bg-white/80
            backdrop-blur-2xl
            border
            border-white/60
            rounded-2xl
            sm:rounded-3xl
            shadow-[0_8px_30px_rgb(0,0,0,0.08)]
            px-4
            sm:px-6
            lg:px-8
            py-3
            sm:py-4
          "
        >
          <div className="flex items-center justify-between gap-3">

            {/* Logo */}

            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2.5 sm:gap-3 min-w-0"
            >
              <div
                className="
                  w-9
                  h-9
                  sm:w-11
                  sm:h-11
                  rounded-xl
                  sm:rounded-2xl
                  bg-gradient-to-br
                  from-sky-500
                  to-blue-600
                  flex
                  items-center
                  justify-center
                  text-white
                  font-bold
                  shadow-lg
                  shrink-0
                "
              >
                <Code2 className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>

              <div className="min-w-0">
                <h1 className="font-bold text-base sm:text-lg text-slate-800 truncate leading-tight">
                  LeetCode AI Coach
                </h1>

                <p className="hidden sm:block text-xs text-slate-500 truncate">
                  Learn • Practice • Improve
                </p>
              </div>
            </Link>

            {/* Desktop Navigation */}

            <div className="hidden lg:flex items-center gap-10">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`
                    relative
                    font-medium
                    transition-all
                    duration-300
                    group
                    ${
                      location.pathname === item.path
                        ? "text-sky-600"
                        : "text-slate-600 hover:text-sky-600"
                    }
                  `}
                >
                  {item.name}

                  <span
                    className={`
                      absolute
                      left-0
                      -bottom-1
                      h-[2px]
                      bg-sky-500
                      transition-all
                      duration-300
                      ${
                        location.pathname === item.path
                          ? "w-full"
                          : "w-0 group-hover:w-full"
                      }
                    `}
                  />
                </Link>
              ))}
            </div>

            {/* Right Side (Desktop) */}

            <div className="hidden lg:flex items-center gap-3">

              {!user ? (
                <>

                  <Link
                    to="/login"
                    className="
                      px-5
                      py-2.5
                      rounded-xl
                      border
                      border-sky-200
                      text-sky-600
                      hover:bg-sky-50
                      transition-all
                    "
                  >
                    Login
                  </Link>

                  <Link
                    to="/register"
                    className="
                      px-5
                      py-2.5
                      rounded-xl
                      text-white
                      font-medium
                      bg-gradient-to-r
                      from-sky-500
                      to-blue-600
                      hover:scale-105
                      transition-all
                      shadow-lg
                    "
                  >
                    Register
                  </Link>

                </>
              ) : (
                <Link to="/profile" title="Profile">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-r from-sky-500 to-blue-600 flex items-center justify-center text-white font-bold shadow-lg hover:scale-105 transition">
                    {user?.name?.charAt(0) || "U"}
                  </div>
                </Link>
              )}

            </div>

            {/* Mobile Right Actions */}
            <div className="flex lg:hidden items-center gap-2 shrink-0">
              {user && (
                <Link
                  to="/profile"
                  title="Profile"
                  aria-label="Profile"
                  className="w-9 h-9 rounded-full bg-gradient-to-r from-sky-500 to-blue-600 flex items-center justify-center text-white text-sm font-bold shadow-md"
                >
                  {user?.name?.charAt(0) || "U"}
                </Link>
              )}

              <button
                type="button"
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileMenuOpen}
                className="p-2 rounded-xl text-sky-600 hover:bg-sky-50 active:bg-sky-100 transition cursor-pointer"
                onClick={() =>
                  setMobileMenuOpen((prev) => !prev)
                }
              >
                {mobileMenuOpen ? (
                  <HiX size={26} />
                ) : (
                  <HiMenu size={26} />
                )}
              </button>
            </div>

          </div>

          {/* Mobile Menu */}

          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="lg:hidden overflow-hidden"
              >
                <div className="flex flex-col gap-2 pt-4 mt-3 border-t border-slate-100">

                  {navItems.map((item) => (
                    <Link
                      key={item.name}
                      to={item.path}
                      onClick={() =>
                        setMobileMenuOpen(false)
                      }
                      className={`
                        px-4
                        py-3
                        rounded-xl
                        font-medium
                        transition
                        ${
                          location.pathname === item.path
                            ? "bg-sky-100 text-sky-700"
                            : "hover:bg-sky-50 active:bg-sky-100 text-slate-700"
                        }
                      `}
                    >
                      {item.name}
                    </Link>
                  ))}

                  <div className="pt-2 mt-1 border-t border-slate-100 grid grid-cols-1 gap-2.5">
                    {!user ? (
                      <div className="grid grid-cols-2 gap-2.5">
                        <Link
                          to="/login"
                          onClick={() =>
                            setMobileMenuOpen(false)
                          }
                          className="
                            text-center
                            px-4
                            py-3
                            rounded-xl
                            border
                            border-sky-200
                            text-sky-600
                            font-semibold
                            hover:bg-sky-50
                            transition
                          "
                        >
                          Login
                        </Link>

                        <Link
                          to="/register"
                          onClick={() =>
                            setMobileMenuOpen(false)
                          }
                          className="
                            text-center
                            px-4
                            py-3
                            rounded-xl
                            text-white
                            font-semibold
                            bg-gradient-to-r
                            from-sky-500
                            to-blue-600
                            shadow-md
                            transition
                          "
                        >
                          Register
                        </Link>
                      </div>
                    ) : (
                      <Link
                        to="/profile"
                        onClick={() =>
                          setMobileMenuOpen(false)
                        }
                        className="
                          text-center
                          px-5
                          py-3
                          rounded-xl
                          bg-sky-50
                          hover:bg-sky-100
                          text-sky-700
                          font-semibold
                          transition
                        "
                      >
                        Profile
                      </Link>
                    )}
                  </div>

                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </motion.nav>
    </>
  );
} 
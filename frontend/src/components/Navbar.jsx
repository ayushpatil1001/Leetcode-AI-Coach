import { motion } from "framer-motion";
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { useState } from "react";
import { HiMenu, HiX } from "react-icons/hi";
import { Code2 } from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const { user, logout } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false);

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
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="
        fixed
        top-5
        left-1/2
        -translate-x-1/2
        w-[95%]
        lg:w-[88%]
        max-w-7xl
        z-50
      "
    >
      <div
        className="
          bg-white/70
          backdrop-blur-2xl
          border
          border-white/50
          rounded-3xl
          shadow-[0_8px_30px_rgb(0,0,0,0.08)]
          px-6
          lg:px-8
          py-4
        "
      >
        <div className="flex items-center justify-between">

          {/* Logo */}

          <Link
            to="/"
            className="flex items-center gap-3"
          >
            <div
              className="
                w-11
                h-11
                rounded-2xl
                bg-gradient-to-br
                from-sky-500
                to-blue-600
                flex
                items-center
                justify-center
                text-white
                font-bold
                shadow-lg
              "
            >
              <Code2 className="w-6 h-6" />
            </div>

            <div>
              <h1 className="font-bold text-lg text-slate-800">
                LeetCode AI Coach
              </h1>

              <p className="text-xs text-slate-500">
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

          {/* Right Side */}

          <div className="hidden md:flex items-center gap-3">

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
              <>

                <Link to="/profile" title="Profile" > <div className=" w-11 h-11 rounded-full bg-gradient-to-r from-sky-500 to-blue-600 flex items-center justify-center text-white font-bold shadow-lg hover:scale-105 transition " > {user?.name?.charAt(0) || "U"} </div> </Link>

              </>
            )}

          </div>

          {/* Mobile Menu Button */}

          <button
            className="lg:hidden text-sky-600"
            onClick={() =>
              setMobileMenuOpen(!mobileMenuOpen)
            }
          >
            {mobileMenuOpen ? (
              <HiX size={28} />
            ) : (
              <HiMenu size={28} />
            )}
          </button>

        </div>

        {/* Mobile Menu */}

        {mobileMenuOpen && (

          <div className="lg:hidden mt-6">

            <div className="flex flex-col gap-4">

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
                    transition
                    ${
                      location.pathname === item.path
                        ? "bg-sky-100 text-sky-600"
                        : "hover:bg-sky-50 text-slate-700"
                    }
                  `}
                >
                  {item.name}
                </Link>
              ))}

              {!user ? (
                <>

                  <Link
                    to="/login"
                    onClick={() =>
                      setMobileMenuOpen(false)
                    }
                    className="
                      text-center
                      px-5
                      py-3
                      rounded-xl
                      border
                      border-sky-200
                      text-sky-600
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
                      px-5
                      py-3
                      rounded-xl
                      border
                      border-sky-200
                      text-sky-600
                    "
                  >
                    Register
                  </Link>

                </>
              ) : (
                <>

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
                      text-sky-600
                    "
                  >
                    Profile
                  </Link>

                </>
              )}

            </div>

          </div>

        )}

      </div>
    </motion.nav>
  );
} 
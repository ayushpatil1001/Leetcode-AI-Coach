import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const response =
        await api.post(
          "/api/auth/login",
          {
            email,
            password,
          }
        );

      login(
        response.data.user,
        response.data.token
      );

      navigate("/profile");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Login failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">

      <Navbar />

      <div
        className="
          min-h-screen
          grid
          lg:grid-cols-2
        "
      >

        {/* Left Side */}

        <div
          className="
            hidden
            lg:flex
            flex-col
            justify-center
            px-20
          "
        >
          <div>

            <h1
              className="
                text-6xl
                font-extrabold
                leading-tight
              "
            >
              Continue Your

              <span className="text-sky-500">
                {" "}
                Coding Journey
              </span>
            </h1>

            <p
              className="
                mt-8
                text-xl
                text-gray-600
                max-w-lg
              "
            >
              Solve LeetCode smarter
              with AI hints, guided
              explanations, learning
              roadmaps and progress
              tracking.
            </p>

            <div className="mt-10 space-y-4">

              <div>
                ✓ AI Coding Coach
              </div>

              <div>
                ✓ Learning Roadmaps
              </div>

              <div>
                ✓ Progress Tracking
              </div>

              <div>
                ✓ Interview Prep
              </div>

            </div>

          </div>
        </div>

        {/* Right Side */}

        <div
          className="
            flex
            items-center
            justify-center
            px-4
            sm:px-6
            pt-28
            pb-12
            lg:py-12
          "
        >

          <div
            className="
              w-full
              max-w-md
              bg-white/80
              backdrop-blur-xl
              border
              border-white/50
              rounded-3xl
              shadow-2xl
              p-6
              sm:p-8
            "
          >

            <h2
              className="
                text-3xl
                sm:text-4xl
                font-bold
                text-center
              "
            >
              Welcome Back
            </h2>

            <p
              className="
                text-center
                text-gray-500
                mt-3
              "
            >
              Login to continue
            </p>

            {error && (
              <div
                className="
                  mt-5
                  bg-red-100
                  text-red-600
                  p-3
                  rounded-xl
                "
              >
                {error}
              </div>
            )}

            <form
              onSubmit={handleLogin}
              className="
                mt-8
                space-y-4
              "
            >

              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) =>
                  setEmail(
                    e.target.value
                  )
                }
                required
                className="
                  w-full
                  p-4
                  rounded-xl
                  border
                  border-slate-200
                  focus:outline-none
                  focus:ring-2
                  focus:ring-sky-400
                "
              />

              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) =>
                  setPassword(
                    e.target.value
                  )
                }
                required
                className="
                  w-full
                  p-4
                  rounded-xl
                  border
                  border-slate-200
                  focus:outline-none
                  focus:ring-2
                  focus:ring-sky-400
                "
              />

              <button
                type="submit"
                disabled={loading}
                className="
                  w-full
                  py-4
                  rounded-xl
                  text-white
                  font-semibold
                  bg-gradient-to-r
                  from-sky-500
                  to-blue-600
                  hover:scale-[1.02]
                  transition
                  shadow-lg
                "
              >
                {loading
                  ? "Logging In..."
                  : "Login"}
              </button>

            </form>

            <p
              className="
                mt-6
                text-center
                text-gray-600
              "
            >
              New User?

              <Link
                to="/register"
                className="
                  text-sky-600
                  ml-2
                  font-semibold
                "
              >
                Create Account
              </Link>
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}
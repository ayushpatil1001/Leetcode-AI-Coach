import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [fullName, setFullName] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      // Register User
      const regResponse = await api.post(
        "/api/auth/register",
        {
          full_name: fullName,
          email,
          password,
        }
      );

      if (regResponse.data?.token && regResponse.data?.user) {
        login(regResponse.data.user, regResponse.data.token);
      } else {
        // Fallback Auto Login
        const loginResponse = await api.post(
          "/api/auth/login",
          {
            email,
            password,
          }
        );
        login(loginResponse.data.user, loginResponse.data.token);
      }

      navigate("/profile");

    } catch (err) {
      const detail = err.response?.data?.detail;
      const message = Array.isArray(detail)
        ? detail[0]?.msg || "Please check your registration details."
        : typeof detail === "string"
        ? detail
        : !err.response
        ? "Cannot reach server. Please try again in a moment."
        : "Registration failed";
      setError(message);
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

          <h1
            className="
              text-6xl
              font-extrabold
              leading-tight
            "
          >
            Start Your

            <span className="text-sky-500">
              {" "}Coding Journey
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
            Build problem-solving
            skills with AI-powered
            coaching, roadmaps,
            explanations and
            progress tracking.
          </p>

          <div className="mt-10 space-y-4">

            <div>
              ✓ Personalized Roadmaps
            </div>

            <div>
              ✓ AI Coding Coach
            </div>

            <div>
              ✓ Progress Tracking
            </div>

            <div>
              ✓ Interview Preparation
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
              Create Account
            </h2>

            <p
              className="
                text-center
                text-gray-500
                mt-3
              "
            >
              Join LeetCode AI Coach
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
              onSubmit={handleRegister}
              className="
                mt-8
                space-y-4
              "
            >

              <input
                type="text"
                placeholder="Full Name"
                value={fullName}
                onChange={(e) =>
                  setFullName(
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
                  ? "Creating Account..."
                  : "Create Account"}
              </button>

            </form>

            <p
              className="
                mt-6
                text-center
                text-gray-600
              "
            >
              Already have an account?

              <Link
                to="/login"
                className="
                  text-sky-600
                  ml-2
                  font-semibold
                "
              >
                Login
              </Link>

            </p>

          </div>

        </div>

      </div>

    </div>
  );
}
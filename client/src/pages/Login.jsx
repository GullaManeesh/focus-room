import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import Oauth from "../components/Oauth";
import toast, { Toaster } from "react-hot-toast";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useContext } from "react";
import { AppContext } from "../context/AppContext";

function Login() {
  const [state, setState] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const navigate = useNavigate();
  const { isLoggedin } = useContext(AppContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (state === "signup") {
        const userData = {
          name: name,
          email: email,
          password: password,
        };
        const res = await axios.post(
          import.meta.env.VITE_BACKEND_URL + "/api/auth/register",
          userData,
          {
            withCredentials: true,
          }
        );
        if (res.data.success) {
          toast.success("user created successfully");
          setEmail("");
          setName("");
          setPassword("");
          navigate("/focus-room");
        } else {
          setError(res.data.message);
        }
      } else {
        try {
          const userData = {
            password: password,
            email: email,
          };
          const res = await axios.post(
            import.meta.env.VITE_BACKEND_URL + "/api/auth/login",
            userData,
            {
              withCredentials: true,
            }
          );
          console.log(res);
          if (res.data.success) {
            toast.success("you have successfully logged in");
            setEmail("");
            setName("");
            setPassword("");
            navigate("/focus-room");
          } else {
            setError(res.data.message);
          }
        } catch (error) {
          setError(error.message);
        }
      }
    } catch (error) {
      setError(error.message);
    }
  };

  const letterVariants = {
    hidden: { opacity: 0, y: 50, rotateX: -90 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      rotateX: 0,
      transition: {
        delay: i * 0.05,
        duration: 0.6,
        type: "spring",
        stiffness: 100,
      },
    }),
  };

  const title = state === "signup" ? "JOIN US" : "WELCOME";

  return (
    <div className="h-screen bg-black text-white overflow-hidden relative">
      {/* Animated background grid */}
      <nav className="fixed top-0 right-0 p-7 text-white flex items-center justify-between z-50 w-full">
        {/* Back Button */}
        <motion.button
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          onClick={() => navigate("/")} // Go back one page in history
          className="flex items-center space-x-2 opacity-70 hover:opacity-100 transition-opacity duration-200"
          whileHover={{ scale: 1.05, x: -5 }}
          whileTap={{ scale: 0.95 }}>
          <ArrowLeft className="h-5 w-5 cursor-pointer" />
          <span className="cursor-pointer text-sm tracking-wide">BACK</span>
        </motion.button>

        {/* Go to Dashboard */}
        <motion.button
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          onClick={() => {
            isLoggedin
              ? navigate("/focus-room")
              : toast.error("Please log in first");
          }}
          className="flex items-center space-x-2 opacity-70 hover:opacity-100 transition-opacity duration-200"
          whileHover={{ scale: 1.05, x: 5 }}
          whileTap={{ scale: 0.95 }}>
          <span className="cursor-pointer text-sm tracking-wide">
            FOCUS ROOM
          </span>
          <ArrowRight className="h-5 w-5 cursor-pointer" />
        </motion.button>
      </nav>

      <div className="absolute inset-0 opacity-5">
        <div
          className="absolute inset-0 bg-white"
          style={{
            backgroundImage: `
              linear-gradient(white 1px, transparent 1px),
              linear-gradient(90deg, white 1px, transparent 1px)
            `,
            backgroundSize: "40px 40px",
            transform: `translate(${mousePosition.x * 0.01}px, ${
              mousePosition.y * 0.01
            }px)`,
          }}
        />
      </div>

      {/* Floating particles */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full opacity-20"
            initial={{
              x:
                Math.random() *
                (typeof window !== "undefined" ? window.innerWidth : 1000),
              y:
                Math.random() *
                (typeof window !== "undefined" ? window.innerHeight : 1000),
            }}
            animate={{
              y: [
                null,
                -100,
                (typeof window !== "undefined" ? window.innerHeight : 1000) +
                  100,
              ],
              opacity: [0.2, 0.5, 0],
            }}
            transition={{
              duration: Math.random() * 8 + 8,
              repeat: Infinity,
              delay: Math.random() * 5,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 flex items-center justify-center min-h-screen px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="max-w-md w-full space-y-8">
          {/* Header with animated title */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-center">
            {/* Animated icon */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{
                duration: 0.8,
                delay: 0.6,
                type: "spring",
                stiffness: 100,
              }}
              whileHover={{
                scale: 1.1,
                rotate: 5,
                borderColor: "#ffffff",
              }}
              className="mx-auto h-16 w-16 bg-black border-2 border-white rounded-full flex items-center justify-center mb-6 transition-all duration-300 relative overflow-hidden group">
              {/* Animated background fill */}
              <motion.div className="absolute inset-0 bg-white transform scale-0 group-hover:scale-100 transition-transform duration-300 origin-center rounded-full" />
              <User className="h-8 w-8 text-white group-hover:text-black transition-colors duration-300 relative z-10" />
            </motion.div>

            {/* Animated title */}
            <motion.h1
              className="text-4xl sm:text-5xl md:text-6xl font-extrabold mb-2 select-none"
              style={{
                WebkitTextStroke: "1px white",
                WebkitTextFillColor: "transparent",
                fontFamily: "monospace",
              }}>
              {title.split("").map((letter, i) => (
                <motion.span
                  key={i}
                  variants={letterVariants}
                  initial="hidden"
                  animate="visible"
                  custom={i}
                  className="inline-block">
                  {letter === " " ? "\u00A0" : letter}
                </motion.span>
              ))}
            </motion.h1>

            <motion.p
              className="text-white opacity-70 text-sm tracking-widest"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.7 }}
              transition={{ delay: 1, duration: 1 }}>
              {state === "signup"
                ? "CREATE YOUR FOCUS ACCOUNT"
                : "ENTER YOUR FOCUS ZONE"}
            </motion.p>
          </motion.div>

          {/* Form */}
          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="mt-8 space-y-6">
            <div className="space-y-4">
              {/* Name input */}
              {state === "signup" && (
                <motion.div
                  initial={{ opacity: 0, x: -50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0 }}
                  className="relative group">
                  <label htmlFor="name" className="sr-only">
                    Name
                  </label>

                  {/* Input container with animated border */}
                  <motion.div
                    className="relative border-2 border-white border-opacity-30 rounded-lg group-hover:border-opacity-100 transition-all duration-300"
                    whileHover={{
                      scale: 1.02,
                      boxShadow: "0 0 20px rgba(255,255,255,0.1)",
                    }}
                    whileFocus={{
                      borderColor: "#ffffff",
                      boxShadow: "0 0 0 4px rgba(255, 255, 255, 0.1)",
                    }}>
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <motion.div
                        whileHover={{ scale: 1.2, rotate: 10 }}
                        transition={{ duration: 0.2 }}>
                        <User className="h-5 w-5 text-white opacity-50 group-hover:opacity-100 transition-opacity duration-300" />
                      </motion.div>
                    </div>
                    <input
                      id="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      name="name"
                      type="text"
                      className="block w-full pl-12 pr-4 py-4 rounded-lg bg-transparent text-white placeholder-white placeholder-opacity-40 focus:outline-none focus:placeholder-opacity-60 transition-all duration-300"
                      placeholder="FULL NAME"
                    />
                  </motion.div>
                </motion.div>
              )}

              {/* Email Input */}
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  duration: 0.5,
                  delay: state === "signup" ? 1.1 : 1,
                }}
                className="relative group">
                <label htmlFor="email" className="sr-only">
                  Email address
                </label>

                <motion.div
                  className="relative border-2 border-white border-opacity-30 rounded-lg group-hover:border-opacity-100 transition-all duration-300"
                  whileHover={{
                    scale: 1.02,
                    boxShadow: "0 0 20px rgba(255,255,255,0.1)",
                  }}
                  whileFocus={{
                    borderColor: "#ffffff",
                    boxShadow: "0 0 0 4px rgba(255, 255, 255, 0.1)",
                  }}>
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <motion.div
                      whileHover={{ scale: 1.2, rotate: 10 }}
                      transition={{ duration: 0.2 }}>
                      <Mail className="h-5 w-5 text-white opacity-50 group-hover:opacity-100 transition-opacity duration-300" />
                    </motion.div>
                  </div>
                  <input
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    name="email"
                    type="email"
                    className="block w-full pl-12 pr-4 py-4 rounded-lg bg-transparent text-white placeholder-white placeholder-opacity-40 focus:outline-none focus:placeholder-opacity-60 transition-all duration-300"
                    placeholder="EMAIL ADDRESS"
                  />
                </motion.div>
              </motion.div>

              {/* Password Input */}
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  duration: 0.5,
                  delay: state === "signup" ? 1.2 : 1.1,
                }}
                className="relative group">
                <label htmlFor="password" className="sr-only">
                  Password
                </label>

                <motion.div
                  className="relative border-2 border-white border-opacity-30 rounded-lg group-hover:border-opacity-100 transition-all duration-300"
                  whileHover={{
                    scale: 1.02,
                    boxShadow: "0 0 20px rgba(255,255,255,0.1)",
                  }}
                  whileFocus={{
                    borderColor: "#ffffff",
                    boxShadow: "0 0 0 4px rgba(255, 255, 255, 0.1)",
                  }}>
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <motion.div
                      whileHover={{ scale: 1.2, rotate: 10 }}
                      transition={{ duration: 0.2 }}>
                      <Lock className="h-5 w-5 text-white opacity-50 group-hover:opacity-100 transition-opacity duration-300" />
                    </motion.div>
                  </div>
                  <input
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    className="block w-full pl-12 pr-12 py-4 rounded-lg bg-transparent text-white placeholder-white placeholder-opacity-40 focus:outline-none focus:placeholder-opacity-60 transition-all duration-300"
                    placeholder="PASSWORD"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-4 flex items-center"
                    onClick={() => setShowPassword(!showPassword)}>
                    <motion.div
                      whileHover={{ scale: 1.2, rotate: 5 }}
                      whileTap={{ scale: 0.9 }}
                      className="p-1">
                      {showPassword ? (
                        <EyeOff className="h-5 w-5 text-white opacity-50 hover:opacity-100 transition-opacity duration-200 cursor-pointer" />
                      ) : (
                        <Eye className="h-5 w-5 text-white opacity-50 hover:opacity-100 transition-opacity duration-200 cursor-pointer" />
                      )}
                    </motion.div>
                  </button>
                </motion.div>
              </motion.div>
            </div>

            {/* Error and Forgot Password */}
            <motion.div
              className="flex items-center justify-between"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.4, duration: 0.5 }}>
              <div>
                {error && (
                  <motion.p
                    className="text-red-500 font-medium text-md opacity-80"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 0.8, x: 0 }}
                    transition={{ duration: 0.3 }}>
                    {error}
                  </motion.p>
                )}
              </div>
              {state === "login" && (
                <motion.a
                  onClick={() => navigate("/password-reset")}
                  whileHover={{ scale: 1.05, opacity: 1 }}
                  whileTap={{ scale: 0.95 }}
                  className="cursor-pointer text-sm text-white opacity-60 hover:opacity-100 transition-all duration-200 underline tracking-wide">
                  FORGOT PASSWORD?
                </motion.a>
              )}
            </motion.div>

            {/* Submit Button */}
            <motion.button
              type="submit"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.5, duration: 0.5 }}
              whileHover={{
                scale: 1.02,
                boxShadow: "0 10px 40px rgba(255,255,255,0.2)",
              }}
              whileTap={{ scale: 0.98 }}
              className=" cursor-pointer group relative w-full py-4 px-6 border-2 border-white text-sm font-bold tracking-widest rounded-lg text-white bg-transparent hover:bg-white hover:text-black focus:outline-none transition-all duration-300 overflow-hidden">
              {/* Animated background fill */}
              <motion.div className="absolute inset-0 bg-white transform -translate-y-full group-hover:translate-y-0 transition-transform duration-300" />

              <span className="relative z-10 flex items-center justify-center">
                {state === "signup" ? "CREATE ACCOUNT" : "LOGIN"}
              </span>
            </motion.button>

            {/* OAuth Component */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.7, duration: 0.5 }}>
              <Oauth />
            </motion.div>

            {/* Toggle State Link */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.8, duration: 0.5 }}
              className="text-center pt-4">
              {state === "signup" ? (
                <p className="text-sm text-white opacity-60">
                  ALREADY HAVE AN ACCOUNT?{" "}
                  <motion.a
                    href="#"
                    whileHover={{ scale: 1.05, opacity: 1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setState("login")}
                    className="text-white opacity-100 hover:opacity-100 transition-all duration-200 font-bold underline cursor-pointer tracking-wide">
                    SIGN IN
                  </motion.a>
                </p>
              ) : (
                <p className="text-sm text-white opacity-60">
                  NEW TO FOCUS ROOM?{" "}
                  <motion.a
                    whileHover={{ scale: 1.05, opacity: 1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setState("signup")}
                    className="text-white opacity-100 cursor-pointer hover:opacity-100 transition-all duration-200 font-bold underline tracking-wide">
                    SIGN UP
                  </motion.a>
                </p>
              )}
            </motion.div>
          </motion.form>
        </motion.div>
      </div>

      <Toaster />
    </div>
  );
}

export default Login;

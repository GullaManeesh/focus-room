import React, { useContext, useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, Lock, Shield, ArrowLeft } from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast";

function ResetPassword() {
  const inputRefs = useRef([]);
  axios.defaults.withCredentials = true;
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const [otp, setOtp] = useState(0);
  const [isOtpSubmitted, setIsOtpSubmitted] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const handleEmailSent = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post(
        import.meta.env.VITE_BACKEND_URL + "/api/auth/send-reset-otp",
        {
          email,
        }
      );

      data.success
        ? toast.success("OTP sent to your email")
        : console.log(data);

      data.success && setEmailSent(true);
    } catch (error) {
      toast(error.message);
    }
  };

  const handleInput = (e, index) => {
    if (e.target.value.length > 0 && index < inputRefs.current.length - 1) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && e.target.value === "" && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    const paste = e.clipboardData.getData("text");
    const pasteArray = paste.split("");

    pasteArray.forEach((char, index) => {
      if (inputRefs.current[index]) {
        inputRefs.current[index].value = char;
      }
    });
  };

  const handleResetPassOtp = async (e) => {
    e.preventDefault();
    try {
      const otpArray = inputRefs.current.map((e) => e.value);
      const otp = otpArray.join("");
      const { data } = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/auth/verify-reset-pass-otp`,
        {
          otp,
          email,
        }
      );
      if (data.success) {
        toast.success(data.message);
        setIsOtpSubmitted(true);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const setPassword = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post(
        import.meta.env.VITE_BACKEND_URL + "/api/auth/reset-password",
        { newPassword, email }
      );

      if (data.success) {
        toast.success(data.message);
        navigate("/login");
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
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

  const getTitle = () => {
    if (!emailSent) return "RESET PASSWORD";
    if (!isOtpSubmitted) return "VERIFY CODE";
    return "NEW PASSWORD";
  };

  const getSubtitle = () => {
    if (!emailSent) return "ENTER YOUR REGISTERED EMAIL ADDRESS";
    if (!isOtpSubmitted) return "CHECK YOUR EMAIL FOR THE 6-DIGIT CODE";
    return "CREATE A STRONG NEW PASSWORD";
  };

  const getIcon = () => {
    if (!emailSent) return Mail;
    if (!isOtpSubmitted) return Shield;
    return Lock;
  };

  const title = getTitle();
  const subtitle = getSubtitle();
  const IconComponent = getIcon();

  return (
    <div className="min-h-screen bg-black text-white overflow-hidden relative">
      {/* Animated background grid */}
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
        {[...Array(12)].map((_, i) => (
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

      {/* Back button */}
      <motion.button
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        onClick={() => navigate("/login")}
        className="absolute top-8 left-8 z-20 flex items-center space-x-2 text-white opacity-70 hover:opacity-100 transition-opacity duration-200"
        whileHover={{ scale: 1.05, x: -5 }}
        whileTap={{ scale: 0.95 }}>
        <ArrowLeft className="h-5 w-5 cursor-pointer" />
        <span className="cursor-pointer text-sm tracking-wide">
          BACK TO LOGIN
        </span>
      </motion.button>

      <div className="relative z-10 flex items-center justify-center min-h-screen px-4 sm:px-6 lg:px-8">
        <motion.div
          key={`${emailSent}-${isOtpSubmitted}`}
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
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
              key={IconComponent.name}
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
              <IconComponent className="h-8 w-8 text-white group-hover:text-black transition-colors duration-300 relative z-10" />
            </motion.div>

            {/* Animated title */}
            <motion.h1
              className="text-3xl sm:text-4xl md:text-5xl tarcking-wider font-extrabold mb-2 select-none"
              style={{
                WebkitTextStroke: "1px white",
                WebkitTextFillColor: "transparent",
                fontFamily: "monospace",
              }}>
              {title.split("").map((letter, i) => (
                <motion.span
                  key={`${title}-${i}`}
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
              className="text-white opacity-70 text-xs tracking-widest max-w-xs mx-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.7 }}
              transition={{ delay: 1, duration: 1 }}>
              {subtitle}
            </motion.p>
          </motion.div>

          {/* Send OTP Form */}
          {!emailSent && (
            <motion.form
              onSubmit={handleEmailSent}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
              className="mt-8 space-y-6">
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 1 }}
                className="relative group">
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
                    type="email"
                    value={email}
                    required
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="EMAIL ADDRESS"
                    className="block w-full pl-12 pr-4 py-4 rounded-lg bg-transparent text-white placeholder-white placeholder-opacity-40 focus:outline-none focus:placeholder-opacity-60 transition-all duration-300"
                  />
                </motion.div>
              </motion.div>

              <motion.button
                type="submit"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.2, duration: 0.5 }}
                whileHover={{
                  scale: 1.02,
                  boxShadow: "0 10px 40px rgba(255,255,255,0.2)",
                }}
                whileTap={{ scale: 0.98 }}
                className="cursor-pointer group relative w-full py-4 px-6 border-2 border-white text-sm font-bold tracking-widest rounded-lg text-white bg-transparent hover:bg-white hover:text-black focus:outline-none transition-all duration-300 overflow-hidden">
                <motion.div className="absolute inset-0 bg-white transform -translate-y-full group-hover:translate-y-0 transition-transform duration-300" />

                <span className="relative z-10">SEND VERIFICATION CODE</span>
              </motion.button>
            </motion.form>
          )}

          {/* OTP Verification Form */}
          {!isOtpSubmitted && emailSent && (
            <motion.form
              onSubmit={handleResetPassOtp}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
              className="mt-8 space-y-6">
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 1 }}
                className="flex justify-center space-x-3 mb-8"
                onPaste={(e) => handlePaste(e)}>
                {Array(6)
                  .fill(0)
                  .map((_, index) => (
                    <motion.input
                      key={index}
                      ref={(e) => (inputRefs.current[index] = e)}
                      onInput={(e) => handleInput(e, index)}
                      onKeyDown={(e) => handleKeyDown(e, index)}
                      type="text"
                      maxLength="1"
                      initial={{ opacity: 0, y: 20, scale: 0.8 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ delay: 1.1 + index * 0.1, duration: 0.3 }}
                      whileHover={{
                        scale: 1.1,
                        borderColor: "#ffffff",
                        boxShadow: "0 0 15px rgba(255,255,255,0.2)",
                      }}
                      whileFocus={{
                        scale: 1.05,
                        borderColor: "#ffffff",
                        boxShadow: "0 0 0 3px rgba(255, 255, 255, 0.2)",
                      }}
                      className="w-12 h-14 bg-transparent text-white text-center text-xl font-bold rounded-lg border-2 border-white border-opacity-30 focus:border-opacity-100 focus:outline-none transition-all duration-200"
                      required
                    />
                  ))}
              </motion.div>

              {/* Resend option */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.8, duration: 0.5 }}
                className="text-center">
                <motion.button
                  type="button"
                  onClick={handleEmailSent}
                  whileHover={{ scale: 1.05, opacity: 1 }}
                  whileTap={{ scale: 0.95 }}
                  className="cursor-pointer text-sm text-white opacity-60 hover:opacity-100 transition-all duration-200 underline tracking-wide">
                  DIDN'T RECEIVE CODE? RESEND
                </motion.button>
              </motion.div>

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
                className="cursor-pointer group relative w-full py-4 px-6 border-2 border-white text-sm font-bold tracking-widest rounded-lg text-white bg-transparent hover:bg-white hover:text-black focus:outline-none transition-all duration-300 overflow-hidden">
                <motion.div className="absolute inset-0 bg-white transform -translate-y-full group-hover:translate-y-0 transition-transform duration-300" />

                <span className="relative z-10">VERIFY CODE</span>
              </motion.button>
            </motion.form>
          )}

          {/* New Password Form */}
          {emailSent && isOtpSubmitted && (
            <motion.form
              onSubmit={setPassword}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
              className="mt-8 space-y-6">
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 1 }}
                className="relative group">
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
                    type="password"
                    placeholder="NEW PASSWORD"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="block w-full pl-12 pr-4 py-4 rounded-lg bg-transparent text-white placeholder-white placeholder-opacity-40 focus:outline-none focus:placeholder-opacity-60 transition-all duration-300"
                  />
                </motion.div>
              </motion.div>

              <motion.button
                type="submit"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.2, duration: 0.5 }}
                whileHover={{
                  scale: 1.02,
                  boxShadow: "0 10px 40px rgba(255,255,255,0.2)",
                }}
                whileTap={{ scale: 0.98 }}
                className="cursor-pointer group relative w-full py-4 px-6 border-2 border-white text-sm font-bold tracking-widest rounded-lg text-white bg-transparent hover:bg-white hover:text-black focus:outline-none transition-all duration-300 overflow-hidden">
                <motion.div className="absolute inset-0 bg-white transform -translate-y-full group-hover:translate-y-0 transition-transform duration-300" />

                <span className="relative z-10">RESET PASSWORD</span>
              </motion.button>
            </motion.form>
          )}
        </motion.div>
      </div>
    </div>
  );
}

export default ResetPassword;

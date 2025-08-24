import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useContext } from "react";
import { AppContext } from "../context/AppContext";

function Home() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const navigate = useNavigate();
  const { isLoggedin } = useContext(AppContext);

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const letterVariants = {
    hidden: { opacity: 0, y: 50, rotateX: -90 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      rotateX: 0,
      transition: {
        delay: i * 0.1,
        duration: 0.8,
        type: "spring",
        stiffness: 100,
      },
    }),
  };

  const title = "FOCUS ROOM";
  const features = [
    {
      name: "TIMER",
      description:
        "Block out time for deep work sessions with precision timing",
    },
    {
      name: "MUSIC",
      description: "Curated soundscapes to keep you in the perfect flow state",
    },
    {
      name: "CHATGPT",
      description: "Instant AI assistance for quick answers and brainstorming",
    },
    {
      name: "YOUTUBE",
      description: "Seamless integration for tutorials and background learning",
    },
  ];

  const handleNavigate = () => {
    console.log(isLoggedin);
    if (isLoggedin) {
      navigate("/focus-room");
    } else {
      navigate("/login");
    }
  };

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
            backgroundSize: "30px 30px",
          }}
        />
      </div>

      {/* Floating particles - Responsive count */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(10)].map((_, i) => (
          <motion.div
            key={`mobile-${i}`}
            className="absolute w-1 h-1 bg-white rounded-full opacity-20 block sm:hidden"
            initial={{
              x:
                Math.random() *
                (typeof window !== "undefined" ? window.innerWidth : 400),
              y:
                Math.random() *
                (typeof window !== "undefined" ? window.innerHeight : 600),
            }}
            animate={{
              y: [
                null,
                -100,
                (typeof window !== "undefined" ? window.innerHeight : 600) +
                  100,
              ],
              opacity: [0.2, 0.5, 0],
            }}
            transition={{
              duration: Math.random() * 10 + 10,
              repeat: Infinity,
              delay: Math.random() * 5,
            }}
          />
        ))}
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={`desktop-${i}`}
            className="absolute w-1 h-1 bg-white rounded-full opacity-20 hidden sm:block"
            initial={{
              x:
                Math.random() *
                (typeof window !== "undefined" ? window.innerWidth : 1200),
              y:
                Math.random() *
                (typeof window !== "undefined" ? window.innerHeight : 800),
            }}
            animate={{
              y: [
                null,
                -100,
                (typeof window !== "undefined" ? window.innerHeight : 800) +
                  100,
              ],
              opacity: [0.2, 0.5, 0],
            }}
            transition={{
              duration: Math.random() * 10 + 10,
              repeat: Infinity,
              delay: Math.random() * 5,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center h-screen px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        {/* Title - Responsive sizing */}
        <div className="text-center mb-8 sm:mb-12 md:mb-16">
          <motion.h1
            className="text-4xl xs:text-5xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-extrabold mb-2 sm:mb-4 select-none leading-tight"
            style={{
              WebkitTextStroke: "1px white",
              WebkitTextFillColor: "transparent",
              fontFamily: "monospace",
            }}>
            {title.split("").map((letter, i) => (
              <motion.span
                key={i}
                variants={letterVariants}
                whileHover={{ scale: 1.2 }}
                initial="hidden"
                onMouseEnter={(e) => {
                  e.target.style.WebkitTextFillColor = "white";
                  e.target.style.WebkitTextStroke = "1px black";
                }}
                onMouseLeave={(e) => {
                  e.target.style.WebkitTextFillColor = "transparent";
                  e.target.style.WebkitTextStroke =
                    window.innerWidth >= 640 ? "2px white" : "1px white";
                }}
                animate="visible"
                custom={i}
                className="inline-block hover:text-white transition-all duration-200 sm:[&]:hover:scale-150">
                {letter === " " ? "\u00A0" : letter}
              </motion.span>
            ))}
          </motion.h1>

          {/* Subtitle - Responsive text */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5, duration: 1 }}
            className="text-white opacity-70 text-xs sm:text-sm md:text-base lg:text-lg tracking-wider sm:tracking-widest px-2">
            YOUR DIGITAL COMPANION TO DEFEAT DISTRACTION
          </motion.div>
        </div>

        {/* Description - Responsive spacing and text */}
        <motion.div
          className="max-w-sm sm:max-w-2xl md:max-w-3xl lg:max-w-4xl mx-auto mb-10 sm:mb-16 md:mb-20"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 1 }}>
          <p className="text-sm sm:text-base md:text-lg lg:text-xl leading-relaxed text-center text-white opacity-80 font-light px-2">
            Welcome to Focus Room — a minimal, distraction-free workspace that
            brings together essential tools designed to enhance your focus and
            productivity. Everything you need to stay in the zone, all in one
            clean space.
          </p>
        </motion.div>

        {/* Feature Grid - Fully responsive */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 md:gap-8 max-w-xs sm:max-w-2xl lg:max-w-6xl mx-auto w-full px-2"
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 1 }}>
          {features.map((feature, index) => (
            <motion.div
              key={feature.name}
              className="group relative p-4 sm:p-5 md:p-6 border border-white border-opacity-20 bg-black hover:bg-white hover:text-black transition-all duration-500 cursor-pointer"
              whileHover={{
                scale: 1.02,
                borderColor: "rgba(255,255,255,1)",
                boxShadow: "0 5px 20px rgba(255,255,255,0.1)",
              }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.5 + index * 0.1, duration: 0.6 }}>
              {/* Feature number - Responsive size */}
              <motion.div
                className="absolute -top-2 -left-2 sm:-top-3 sm:-left-3 w-5 h-5 sm:w-6 sm:h-6 border border-white bg-black group-hover:bg-white group-hover:text-black flex items-center justify-center text-xs font-bold transition-all duration-500"
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.5 }}>
                {index + 1}
              </motion.div>

              <h3 className="text-base sm:text-lg md:text-xl font-bold mb-2 sm:mb-3 tracking-wider">
                {feature.name}
              </h3>
              <p className="text-xs sm:text-sm opacity-70 group-hover:opacity-100 transition-opacity duration-500 leading-relaxed">
                {feature.description}
              </p>

              {/* Animated corner decoration - Responsive size */}
              <motion.div
                className="absolute bottom-1 right-1 sm:bottom-2 sm:right-2 w-1.5 h-1.5 sm:w-2 sm:h-2 border-r border-b border-white opacity-30 group-hover:opacity-100"
                whileHover={{ scale: 1.5 }}
                transition={{ duration: 0.3 }}
              />
            </motion.div>
          ))}
        </motion.div>

        {/* Call to action - Responsive button */}
        <motion.div
          className="mt-12 sm:mt-16 md:mt-20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2, duration: 1 }}>
          <motion.button
            onClick={handleNavigate}
            className="cursor-pointer px-6 sm:px-8 md:px-12 py-3 sm:py-4 border border-white sm:border-2 bg-transparent text-white font-bold tracking-wider sm:tracking-widest hover:bg-white hover:text-black transition-all duration-500 relative overflow-hidden group text-sm sm:text-base"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}>
            <motion.div className="cursor-pointer absolute inset-0 bg-white transform -translate-x-full group-hover:translate-x-0 transition-transform duration-500" />
            <span className="cursor-pointer relative z-10">
              ENTER FOCUS MODE
            </span>
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}

export default Home;

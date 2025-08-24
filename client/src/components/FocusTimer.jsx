import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Play,
  Pause,
  RotateCcw,
  Plus,
  Minus,
  Timer,
  X,
  Square,
} from "lucide-react";
import { useFocusTimer } from "../context/FocusTimerContext";

function FocusTimer() {
  const {
    isTimerMinimized,
    setIsTimerMinimized,
    isTimerRunning,
    setIsTimerRunning,
    timeLeft,
    setTimeLeft,
    initialTime,
    setInitialTime,
    handleStart,
    handlePause,
    handleResume,
    handleStop,
    handleReset,
  } = useFocusTimer();

  const [customMinutes, setCustomMinutes] = useState(() => {
    const savedInitialTime = localStorage.getItem("initialTime");
    return savedInitialTime ? Math.floor(parseInt(savedInitialTime) / 60) : 25;
  });

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const handleTimeChange = (minutes) => {
    if (!isTimerRunning) {
      setCustomMinutes(minutes);
      setInitialTime(minutes * 60);
      setTimeLeft(minutes * 60);
    }
  };

  const progress = ((initialTime - timeLeft) / initialTime) * 100;

  if (isTimerMinimized) {
    return (
      <motion.div
        initial={{ scale: 0.7 }}
        animate={{ scale: 0.7 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        onClick={() => setIsTimerMinimized(false)}
        className="fixed bottom-5  right-5 z-[9999] cursor-pointer
           w-28 h-28 sm:w-28 sm:h-28 xs:w-24 xs:h-24"
        dragElastic={0.2}
        dragMomentum={false}
        dragConstraints={{
          top: 0,
          left: 0,
          right: window.innerWidth - 112, // 28 * 4 px = 112px for w-28
          bottom: window.innerHeight - 112,
        }}>
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="bg-black border-2 border-white rounded-full 
             flex flex-col items-center justify-center text-white relative
             w-full h-full text-[13px] sm:text-[11px] xs:text-[10px]">
          <Timer className="w-6 h-6 sm:w-5 sm:h-5 xs:w-4 xs:h-4 mb-1" />

          <div className="text-lg font-bold sm:text-base xs:text-sm">
            {formatTime(timeLeft)}
          </div>

          <div className="text-xs opacity-70 sm:text-[10px] xs:text-[9px]">
            {isTimerRunning ? "RUNNING" : "PAUSED"}
          </div>

          <svg className="absolute inset-0 w-full h-full rotate-90">
            <circle
              cx="50%"
              cy="50%"
              r="50"
              fill="none"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="4"
            />
            <circle
              cx="50%"
              cy="50%"
              r="50"
              fill="none"
              stroke="white"
              strokeWidth="4"
              strokeDasharray={`${2 * Math.PI * 58}`}
              strokeDashoffset={`${
                2 * Math.PI * 58 * (1 - (initialTime - timeLeft) / initialTime)
              }`}
              className="transition-all duration-1000"
            />
          </svg>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <div className="fixed inset-0 z-500 bg-black text-white flex flex-col items-center justify-center">
      <h1 className="text-3xl font-extrabold tracking-wider mb-4 select-none">
        FOCUS TIMER
      </h1>
      <div className="text-white opacity-70 text-md tracking-widest mb-10">
        DEEP WORK MODE ACTIVATED
      </div>

      <div className="relative w-80 h-80 border-4 border-white rounded-full flex items-center justify-center mb-10">
        <svg className="absolute inset-0 w-full h-full -rotate-90">
          <circle
            cx="50%"
            cy="50%"
            r="128"
            fill="none"
            stroke="rgba(255,255,255,0.2)"
            strokeWidth="8"
          />
          <motion.circle
            cx="50%"
            cy="50%"
            r="128"
            fill="none"
            stroke="white"
            strokeWidth="8"
            strokeDasharray={`${2 * Math.PI * 128}`}
            strokeDashoffset={`${
              2 * Math.PI * 128 * (1 - (initialTime - timeLeft) / initialTime)
            }`}
            transition={{ duration: 0.5 }}
          />
        </svg>
        <div className="text-center">
          <div className="text-3xl font-bold mb-2">{formatTime(timeLeft)}</div>
          <div className="text-lg opacity-70 tracking-wider">
            {timeLeft === 0
              ? "TIME'S UP!"
              : isTimerRunning
              ? "FOCUS MODE"
              : "READY"}
          </div>
        </div>
      </div>

      {!isTimerRunning && (
        <div className="flex items-center space-x-6 mb-6">
          <button
            onClick={() => handleTimeChange(Math.max(1, customMinutes - 5))}
            className="w-12 h-12 cursor-pointer border-2 border-white flex items-center justify-center hover:bg-white hover:text-black transition-all duration-300">
            <Minus className="w-5 h-5" />
          </button>
          <div className="text-center">
            <div className="text-2xl font-bold">{customMinutes}</div>
            <div className="text-sm opacity-70">MINUTES</div>
          </div>
          <button
            onClick={() => handleTimeChange(Math.min(120, customMinutes + 5))}
            className="w-12 h-12 cursor-pointer border-2 border-white flex items-center justify-center hover:bg-white hover:text-black transition-all duration-300">
            <Plus className="w-5 h-5" />
          </button>
        </div>
      )}
      <div className="flex space-x-6">
        {!isTimerRunning ? (
          <button
            onClick={handleStart}
            className="px-12 py-4 border-2 border-white bg-transparent text-white font-bold hover:bg-white hover:text-black transition duration-500">
            <Play className="cursor-pointer inline w-5 h-5 mr-2" />
            START
          </button>
        ) : (
          <div className="flex space-x-4">
            {/* <motion.button
              whileHover={{ scale: 1.2 }}
              onClick={() => setIsTimerMinimized(true)}
              className="cursor-pointer absolute top-6 right-6 text-white">
              <X className="w-6 h-6" />
            </motion.button> */}
            <button
              onClick={handlePause}
              className="px-6 py-3 border-2 border-white bg-white text-black font-bold hover:bg-transparent hover:text-white transition duration-500">
              <Pause className="inline w-5 h-5" />
            </button>
            <button
              onClick={handleResume}
              className="px-6 py-3 border border-white text-white hover:bg-white hover:text-black transition duration-300">
              <Play className="inline w-4 h-4" />
            </button>
            <button
              onClick={handleStop}
              className="px-6 py-3 border border-white text-white hover:bg-red-600 transition duration-300">
              <Square className="inline w-4 h-4" />
            </button>
          </div>
        )}
        <button
          onClick={handleReset}
          className="px-8 py-4 border-2 border-white text-white font-bold hover:bg-white hover:text-black transition duration-500">
          <RotateCcw className="w-5 h-5" />
        </button>
      </div>

      {!isTimerRunning && (
        <div className="mt-6 flex space-x-4">
          {[15, 25, 45, 60].map((m) => (
            <button
              key={m}
              onClick={() => handleTimeChange(m)}
              className={`px-4 py-2 border border-white text-sm hover:bg-white hover:text-black transition duration-300 ${
                customMinutes === m ? "bg-white text-black" : ""
              }`}>
              {m}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default FocusTimer;

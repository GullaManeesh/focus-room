import axios from "axios";
import { createContext, useContext, useEffect, useState, useRef } from "react";
import { AppContext } from "./AppContext";

export const FocusTimerContext = createContext();

export const FocusTimerProvider = ({ children }) => {
  const { userData } = useContext(AppContext);

  const [isTimerMinimized, setIsTimerMinimized] = useState(() => {
    return localStorage.getItem("focusTimerMinimized") === "true";
  });

  const [isTimerRunning, setIsTimerRunning] = useState(() => {
    return localStorage.getItem("isTimerRunning") === "true";
  });

  const [initialTime, setInitialTime] = useState(() => {
    const saved = localStorage.getItem("initialTime");
    return saved ? parseInt(saved) : 25 * 60;
  });

  const [timeLeft, setTimeLeft] = useState(() => {
    const storedStart = localStorage.getItem("startTime");
    const storedInitialTime = localStorage.getItem("initialTime");
    const isRunning = localStorage.getItem("isTimerRunning") === "true";

    if (isRunning && storedStart && storedInitialTime) {
      const elapsed = Math.floor((Date.now() - parseInt(storedStart)) / 1000);
      const remaining = parseInt(storedInitialTime) - elapsed;
      return remaining > 0 ? remaining : 0;
    }
    return storedInitialTime ? parseInt(storedInitialTime) : 25 * 60;
  });

  const intervalRef = useRef(null);
  const sessionStartTimeRef = useRef(null);

  // Function to send focus session data to the backend
  const sendFocusSessionToBackend = async (duration) => {
    const userId = userData?.user._id;

    if (!userId || duration <= 0) {
      console.error(
        "User ID is not available or duration is zero. Cannot save session."
      );
      return;
    }

    const startTime = sessionStartTimeRef.current;
    const endTime = new Date();

    const sessionData = {
      userId,
      startTime,
      endTime,
      durationInSeconds: duration,
    };

    try {
      const response = await axios.post(
        import.meta.env.VITE_BACKEND_URL + "/api/focus/focusedTime",
        sessionData,
        { withCredentials: true }
      );
      console.log("Session saved successfully:", response.data);
    } catch (error) {
      console.error("Error saving focus session:", error);
    }
  };

  // Sync state to localStorage
  useEffect(() => {
    localStorage.setItem("focusTimerMinimized", isTimerMinimized);
  }, [isTimerMinimized]);

  useEffect(() => {
    localStorage.setItem("isTimerRunning", isTimerRunning);
    if (isTimerRunning) {
      localStorage.setItem("startTime", Date.now());
      sessionStartTimeRef.current = new Date();
    } else {
      localStorage.removeItem("startTime");
      sessionStartTimeRef.current = null;
    }
  }, [isTimerRunning]);

  useEffect(() => {
    localStorage.setItem("initialTime", initialTime);
    if (!isTimerRunning) {
      setTimeLeft(initialTime);
    }
  }, [initialTime]);

  // Timer interval logic
  useEffect(() => {
    if (isTimerRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsTimerRunning(false);
            setIsTimerMinimized(false);
            if (document.fullscreenElement) {
              document.exitFullscreen();
            }

            // Session completed, save the full initialTime
            if (initialTime > 0) {
              sendFocusSessionToBackend(initialTime);
            }

            // Reset timer to default 25 minutes
            setInitialTime(25 * 60);
            return 25 * 60;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isTimerRunning, timeLeft, initialTime]);

  // Timer control functions
  const startFocus = () => {
    const elem = document.documentElement;
    const fullscreenPromise =
      elem.requestFullscreen?.() ||
      elem.webkitRequestFullscreen?.() ||
      elem.msRequestFullscreen?.();

    const goFullScreen = () => {
      if (!document.fullscreenElement) {
        return fullscreenPromise;
      }
    };

    goFullScreen()?.then(() => {
      setIsTimerRunning(true);
      setIsTimerMinimized(true);
    }) ??
      (() => {
        setIsTimerRunning(true);
        setIsTimerMinimized(true);
      })();
  };

  const handleStart = () => {
    startFocus();
  };

  const handlePause = () => {
    // Session is paused, calculate and save the elapsed time
    const duration = initialTime - timeLeft;
    sendFocusSessionToBackend(duration);
    setIsTimerRunning(false);
  };

  const handleResume = () => {
    startFocus();
    setIsTimerRunning(true);
    setIsTimerMinimized(true);
  };

  const handleStop = () => {
    // Session is stopped, calculate and save the elapsed time
    const duration = initialTime - timeLeft;
    sendFocusSessionToBackend(duration);

    setIsTimerRunning(false);
    setIsTimerMinimized(false);
    setTimeLeft(initialTime);
    if (document.fullscreenElement) {
      document.exitFullscreen();
    }
  };

  const handleReset = () => {
    setIsTimerRunning(false);
    setTimeLeft(initialTime);
  };

  return (
    <FocusTimerContext.Provider
      value={{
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
      }}>
      {children}
    </FocusTimerContext.Provider>
  );
};

export const useFocusTimer = () => useContext(FocusTimerContext);

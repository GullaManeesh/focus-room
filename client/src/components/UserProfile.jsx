import React, { useContext, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { User, Settings, LogOut, X, Cookie } from "lucide-react";
import { AppContext } from "../context/AppContext";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import axios from "axios";
import { useFocusTimer } from "../context/FocusTimerContext";

function UserProfile() {
  const { userData } = useContext(AppContext);
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const { isTimerMinimized } = useFocusTimer();

  const handleLogout = async () => {
    setIsOpen(false);
    try {
      const res = await axios.post(
        import.meta.env.VITE_BACKEND_URL + "/api/auth/logout",
        {},
        {
          withCredentials: true,
        }
      );
      if (res.data.success) {
        navigate("/login");
        toast.success("Logged out successfully");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Error logging out");
    }
  };

  return (
    <>
      {/* User Icon Button */}
      {!isOpen && isTimerMinimized && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setIsOpen(true)}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="fixed top-4 right-6 z-50 w-8 h-8 sm:w-12 sm:h-12 border-3 rounded-full flex items-center justify-center cursor-pointer">
          <User className="w-4 h-4 text-white sm:w-6 sm:h-6" />
        </motion.div>
      )}

      {/* Right Sidebar Panel */}
      <motion.div
        initial={{ x: 350 }}
        animate={{ x: isOpen ? 0 : 350 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="fixed right-0 top-0 h-screen w-90 bg-black text-white flex flex-col z-40">
        {/* Header */}
        <div className="pt-6 pb-6 pl-4 pr-6 flex items-center justify-between">
          <h1
            className="flex-15 text-2xl text-center  font-bold tracking-wider"
            style={{
              fontFamily: "sans-serif",
            }}>
            USER PANEL
          </h1>
          <motion.button
            onClick={() => setIsOpen(false)}
            whileHover={{ scale: 1.3 }}
            whileTap={{ scale: 0.9 }}
            className="flex-1 w-8 h-8 flex items-center justify-center cursor-pointer">
            <X className="w-5 h-5" />
          </motion.button>
        </div>

        {/* User Info Section */}
        <div className="px-6 pb-6">
          <div className="bg-[#2a2a2a] rounded-lg p-4">
            <div className="flex items-center justify-between space-x-4 mb-4">
              <div className=" w-12 h-12 rounded-full bg-[#3a3a3a] flex items-center justify-center border border-white">
                <User className="flex-1 w-6 h-6 text-white" />
              </div>
              <div className="flex-2">
                <h3 className="text-white font-medium text-lg">
                  {userData?.name || "username"}
                </h3>
                <p className="text-gray-400 text-sm">
                  {userData?.email || "user@gmail.com"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <div className="px-6 space-y-2 flex-1">
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center space-x-4 p-3 cursor-pointer rounded-lg hover:bg-[#2a2a2a] transition-colors">
            <User className="w-5 h-5 text-white" />
            <span className="text-white font-medium text-sm">PROFILE</span>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center space-x-4 p-3 cursor-pointer rounded-lg hover:bg-[#2a2a2a] transition-colors">
            <Settings className="w-5 h-5 text-white" />
            <span className="text-white font-medium text-sm">SETTINGS</span>
          </motion.div>
        </div>

        {/* Logout Button */}
        <div className="px-6 pb-6">
          <motion.div
            onClick={handleLogout}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center space-x-4 p-3 cursor-pointer rounded-lg bg-red-600 hover:bg-red-700 transition-colors">
            <LogOut className="w-5 h-5 text-white" />
            <span className="text-white font-medium text-sm">LOGOUT</span>
          </motion.div>
        </div>
      </motion.div>
    </>
  );
}

export default UserProfile;

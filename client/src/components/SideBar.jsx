import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Youtube,
  MessageSquare,
  Music,
  Menu,
  X,
} from "lucide-react";

// Add activeItem and setActiveItem to the props
function SideBar({ isOpen, setIsOpen, activeItem, setActiveItem }) {
  const navigate = useNavigate();
  const menuItems = [
    {
      id: "dashboard",
      name: "DASHBOARD",
      icon: LayoutDashboard,
      nav: "/focus-room",
    },
    { id: "youtube", name: "YOUTUBE", icon: Youtube, nav: "/youtube" },
    {
      id: "chatgpt",
      name: "CHATGPT",
      icon: MessageSquare,
      nav: "/chatgpt",
    },
    { id: "spotify", name: "SPOTIFY", icon: Music, nav: "/spotify" },
  ];

  return (
    <>
      <motion.div
        initial={{ x: 0 }}
        animate={{ x: isOpen ? 0 : -320 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="fixed left-0 top-0 h-screen w-70 bg-black text-white flex flex-col z-40">
        {/* Header */}
        <div className="pt-6 pb-6 pl-4 pr-1 flex items-center ">
          <h1
            className="flex-12 text-3xl font-bold tracking-wider"
            style={{
              fontFamily: " sans-serif",
              WebkitTextStroke: "0.5px white",
              WebkitTextFillColor: "transparent",
            }}>
            FOCUS ROOM
          </h1>
          <motion.button
            onClick={() => setIsOpen(false)}
            whileHover={{ scale: 1.3 }}
            whileTap={{ scale: 0.9 }}
            className="flex-1 w-8 h-8 flex items-center justify-center cursor-pointer">
            <X className="w-5 h-5" />
          </motion.button>
        </div>

        {/* Navigation */}
        <div className="p-6 space-y-2">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = activeItem === item.id;

            return (
              <motion.div
                key={item.id}
                onClick={() => {
                  setActiveItem(item.id);
                  setIsOpen(false);
                  navigate(item.nav);
                }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`flex items-center space-x-4 p-2 cursor-pointer rounded-lg ${
                  isActive ? "bg-[#2a2a2a]" : "hover:bg-[#2a2a2a]"
                }`}>
                <span className="text-white font-medium text-xs">
                  {item.name}
                </span>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {!isOpen && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setIsOpen(true)}
          whileHover={{ scale: 1.3 }}
          whileTap={{ scale: 0.9 }}
          transition={{ delay: 0.2 }}
          className="cursor-pointer fixed top-1 left-5 z-50 w-12 h-12 flex items-center justify-center">
          <Menu className="w-6 h-6 text-white" />
        </motion.button>
      )}
    </>
  );
}

export default SideBar;

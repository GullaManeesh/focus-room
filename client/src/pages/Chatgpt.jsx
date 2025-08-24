import React from "react";
import { useState } from "react";
import SideBar from "../components/SideBar";
import FocusTimer from "../components/FocusTimer";
import UserProfile from "../components/UserProfile";
import SmartChatApp from "../components/SmartChatApp";

function Chatgpt() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeItem, setActiveItem] = useState("chatgpt");

  return (
    <div className="w-screen text-white min-h-screen bg-black overflow-hidden relative">
      <SideBar
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        activeItem={activeItem}
        setActiveItem={setActiveItem}
      />
      <div
        className={`h-full transition-all duration-300 ease-in-out ${
          isSidebarOpen ? "sm:ml-80 ml-0" : "ml-0"
        }`}>
        <div className="fixed top-4 right-4 z-50">
          <FocusTimer />
        </div>

        {/* YouTube Section */}
        <section className="p-10">
          <SmartChatApp isOpen={isSidebarOpen} />
        </section>
      </div>
      <UserProfile />
    </div>
  );
}

export default Chatgpt;

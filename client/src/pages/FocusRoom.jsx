import React, { useState } from "react";
import SideBar from "../components/SideBar";
import UserProfile from "../components/UserProfile";
import FocusTimer from "../components/FocusTimer";

function FocusRoom() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeItem, setActiveItem] = useState("Dashboard");

  return (
    <div className="w-screen text-white min-h-screen bg-black overflow-hidden relative">
      {/* Sidebar */}
      <SideBar
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        activeItem={activeItem}
        setActiveItem={setActiveItem}
      />

      {/* Main Content Area */}
      <div
        className={`h-full transition-all duration-300 ease-in-out ${
          isSidebarOpen ? "ml-80" : "ml-0"
        }`}>
        {/* Floating Focus Timer */}
        <div className="fixed top-4 right-4 z-50">
          <FocusTimer />
        </div>

        {/* Main Dashboard Content */}
        <section className="p-10 min-h-screen">
          <h2 className="text-3xl font-bold mb-4">Dashboard</h2>
          <p>
            Lorem ipsum dolor sit amet consectetur adipisicing elit. Unde
            mollitia quasi, ut rerum natus corrupti. Natus quidem, perferendis
            sunt, soluta aspernatur fugit debitis impedit ut ipsam consequatur
            dolores labore quae!
          </p>
        </section>
      </div>

      {/* User Profile Panel */}
      <UserProfile />
    </div>
  );
}

export default FocusRoom;

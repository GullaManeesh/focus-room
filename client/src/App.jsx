import { useState } from "react";

import { Toaster } from "react-hot-toast";
import { Route, Routes } from "react-router-dom";
import Home from "./pages/Home";

import ResetPassword from "./pages/ResetPassword";
import Login from "./pages/Login.jsx";
import FocusRoom from "./pages/FocusRoom.jsx";
import Youtube from "./pages/Youtube.jsx";
import Chatgpt from "./pages/Chatgpt.jsx";
import Spotify from "./pages/Spotify.jsx";
import Dashboard from "./pages/Dashboard.jsx";

function App() {
  return (
    <>
      <Toaster />
      <Routes>
        <Route path="/" element={<Home />}></Route>
        <Route path="/login" element={<Login />}></Route>
        <Route path="/focus-room" element={<FocusRoom />}></Route>
        <Route path="/youtube" element={<Youtube />}></Route>
        <Route path="/chatgpt" element={<Chatgpt />}></Route>
        <Route path="/dashboard" element={<Dashboard />}></Route>
        <Route path="/spotify" element={<Spotify />}></Route>
        <Route path="/password-reset" element={<ResetPassword />}></Route>
      </Routes>
    </>
  );
}

export default App;

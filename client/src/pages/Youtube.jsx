import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import SideBar from "../components/SideBar";
import FocusTimer from "../components/FocusTimer";
import youtubeApi from "../controllers/youtubeApi";
import UserProfile from "../components/UserProfile";
import { Search, X } from "lucide-react";
import toast from "react-hot-toast";

// Helper to detect and extract YouTube video ID
function extractVideoId(url) {
  try {
    const parsedUrl = new URL(url);
    if (parsedUrl.hostname.includes("youtube.com")) {
      return parsedUrl.searchParams.get("v");
    }
    if (parsedUrl.hostname.includes("youtu.be")) {
      return parsedUrl.pathname.slice(1);
    }
  } catch (e) {
    // Not a URL or invalid URL
    return null;
  }
  return null;
}

function Youtube() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeItem, setActiveItem] = useState("youtube");
  const [searchedVideos, setSearchedVideos] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedVideo, setSelectedVideo] = useState(null);

  const copyYouTubeUrl = (videoId) => {
    const url = `https://www.youtube.com/watch?v=${videoId}`;
    navigator.clipboard
      .writeText(url)
      .then(() => {
        toast.success("YouTube URL copied!");
      })
      .catch((err) => {
        toast.error("Failed to copy URL:", err);
      });
  };

  const searchVideos = async (search) => {
    try {
      setLoading(true);
      setError("");

      const videoId = extractVideoId(search);

      let videos = [];

      if (videoId) {
        const statsRes = await youtubeApi.get("/videos", {
          params: { id: videoId, part: "snippet,statistics" },
        });
        videos = statsRes.data.items || [];
      } else {
        const res = await youtubeApi.get("/search", {
          params: { q: search, type: "video" },
        });
        const videoIds = res.data.items.map((v) => v.id.videoId).join(",");
        if (!videoIds) {
          setSearchedVideos([]);
          return;
        }
        const statsRes = await youtubeApi.get("/videos", {
          params: { id: videoIds, part: "snippet,statistics" },
        });
        videos = statsRes.data.items || [];
      }

      // Fetch channel logos
      const channels = {};
      await Promise.all(
        videos.map(async (video) => {
          const channelId = video.snippet.channelId;
          if (!channels[channelId]) {
            const channelRes = await youtubeApi.get("/channels", {
              params: { part: "snippet", id: channelId },
            });
            channels[channelId] =
              channelRes.data.items[0].snippet.thumbnails.default.url;
          }
          video.channelLogo = channels[channelId]; // attach logo
        })
      );

      setSearchedVideos(videos);
    } catch (err) {
      console.error("Error fetching videos:", err);
      setError("Failed to load videos. Check your API key or quota.");
      setSearchedVideos([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchTerm === "") {
      setSearchedVideos([]);
    }
  }, [searchTerm]);

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      searchVideos(searchTerm);
    }
  };

  const handleSeachBtn = () => {
    searchVideos(searchTerm);
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { staggerChildren: 0.1 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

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

  return (
    <div className="w-screen min-h-screen bg-black text-white relative overflow-x-hidden">
      <SideBar
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        activeItem={activeItem}
        setActiveItem={setActiveItem}
      />
      <div
        className={`h-full transition-all duration-300 ease-in-out ${
          isSidebarOpen ? "ml-80" : "ml-0"
        }`}>
        <div className="fixed top-4 right-4 z-50">
          <FocusTimer />
        </div>
        <section className="p-10 pt-20 min-h-screen">
          {!selectedVideo && !searchTerm && (
            <div className="text-center mb-16">
              <motion.h1
                className="text-6xl sm:text-6xl md:text-8xl lg:text-9xl font-extrabold mb-4 select-none"
                style={{
                  WebkitTextStroke: "2px white",
                  WebkitTextFillColor: "transparent",
                  fontFamily: "monospace",
                  whileHover: { WebkitTextFillColor: "white" },
                }}>
                {"YOUTUBE".split("").map((letter, i) => (
                  <motion.span
                    key={i}
                    variants={letterVariants}
                    initial="hidden"
                    animate="visible"
                    custom={i}
                    className="inline-block hover:text-white">
                    {letter === " " ? "\u00A0" : letter}
                  </motion.span>
                ))}
              </motion.h1>
            </div>
          )}
          {!selectedVideo && (
            <div className="flex gap-2 justify-center mb-8 items-center w-full max-w-3xl mx-auto rounded-md overflow-hidden border border-gray-600">
              <input
                type="text"
                className="flex-grow p-3  text-white placeholder-gray-400 focus:outline-none"
                placeholder="Search videos or paste YouTube link..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={handleKeyPress}
                autoFocus
              />
              <motion.div
                whileHover={{ scale: 1.1, transition: { duration: 0.2 } }}
                whileTap={{ scale: 0.9, transition: { duration: 0.2 } }}
                className="py-3 px-3 items-center border-l-1 border-gray-600 justify-center bg-black cursor-pointer">
                <Search onClick={handleSeachBtn} className="text-white" />
              </motion.div>
            </div>
          )}

          {/* Loading */}
          {loading && !selectedVideo && (
            <p className="text-gray-400">Searching...</p>
          )}

          {/* Error */}
          {error && <p className="text-red-400">{error}</p>}

          {selectedVideo && (
            <div className="relative w-full  h-[80vh] bg-black">
              <iframe
                className="w-full h-full"
                src={`https://www.youtube.com/embed/${selectedVideo.id}?autoplay=1&rel=0`}
                title={selectedVideo.snippet.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
              />
              <motion.button
                whileHover={{ scale: 1.1, transition: { duration: 0.2 } }}
                whileTap={{ scale: 0.9, transition: { duration: 0.2 } }}
                className=" color-white cursor-pointer absolute top-15 right-4 bg-black/60  text-white p-2 rounded-full"
                onClick={() => setSelectedVideo(null)}>
                <X size={23} />
              </motion.button>
              <div className="mt-4">
                <h1 className="text-xl font-bold">
                  {selectedVideo.snippet.title}
                </h1>
                <p className="text-gray-400">
                  {selectedVideo.snippet.channelTitle}
                </p>
              </div>
            </div>
          )}

          {/* Videos Grid */}
          {!selectedVideo && (
            <motion.div
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-7"
              variants={containerVariants}
              initial="hidden"
              animate="visible">
              {searchedVideos.map((video) => (
                <motion.div
                  key={video.id}
                  className="cursor-pointer group"
                  variants={itemVariants}
                  onClick={() => setSelectedVideo(video)}
                  whileHover={{ scale: 1.02 }}>
                  <div
                    className="relative mb-3 rounded-lg overflow-hidden cursor-pointer"
                    onClick={() => setSelectedVideo(video)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      copyYouTubeUrl(video.id);
                    }}>
                    <img
                      src={video.snippet.thumbnails.high?.url}
                      alt={video.snippet.title}
                      className="w-full aspect-video object-cover transition-transform duration-200 group-hover:scale-105"
                    />
                  </div>

                  <h3 className="text-sm font-semibold mb-1">
                    {video.snippet.title}
                  </h3>
                  <div className="flex items-center justify-between mb-2">
                    {/* Channel info */}
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-400">
                        <img
                          src={video.channelLogo}
                          alt={video.snippet.channelTitle}
                          className="w-full h-full object-cover object-center"
                        />
                      </div>
                      <span className="text-gray-400 text-sm">
                        {video.snippet.channelTitle}
                      </span>
                    </div>

                    {/* Views & Upload Date */}
                    <p className="text-gray-500 text-xs text-right">
                      {video.statistics?.viewCount
                        ? `${Number(
                            video.statistics.viewCount
                          ).toLocaleString()} views`
                        : "Views unavailable"}{" "}
                      <br />•{" "}
                      {new Date(video.snippet.publishedAt).toLocaleDateString()}
                    </p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </section>
      </div>
      <UserProfile />
    </div>
  );
}

export default Youtube;

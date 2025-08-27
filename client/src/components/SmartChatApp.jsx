import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Play, User, Youtube, Loader2 } from "lucide-react";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { atomDark } from "react-syntax-highlighter/dist/cjs/styles/prism";
import toast from "react-hot-toast";
import youtubeApi from "../controllers/youtubeApi";

const MarkdownComponents = {
  code({ node, inline, className, children, ...props }) {
    const match = /language-(\w+)/.exec(className || "");
    return !inline && match ? (
      <SyntaxHighlighter
        style={atomDark}
        language={match[1]}
        PreTag="div"
        {...props}
        className="rounded-lg text-xs sm:text-sm overflow-x-auto">
        {String(children).replace(/\n$/, "")}
      </SyntaxHighlighter>
    ) : (
      <code
        className="bg-gray-700 px-1 py-0.5 rounded text-xs sm:text-sm"
        {...props}>
        {children}
      </code>
    );
  },
  h1: ({ node, ...props }) => (
    <h1
      className="text-lg sm:text-xl md:text-2xl font-bold my-2 sm:my-4"
      {...props}
    />
  ),
  h2: ({ node, ...props }) => (
    <h2
      className="text-base sm:text-lg md:text-xl font-bold my-2 sm:my-3"
      {...props}
    />
  ),
  h3: ({ node, ...props }) => (
    <h3
      className="text-sm sm:text-base md:text-lg font-bold my-1 sm:my-2"
      {...props}
    />
  ),
  h4: ({ node, ...props }) => (
    <h4 className="text-sm sm:text-base font-bold my-1 sm:my-2" {...props} />
  ),
  p: ({ node, ...props }) => (
    <p
      className="my-1 sm:my-2 leading-relaxed text-sm sm:text-base"
      {...props}
    />
  ),
  ul: ({ node, ...props }) => (
    <ul
      className="list-disc pl-3 sm:pl-5 my-1 sm:my-2 text-sm sm:text-base"
      {...props}
    />
  ),
  ol: ({ node, ...props }) => (
    <ol
      className="list-decimal pl-3 sm:pl-5 my-1 sm:my-2 text-sm sm:text-base"
      {...props}
    />
  ),
  li: ({ node, ...props }) => <li className="my-0.5 sm:my-1" {...props} />,
  blockquote: ({ node, ...props }) => (
    <blockquote
      className="border-l-2 sm:border-l-4 border-gray-500 pl-2 sm:pl-4 italic my-1 sm:my-2 text-sm sm:text-base"
      {...props}
    />
  ),
  a: ({ node, ...props }) => (
    <a
      className="text-blue-400 hover:underline text-sm sm:text-base break-all"
      target="_blank"
      rel="noopener noreferrer"
      {...props}
    />
  ),
  table: ({ node, ...props }) => (
    <div className="overflow-x-auto">
      <table
        className="border-collapse border border-gray-600 my-2 sm:my-4 min-w-full text-xs sm:text-sm"
        {...props}
      />
    </div>
  ),
  th: ({ node, ...props }) => (
    <th
      className="border border-gray-600 px-2 sm:px-4 py-1 sm:py-2 bg-gray-700"
      {...props}
    />
  ),
  td: ({ node, ...props }) => (
    <td
      className="border border-gray-600 px-2 sm:px-4 py-1 sm:py-2"
      {...props}
    />
  ),
};

const ChatMessage = ({ message }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex items-start mb-3 sm:mb-4 px-2 sm:px-0 ${
        message.role === "user" ? "justify-end" : "justify-start"
      }`}>
      {message.role === "assistant" && (
        <div className="flex-shrink-0 mr-2 sm:mr-3 p-1.5 sm:p-2 rounded-full bg-white text-black"></div>
      )}
      <div
        className={`max-w-[85%] sm:max-w-2xl min-w-[50px] sm:min-w-[50px] p-3 sm:p-4 rounded-xl ${
          message.role === "user"
            ? "bg-[#2a2a2a] text-white"
            : "bg-[#2a2a2a] text-white"
        }`}>
        <div className="prose prose-invert max-w-none">
          <ReactMarkdown
            components={MarkdownComponents}
            remarkPlugins={[remarkGfm]}>
            {message.content}
          </ReactMarkdown>
        </div>
      </div>
      {message.role === "user" && (
        <div className="flex-shrink-0 ml-2 sm:ml-3 p-1.5 sm:p-2 rounded-full bg-white text-black">
          <User size={14} className="sm:w-4 sm:h-4" />
        </div>
      )}
    </motion.div>
  );
};

function SmartChatApp({ isOpen }) {
  const [activeMode, setActiveMode] = useState("chat");
  const [isLoading, setIsLoading] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [messages, setMessages] = useState([]);
  const [summary, setSummary] = useState("");
  const [transcript, setTranscript] = useState("");
  const endPageRef = useRef(null);
  const [summaryWords, setSummaryWords] = useState(100);
  const [summaryLevel, setSummaryLevel] = useState("Simple");
  const [video, setVideo] = useState(null);

  const scrollToBottom = () => {
    endPageRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useLayoutEffect(() => {
    if (activeMode === "chat" && messages.length > 0) {
      scrollToBottom();
    }
  }, [activeMode, messages]);

  useEffect(() => {
    setTimeout(() => {
      if (activeMode === "chat") {
        scrollToBottom();
      }
    }, 500);
  }, [activeMode]);

  const handleChatSubmit = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    setIsLoading(true);
    const userMessage = { role: "user", content: chatInput };
    setMessages([...messages, userMessage]);
    setChatInput("");

    try {
      const response = await axios.post(
        import.meta.env.VITE_BACKEND_URL + "/api/chatgpt/chat-with-gpt",
        {
          message: chatInput,
        },
        {
          withCredentials: true,
        }
      );

      const aiMessage = {
        role: "assistant",
        content: response.data.response,
      };
      setMessages([...messages, userMessage, aiMessage]);
    } catch (error) {
      console.error("Chat error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleYouTubeSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const videoId = extractVideoId(youtubeUrl);
    if (!videoId) {
      toast.error("Please enter a valid YouTube URL");
      setIsLoading(false);
      return;
    }

    try {
      const statsRes = await youtubeApi.get("/videos", {
        params: { id: videoId, part: "snippet,statistics" },
      });
      setVideo(statsRes.data.items[0] || null);
      console.log("Fetched video details:", statsRes.data.items[0]);

      const transcriptText = await fetchTranscript();
      if (!transcriptText) {
        toast.error("Transcript could not be fetched.");
        setIsLoading(false);
        return;
      }

      setTranscript(transcriptText || "");

      const response = await axios.post(
        import.meta.env.VITE_BACKEND_URL + "/api/youtube/yt-summary",
        {
          youtubeUrl,
          transcript: transcriptText,
          summaryWords,
          summaryLevel,
        },
        { withCredentials: true }
      );

      setSummary(response.data.summary);
    } catch (error) {
      console.error("YouTube analysis error:", error);
      toast.error("Failed to generate summary.");
    } finally {
      setIsLoading(false);
    }
  };

  const testUrl = (url) => {
    return url.includes("youtube.com") || url.includes("youtu.be");
  };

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
      return null;
    }
    return null;
  }

  const fetchTranscript = async () => {
    if (!youtubeUrl) {
      toast.error("Please enter a YouTube URL", {
        position: "top-center",
        icon: "🔗",
      });
      return;
    }
    if (!testUrl(youtubeUrl)) {
      toast.error("Please enter a valid YouTube URL", {
        position: "top-center",
        icon: "❌",
      });
      return;
    }

    try {
      const encodedUrl = encodeURIComponent(youtubeUrl);
      const response = await fetch(
        `https://youtube-transcript3.p.rapidapi.com/api/transcript-with-url?url=${encodedUrl}&flat_text=true&lang=en`,
        {
          method: "GET",
          headers: {
            "x-rapidapi-host": "youtube-transcript3.p.rapidapi.com",
            "x-rapidapi-key":
              "d35e47d289mshcaa95f9768d61d4p1fdb41jsn86b99a932737",
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch transcript");
      }

      const data = await response.json();
      const transcriptText = data.transcript;

      return transcriptText;
    } catch {
      toast.error("Failed to fetch transcript. Please try again.", {
        position: "top-center",
        icon: "❌",
      });
      return;
    }
  };

  useEffect(() => {
    const fetchChatHistory = async () => {
      try {
        const response = await axios.get(
          import.meta.env.VITE_BACKEND_URL + "/api/chatgpt/chatgpt-history",
          {
            withCredentials: true,
          }
        );
        if (response.data.messages) {
          setMessages(response.data.messages);
        }
      } catch (error) {
        console.error("Error fetching chat history:", error);
      }
    };

    if (activeMode === "chat") {
      fetchChatHistory();
    }
  }, [activeMode]);

  return (
    <div className="min-h-screen text-white flex flex-col overflow-hidden">
      {/* Header */}
      <motion.header
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="fixed top-0 left-0 right-0 z-15 flex items-center justify-center px-3 sm:px-4 md:px-6 py-3 sm:py-4 md:py-5 ">
        <div className="flex items-center bg-black border border-white border-opacity-20 rounded-full p-0.5 sm:p-1">
          <motion.button
            className={`cursor-pointer px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 ${
              activeMode === "chat"
                ? "bg-white text-black"
                : "text-white hover:bg-[#2a2a2a] hover:bg-opacity-10"
            }`}
            onClick={() => setActiveMode("chat")}
            whileTap={{ scale: 0.95 }}>
            Chat Mode
          </motion.button>
          <motion.button
            className={`cursor-pointer px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 ${
              activeMode === "youtube"
                ? "bg-white text-black"
                : "text-white hover:bg-[#2a2a2a] hover:bg-opacity-10"
            }`}
            onClick={() => setActiveMode("youtube")}
            whileTap={{ scale: 0.95 }}>
            YTScript
          </motion.button>
        </div>
      </motion.header>

      {/* Main Content */}
      <div className="flex-1  relative z-10 flex flex-col pt-16 sm:pt-20 pb-20 sm:pb-24">
        <AnimatePresence mode="wait">
          {activeMode === "chat" ? (
            <motion.div
              key="chat"
              className="flex-1 flex flex-col h-full"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}>
              <div className="flex-1 overflow-y-auto px-2 sm:px-4 md:px-6">
                {messages.length === 0 && (
                  <div className="text-center text-gray-400 py-10 sm:py-20 px-4">
                    <p className="text-sm sm:text-base">
                      Start a conversation with the AI
                    </p>
                  </div>
                )}
                {messages.map((message, index) => (
                  <ChatMessage key={index} message={message} />
                ))}
                {isLoading && (
                  <div className="flex justify-start px-2 sm:px-0">
                    <Loader2 className="animate-spin text-white w-5 h-5" />
                  </div>
                )}
                <div ref={endPageRef} className="h-4" />
              </div>

              {/* Chat Input Form */}
              <form
                onSubmit={handleChatSubmit}
                className="fixed bottom-3 sm:bottom-5 left-0 right-0 flex justify-center px-3 sm:px-4 md:px-6 lg:px-10 z-50">
                <div className="flex w-full max-w-4xl space-x-2 sm:space-x-4 items-end">
                  <textarea
                    value={chatInput}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleChatSubmit(e);
                      }
                    }}
                    onChange={(e) => {
                      setChatInput(e.target.value);
                      e.target.style.height = "auto";
                      e.target.style.height = `${e.target.scrollHeight}px`;
                    }}
                    placeholder="Type your message"
                    rows={1}
                    className="flex-1 px-4 sm:px-5 py-2 sm:py-3 
                 border border-white border-opacity-20 
                 rounded-xl sm:rounded-2xl
                 bg-black/60 backdrop-blur-sm
                 text-white text-sm sm:text-base
                 placeholder-gray-400 placeholder-opacity-70
                 outline-none focus:ring-1 focus:ring-white/40
                 resize-none leading-relaxed overflow-hidden"
                  />
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.9 }}
                    disabled={isLoading}
                    className="cursor-pointer px-3 sm:px-6 sm:py-3
                 rounded-full font-medium bg-white text-black 
                 flex items-center justify-center flex-shrink-0">
                    <Send size={14} className="sm:w-5 sm:h-5" />
                  </motion.button>
                </div>
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="youtube"
              className="flex-1 px-3 sm:px-5 md:px-3 lg:px-3 max-w-7xl mx-auto w-full overflow-y-auto"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}>
              <form
                onSubmit={handleYouTubeSubmit}
                className="mb-6 sm:mb-8 bg-opacity-5 border-2 border-[#2a2a2a] border-opacity-20 rounded-xl sm:rounded-2xl p-4 sm:p-6">
                <div className="flex items-center mb-3 sm:mb-4">
                  <Youtube className="mr-2 w-4 h-4 sm:w-5 sm:h-5" />
                  <h3 className="text-base sm:text-lg font-semibold">
                    YouTube Video Analysis
                  </h3>
                </div>

                <input
                  type="url"
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  placeholder="Paste YouTube URL here..."
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-black border-2 border-[#2a2a2a] border-opacity-20 rounded-xl text-white placeholder-white placeholder-opacity-50 text-sm sm:text-base mb-3 sm:mb-4"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-3 sm:mb-4">
                  <div>
                    <label className="block text-white text-opacity-70 text-xs sm:text-sm font-medium mb-1 sm:mb-2">
                      Summary Words
                    </label>
                    <input
                      type="number"
                      value={summaryWords}
                      onChange={(e) =>
                        setSummaryWords(parseInt(e.target.value))
                      }
                      placeholder="e.g., 100"
                      min="50"
                      max="500"
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-black border-2 border-[#2a2a2a] border-opacity-20 rounded-xl text-white placeholder-white placeholder-opacity-50 text-sm sm:text-base"
                    />
                  </div>

                  <div>
                    <label className="block text-white text-opacity-70 text-xs sm:text-sm font-medium mb-1 sm:mb-2">
                      Summary Depth
                    </label>
                    <select
                      value={summaryLevel}
                      onChange={(e) => setSummaryLevel(e.target.value)}
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-black border-2 border-[#2a2a2a] border-opacity-20 rounded-xl text-white text-sm sm:text-base appearance-none cursor-pointer">
                      <option value="Simple">Simple</option>
                      <option value="Detailed">Detailed</option>
                      <option value="Deep">Deep</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-center items-center">
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    disabled={isLoading}
                    className="cursor-pointer bg-gray-200 text-black w-full sm:w-auto mt-3 sm:mt-4 px-6 sm:px-8 py-2 sm:py-3 border rounded-xl font-semibold text-sm sm:text-base">
                    {isLoading ? (
                      <Loader2 className="animate-spin mr-2 inline w-4 h-4" />
                    ) : (
                      <Play size={14} className="mr-2 inline sm:w-4 sm:h-4" />
                    )}
                    Generate Summary
                  </motion.button>
                </div>
              </form>

              {/* Summary and Quiz Display Section */}
              <AnimatePresence>
                <div className="space-y-4 sm:space-y-6 pb-4 sm:pb-8">
                  {video && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-opacity-5 border-2 border-[#2a2a2a] border-opacity-20 rounded-xl sm:rounded-2xl p-4 sm:p-6 mx-2 sm:mx-0">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center mb-4 sm:mb-6 space-y-2 sm:space-y-0 sm:space-x-4">
                        <img
                          src={video.snippet.thumbnails.medium.url}
                          alt={video.snippet.title}
                          className="w-full sm:w-48 rounded-lg object-cover"
                        />
                        {/* Metadata */}
                        <div className="flex-1 text-white text-sm sm:text-base space-y-1">
                          <h3 className="font-semibold text-lg sm:text-xl">
                            {video.snippet.title}
                          </h3>
                          <p className="text-gray-400">
                            Channel: {video.snippet.channelTitle}
                          </p>
                          <p className="text-gray-400">
                            Views: {video.statistics.viewCount.toLocaleString()}{" "}
                            | Likes:{" "}
                            {video.statistics.likeCount?.toLocaleString() ||
                              "N/A"}
                          </p>
                          <p className="text-gray-400">
                            Published:{" "}
                            {new Date(
                              video.snippet.publishedAt
                            ).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      {/* Video Summary */}
                      {summary && (
                        <div className="prose prose-invert max-w-none text-sm sm:text-base leading-relaxed">
                          <ReactMarkdown
                            components={MarkdownComponents}
                            remarkPlugins={[remarkGfm]}>
                            {summary}
                          </ReactMarkdown>
                        </div>
                      )}
                    </motion.div>
                  )}
                </div>
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default SmartChatApp;

import axios from "axios";
const key = import.meta.env.VITE_YOUTUBE_API_KEY;

export default axios.create({
  baseURL: "https://www.googleapis.com/youtube/v3",
  params: {
    part: "snippet",
    maxResults: 100,
    key: key,
  },
});

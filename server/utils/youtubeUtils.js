import axios from "axios";
import { YoutubeTranscript } from "youtube-transcript";

export const fetchYoutubeTranscript = async (youtubeUrl) => {
  try {
    const transcript = await YoutubeTranscript.fetchTranscript(youtubeUrl);

    if (!transcript || transcript.length === 0) {
      throw new Error("Transcript not found or is disabled for this video.");
    }

    const transcriptText = transcript.map((t) => t.text).join(" ");

    return transcriptText;
  } catch (error) {
    console.error("Error fetching YouTube transcript:", error.message);
    throw error;
  }
};

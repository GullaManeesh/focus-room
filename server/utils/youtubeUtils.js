import { YoutubeTranscript } from "youtube-transcript";

export const extractVideoId = (url) => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
};

export const getYouTubeTranscript = async (url) => {
  try {
    const videoId = extractVideoId(url);
    if (!videoId) throw new Error("Invalid videoId");

    console.log(`Fetching transcript for video ID: ${videoId}`);

    const transcriptArray = await YoutubeTranscript.fetchTranscript(videoId);

    if (!transcriptArray || transcriptArray.length === 0) {
      throw new Error("Transcript is empty or not available");
    }

    console.log(
      `Successfully fetched ${transcriptArray.length} transcript items`
    );
    return transcriptArray;
  } catch (err) {
    console.error("Transcript error details:", {
      message: err.message,
      videoId: extractVideoId(url),
      error: err,
    });
    throw new Error("Unable to fetch transcript: " + err.message);
  }
};

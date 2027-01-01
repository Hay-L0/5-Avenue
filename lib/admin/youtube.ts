const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

export type ParsedYouTubeVideo = {
  id: string;
  watchUrl: string;
  embedUrl: string;
  thumbnailUrl: string;
};

/**
 * Extracts an 11-character YouTube video ID from standard YouTube URL formats
 * without making external network requests.
 */
export function extractYouTubeVideoId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
  let candidate: string | null = null;

  if (host === "youtu.be") {
    const firstSegment = parsed.pathname.split("/").filter(Boolean)[0] ?? "";
    candidate = firstSegment;
  } else if (
    host === "youtube.com" ||
    host === "m.youtube.com" ||
    host === "music.youtube.com" ||
    host === "youtube-nocookie.com"
  ) {
    if (parsed.pathname === "/watch") {
      candidate = parsed.searchParams.get("v");
    } else {
      const segments = parsed.pathname.split("/").filter(Boolean);
      const prefix = segments[0];
      if (
        prefix === "embed" ||
        prefix === "shorts" ||
        prefix === "live" ||
        prefix === "v"
      ) {
        candidate = segments[1] ?? null;
      }
    }
  }

  if (!candidate || !YOUTUBE_ID_PATTERN.test(candidate)) {
    return null;
  }

  return candidate;
}

export function parseYouTubeUrl(rawUrl: string): ParsedYouTubeVideo | null {
  const id = extractYouTubeVideoId(rawUrl);
  if (!id) return null;

  return {
    id,
    watchUrl: `https://www.youtube.com/watch?v=${id}`,
    embedUrl: `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`,
    thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
  };
}

/**
 * Drop MP4 files into /public/videos and map them here by "course/lesson".
 * Any lesson listed plays the real file; all others show the placeholder animation.
 *
 *   "cpp-dsa/binary-search": "/videos/binary-search.mp4",
 */
export const videoSources: Record<string, string> = {
  "cpp-dsa/binary-search": "/videos/binary-search.mp4",
  "cpp-dsa/pseudocode": "/videos/pseudocode.mp4",
  "cpp-dsa/arrays-strings": "/videos/arrays-strings.mp4",
  "cpp-dsa/time-complexity": "/videos/time-complexity.mp4",
  "cpp-dsa/space-complexity": "/videos/space-complexity.mp4",
  "cpp-dsa/sorting": "/videos/sorting.mp4",
  "under-the-hood/concert-seat": "/videos/concert-seat.mp4",
  "under-the-hood/cricket-score": "/videos/cricket-score.mp4",
  "cpp-dsa/big-o": "/videos/big-o.mp4",
};

// WebVTT tracks use the same lesson keys as videoSources.
export const captionSources: Record<string, string> = {};

/**
 * Upload limits. In production these are read from environment variables so
 * they can change without a deploy; the demo uses the same defaults.
 */
export const uploadLimits = {
  image: { maxBytes: 10 * 1024 * 1024, types: ["image/jpeg", "image/png", "image/webp"], maxCount: 10 },
  video: { maxBytes: 300 * 1024 * 1024, maxSeconds: 180, types: ["video/mp4", "video/quicktime", "video/webm"] },
  document: {
    maxBytes: 25 * 1024 * 1024,
    types: [
      "application/pdf",
      "application/vnd.ms-powerpoint",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    ],
  },
} as const

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

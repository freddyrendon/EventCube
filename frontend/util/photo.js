// Mirrors the server's photo rules (Event::PHOTO_TYPES / PHOTO_MAX_BYTES) so a bad file is
// caught before uploading it. The server still checks the actual file content.
export const PHOTO_HINT = "JPEG, PNG, WebP or GIF, up to 5 MB.";
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_BYTES = 5 * 1024 * 1024;

export function photoProblem(file) {
  if (!TYPES.includes(file.type)) return "Photo must be a JPEG, PNG, WebP or GIF image";
  if (file.size > MAX_BYTES) return "Photo must be 5 MB or smaller";
  return null;
}

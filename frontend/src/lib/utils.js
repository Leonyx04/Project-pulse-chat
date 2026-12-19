export const MAX_IMAGE_MB = 5;

export function readImageFile(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Choose an image file"));
      return;
    }
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
      reject(new Error(`Images must be under ${MAX_IMAGE_MB} MB`));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read that file"));
    reader.readAsDataURL(file);
  });
}

export const formatMessageTime = (date) =>
  new Date(date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

const startOfDay = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

export function formatDayLabel(date) {
  const diffDays = Math.round((startOfDay(new Date()) - startOfDay(date)) / 86400000);
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return new Date(date).toLocaleDateString([], {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

export const isSameDay = (a, b) => startOfDay(a) === startOfDay(b);

export const formatMemberSince = (date) =>
  new Date(date).toLocaleDateString([], { year: "numeric", month: "long", day: "numeric" });

export const themeLabel = (theme) =>
  theme.charAt(0).toUpperCase() + theme.slice(1).replace("-", " ");

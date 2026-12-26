const isVercel =
  typeof window !== "undefined" &&
  window.location.hostname.endsWith("vercel.app");

export const API_URL =
  import.meta.env.VITE_API_URL ||
  (isVercel ? "" : "https://ecommerce-ad0t.onrender.com");

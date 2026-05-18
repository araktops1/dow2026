export type Platform =
  | "youtube"
  | "instagram"
  | "facebook"
  | "tiktok"
  | "twitter"
  | "snapchat"
  | "reddit"
  | "vimeo"
  | "twitch"
  | "linkedin"
  | "pinterest"
  | "dailymotion"
  | "soundcloud"
  | "tumblr"
  | "mixcloud"
  | "bilibili"
  | "spotify"
  | "telegram"
  | "unknown";

export interface PlatformInfo {
  id: Platform;
  name: string;
  color: string;
  bg: string;
}

const PLATFORM_MAP: Record<string, Platform> = {
  "youtube.com": "youtube",
  "youtu.be": "youtube",
  "instagram.com": "instagram",
  "instagr.am": "instagram",
  "facebook.com": "facebook",
  "fb.com": "facebook",
  "fb.watch": "facebook",
  "tiktok.com": "tiktok",
  "vm.tiktok.com": "tiktok",
  "twitter.com": "twitter",
  "x.com": "twitter",
  "t.co": "twitter",
  "snapchat.com": "snapchat",
  "snap.com": "snapchat",
  "reddit.com": "reddit",
  "redd.it": "reddit",
  "vimeo.com": "vimeo",
  "twitch.tv": "twitch",
  "clips.twitch.tv": "twitch",
  "linkedin.com": "linkedin",
  "pinterest.com": "pinterest",
  "pin.it": "pinterest",
  "dailymotion.com": "dailymotion",
  "dai.ly": "dailymotion",
  "soundcloud.com": "soundcloud",
  "tumblr.com": "tumblr",
  "mixcloud.com": "mixcloud",
  "bilibili.com": "bilibili",
  "b23.tv": "bilibili",
  "spotify.com": "spotify",
  "open.spotify.com": "spotify",
  "t.me": "telegram",
  "telegram.me": "telegram",
};

export const PLATFORM_INFO: Record<Platform, PlatformInfo> = {
  youtube: { id: "youtube", name: "يوتيوب", color: "#FF0000", bg: "#FF000015" },
  instagram: { id: "instagram", name: "إنستقرام", color: "#E1306C", bg: "#E1306C15" },
  facebook: { id: "facebook", name: "فيسبوك", color: "#1877F2", bg: "#1877F215" },
  tiktok: { id: "tiktok", name: "تيك توك", color: "#010101", bg: "#69C9D015" },
  twitter: { id: "twitter", name: "X (تويتر)", color: "#000000", bg: "#00000015" },
  snapchat: { id: "snapchat", name: "سناب شات", color: "#FFFC00", bg: "#FFFC0015" },
  reddit: { id: "reddit", name: "ريديت", color: "#FF4500", bg: "#FF450015" },
  vimeo: { id: "vimeo", name: "فيميو", color: "#1AB7EA", bg: "#1AB7EA15" },
  twitch: { id: "twitch", name: "تويتش", color: "#9146FF", bg: "#9146FF15" },
  linkedin: { id: "linkedin", name: "لينكدإن", color: "#0A66C2", bg: "#0A66C215" },
  pinterest: { id: "pinterest", name: "بنترست", color: "#E60023", bg: "#E6002315" },
  dailymotion: { id: "dailymotion", name: "ديلي موشن", color: "#0066DC", bg: "#0066DC15" },
  soundcloud: { id: "soundcloud", name: "ساوند كلاود", color: "#FF5500", bg: "#FF550015" },
  tumblr: { id: "tumblr", name: "تامبلر", color: "#35465C", bg: "#35465C15" },
  mixcloud: { id: "mixcloud", name: "ميكسكلاود", color: "#52AAD8", bg: "#52AAD815" },
  bilibili: { id: "bilibili", name: "بيلي بيلي", color: "#00A1D6", bg: "#00A1D615" },
  spotify: { id: "spotify", name: "سبوتيفاي", color: "#1DB954", bg: "#1DB95415" },
  telegram: { id: "telegram", name: "تيليجرام", color: "#2AABEE", bg: "#2AABEE15" },
  unknown: { id: "unknown", name: "غير معروف", color: "#6B7280", bg: "#6B728015" },
};

export function detectPlatform(url: string): Platform {
  try {
    const u = new URL(url);
    const hostname = u.hostname.replace(/^www\./, "").toLowerCase();
    return PLATFORM_MAP[hostname] ?? "unknown";
  } catch {
    return "unknown";
  }
}

export function isValidUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

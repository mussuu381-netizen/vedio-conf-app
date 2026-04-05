import AgoraRTC from "agora-rtc-sdk-ng";

export const AGORA_APP_ID = import.meta.env.VITE_AGORA_APP_ID || "";
export const SERVER_URL = import.meta.env.VITE_SERVER_URL || "http://localhost:5000";

// Standard agora client configuration
export const rtcClient = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });

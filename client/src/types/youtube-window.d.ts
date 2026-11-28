// Глобалните обекти, които YouTube IFrame API добавя към window.
// Самият клас YT.Player идва от пакета @types/youtube.
export {};

declare global {
  interface Window {
    YT?: typeof YT;
    onYouTubeIframeAPIReady?: () => void;
  }
}

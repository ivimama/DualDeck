// ════════════════════════════════════════════════════════════════
//  Зарежда YouTube IFrame Player API (https://www.youtube.com/iframe_api)
//  ВЕДНЪЖ за цялото приложение. Това не е HTTP заявка за данни,
//  а <script>, който добавя обекта window.YT – затова не е през React Query.
// ════════════════════════════════════════════════════════════════
import { useEffect, useState } from 'react';

let apiPromise: Promise<void> | null = null;

function loadYouTubeIframeApi(): Promise<void> {
  if (window.YT?.Player) return Promise.resolve();
  if (apiPromise) return apiPromise;

  apiPromise = new Promise<void>((resolve, reject) => {
    const previousCallback = window.onYouTubeIframeAPIReady;
    // YouTube вика тази глобална функция, когато API-то е готово
    window.onYouTubeIframeAPIReady = () => {
      previousCallback?.();
      resolve();
    };

    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    script.onerror = () => {
      apiPromise = null;
      reject(
        new Error(
          'YouTube плейърът не се зареди. Провери интернет връзката и дали ad-blocker не спира youtube.com.',
        ),
      );
    };
    document.head.appendChild(script);
  });

  return apiPromise;
}

export function useYouTubeIframeApi() {
  const [ready, setReady] = useState(() => Boolean(window.YT?.Player));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (ready) return;
    let active = true;
    loadYouTubeIframeApi()
      .then(() => active && setReady(true))
      .catch((e: Error) => active && setError(e.message));
    return () => {
      active = false;
    };
  }, [ready]);

  return { ready, error };
}

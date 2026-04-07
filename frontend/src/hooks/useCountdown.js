import { useEffect, useMemo, useRef, useState } from 'react';

export default function useCountdown(initialSeconds = 0, onExpire = null) {
  const [secondsLeft, setSecondsLeft] = useState(Math.max(0, initialSeconds));
  const firedRef = useRef(false);

  useEffect(() => {
    setSecondsLeft(Math.max(0, initialSeconds));
    firedRef.current = false;
  }, [initialSeconds]);

  useEffect(() => {
    if (secondsLeft <= 0) {
      if (onExpire && !firedRef.current) {
        firedRef.current = true;
        onExpire();
      }
      return undefined;
    }

    const id = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(id);
  }, [secondsLeft, onExpire]);

  const parts = useMemo(() => {
    const minutes = Math.floor(secondsLeft / 60);
    const seconds = secondsLeft % 60;
    return { minutes, seconds };
  }, [secondsLeft]);

  return { secondsLeft, ...parts };
}

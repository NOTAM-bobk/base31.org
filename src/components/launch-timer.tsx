import { useEffect, useState } from "react";
import { formatLaunchElapsed, LAUNCHED_AT_MS } from "@/lib/launch-time";

export function LaunchTimer() {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <span className="tabular-nums" suppressHydrationWarning>
      {formatLaunchElapsed(now - LAUNCHED_AT_MS)}
    </span>
  );
}

export default LaunchTimer;

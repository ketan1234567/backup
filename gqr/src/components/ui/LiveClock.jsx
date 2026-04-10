import { useEffect, useState } from "react";

export default function LiveClock() {

  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <p className="text-5xl md:text-6xl font-mono font-bold text-white tracking-widest ledclass">
      {time.toLocaleTimeString()}
    </p>
  );
}
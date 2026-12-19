import { useState, useLayoutEffect } from "react";
import { Sun, MoonStar, SunMoon } from "lucide-react";
import "./sky.css";
type Mode = "auto" | "day" | "night";
function current(mode: Mode) {
  const hour = new Date().getHours();
  return mode === "night" || (mode === "auto" && (hour >= 19 || hour < 6));
}
export function useSky() {
  const [mode, set] = useState<Mode>(() => {
    const stored = localStorage.getItem("pudding-sky");
    return stored === "day" || stored === "night" ? stored : "auto";
  });
  useLayoutEffect(() => {
    const apply = () => {
      const dark = current(mode);
      document.documentElement.dataset.sky = dark ? "night" : "day";
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", dark ? "#101a30" : "#fcf8ef");
    };
    apply();
    const timer = setInterval(apply, 30000);
    document.addEventListener("visibilitychange", apply);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", apply);
    };
  }, [mode]);
  return (
    <section className="skySettings">
      <b>昼夜主题</b>
      <div>
        {(["auto", "day", "night"] as const).map((m, i) => {
          const Icon = [SunMoon, Sun, MoonStar][i];
          return (
            <button
              key={m}
              aria-pressed={mode === m}
              onClick={() => {
                set(m);
                try {
                  localStorage.setItem("pudding-sky", m);
                } catch {
                  alert("主题仅本次生效");
                }
              }}
            >
              <Icon size={16} />
              {["自动", "白天", "夜晚"][i]}
            </button>
          );
        })}
      </div>
      <small>自动模式按设备时间切换，19:00 至次日 06:00 为夜晚。</small>
    </section>
  );
}

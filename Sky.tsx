import { useState, useLayoutEffect } from "react";
import { Sun, MoonStar, SunMoon } from "lucide-react";
import "./sky.css";
type Mode = "auto" | "day" | "night";
export function useSky() {
  const [mode, set] = useState<Mode>(() => {
    const stored = localStorage.getItem("pudding-sky");
    return stored === "day" || stored === "night" ? stored : "auto";
  });
  useLayoutEffect(() => {
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = mode === "night" || (mode === "auto" && system.matches);
      document.documentElement.dataset.sky = dark ? "night" : "day";
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", dark ? "#101a30" : "#fcf8ef");
    };
    apply();
    system.addEventListener("change", apply);
    document.addEventListener("visibilitychange", apply);
    return () => {
      system.removeEventListener("change", apply);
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
              {["随系统", "白天", "夜晚"][i]}
            </button>
          );
        })}
      </div>
      <small>选择「随系统」后，布丁会跟着设备的浅色和深色模式切换。</small>
    </section>
  );
}

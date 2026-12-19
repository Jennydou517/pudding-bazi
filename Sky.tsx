import { useState, useLayoutEffect } from "react";
import { Sun, MoonStar } from "lucide-react";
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
        {(["day", "night"] as const).map((m, i) => {
          const Icon = [Sun, MoonStar][i];
          return (
            <button
              key={m}
              aria-pressed={mode === m}
              onClick={() => {
                const next = mode === m ? "auto" : m;
                set(next);
                try {
                  localStorage.setItem("pudding-sky", next);
                } catch {
                  alert("主题仅本次生效");
                }
              }}
            >
              <Icon size={16} />
              {["白天", "黑夜"][i]}
            </button>
          );
        })}
      </div>
      <small aria-live="polite">
        {mode === "auto"
          ? "正在跟随系统外观"
          : "再点一次已选主题，恢复跟随系统。"}
      </small>
    </section>
  );
}

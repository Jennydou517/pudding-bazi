import { useState } from "react";
import cat from "./cat.svg?raw";
import "./companion.css";

const festive: Record<string, string[]> = {
  "01-01": ["✦", "新年快乐！今年的第一颗星星归你。"],
  "02-14": ["♥", "给你一颗小爱心。今天也记得偏爱自己。"],
  "05-20": ["♥", "我把喜欢藏在帽子上了，找到了吗？"],
  "10-31": ["🎃", "不给鱼干就捣蛋！"],
  "12-24": ["🔔", "平安夜，听见我帽子上的铃铛了吗？"],
  "12-25": ["🎄", "圣诞快乐！我从袜子里探个头。"],
  "12-31": ["✧", "陪你把今年最后一页翻过去。"],
};
const moods = ["开心", "平静", "疲惫", "难过", "烦躁"];
const replies = [
  "好消息分我一半，我替你呼噜两声！",
  "就这样慢慢待一会儿吧。",
  "今天辛苦啦，靠着我的尾巴歇会儿。",
  "我把爪子放在你手心，想说多少都行。",
  "先陪我慢慢呼一口气，晚点再处理也行。",
];
type Note = { text: string; mood: number };
const key = "pudding-cat-notes";
function memories(): Note[] {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(data)
      ? data
          .filter(
            (x) =>
              typeof x?.text === "string" &&
              Number.isInteger(x.mood) &&
              moods[x.mood],
          )
          .slice(0, 5)
      : [];
  } catch {
    return [];
  }
}
export function Companion({
  day,
  birthday,
  hidden,
  message,
  draw,
}: {
  day: string;
  birthday?: string;
  hidden: boolean;
  message: string;
  draw: () => void;
}) {
  const [notes, setNotes] = useState(memories),
    [text, setText] = useState(""),
    [mood, setMood] = useState(notes[0]?.mood ?? 1),
    [open, setOpen] = useState(false),
    [line, say] = useState(""),
    [error, fail] = useState(false);
  const festival =
    birthday?.slice(5) === day.slice(5)
      ? ["🎂", "生日快乐！许个愿，我来替你看着蜡烛。"]
      : festive[day.slice(5)];
  const pin =
    festival?.[0] ||
    (mood === 1
      ? new Date().getHours() < 6 || new Date().getHours() >= 19
        ? "☾"
        : "☀"
      : ["🌼", "✦", "☁", "♥", "🍃"][mood]);
  function save(next: Note[]) {
    try {
      if (next.length) localStorage.setItem(key, JSON.stringify(next));
      else localStorage.removeItem(key);
      setNotes(next);
      fail(false);
      return true;
    } catch {
      fail(true);
      return false;
    }
  }
  function pet(a: string, b: string) {
    say(line === a ? b : a);
  }
  return (
    <>
      <button
        className="hero friend"
        aria-label="和布丁聊天"
        title="摸摸帽子、脸颊、爪子和尾巴，点水晶球抽签"
        onClick={(e) => {
          if (!e.detail) {
            say("今天想和我聊点什么？");
            return setOpen(!open);
          }
          const r = e.currentTarget
            .querySelector("svg")!
            .getBoundingClientRect();
          const x = ((e.clientX - r.left) * 360) / r.width,
            y = ((e.clientY - r.top) * 222) / r.height;
          if (Math.hypot(x - 180, y - 178) < 31) return draw();
          if (x > 254 && y > 115)
            return pet(
              "尾巴借你当围巾，只借一分钟。",
              "嘘，尾巴尖在接收星星的消息。",
            );
          if (y < 100)
            return pet(
              festival?.[1] || "帽檐底下藏着一颗星，送你啦。",
              "轻一点，星星要掉出来了！",
            );
          if (y > 164) return pet("啪！击掌成功。", "肉垫盖章，今天也算数。");
          pet(
            x < 180 ? "呼噜噜……左边再挠两下。" : "右边也要！别偏心。",
            "再摸一会儿，我就要睡着啦。",
          );
        }}
      >
        <span dangerouslySetInnerHTML={{ __html: cat }} />
        <span className="pin" aria-hidden="true">
          {pin}
        </span>
      </button>
      {(!hidden || line) && (
        <button
          className="bubble"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <span>布丁说</span>
          <span className="meow" aria-live="polite">
            {line || festival?.[1] || message}
          </span>{" "}
          ›
        </button>
      )}

      {open && (
        <form
          className="whispers"
          onSubmit={(e) => {
            e.preventDefault();
            const s = text.trim();
            if (!s) return;
            const recurring = [
              [/考试|作业|复习/, "上次你也提到了学习。这次想先攻克哪一小块？"],
              [
                /睡不着|失眠/,
                "还记得上回你说没睡好。今晚要不要把挂心的事写下来？",
              ],
              [
                /想念|想他|想她/,
                "上回也听你聊起想念。今天是什么让你又想起这件事？",
              ],
            ] as const;
            const remembered = recurring.find(
              ([re]) => re.test(s) && notes.some((n) => re.test(n.text)),
            );
            const reply = remembered
              ? remembered[1]
              : /考试|作业|复习/.test(s)
                ? "先挑一道会做的题热热身，我帮你守着书桌。"
                : /睡不着|失眠/.test(s)
                  ? "把惦记的事留在这里，今晚我替你看着。"
                  : /想念|想他|想她/.test(s)
                    ? "想念可以先说给我听，不用马上决定要不要联系。"
                    : replies[mood];
            if (save([{ text: s, mood }, ...notes].slice(0, 5))) {
              say(reply);
              setText("");
            }
          }}
        >
          {notes.length > 0 && (
            <details>
              <summary>
                我记得你说过「{notes[0].text.slice(0, 18)}
                {notes[0].text.length > 18 ? "…" : ""}」
              </summary>
              {notes.map((n, i) => (
                <p key={i}>
                  {moods[n.mood]} · {n.text}
                </p>
              ))}
              <button
                type="button"
                onClick={() => {
                  if (save([])) {
                    say("");
                    setMood(1);
                  }
                }}
              >
                忘掉这些话
              </button>
            </details>
          )}
          <div>
            {moods.map((m, i) => (
              <button
                type="button"
                key={m}
                aria-pressed={i === mood}
                onClick={() => {
                  setMood(i);
                  say(replies[i]);
                }}
              >
                {m}
              </button>
            ))}
          </div>
          <input
            aria-label="说给布丁听"
            placeholder="今天想告诉我什么？"
            maxLength={120}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button disabled={!text.trim()}>说给布丁听</button>
          <small>仅在此浏览器记住最近 5 条，按心情和关键词回应。</small>
          {error && <p role="alert">浏览器无法更新记忆，请检查存储权限。</p>}
        </form>
      )}
    </>
  );
}

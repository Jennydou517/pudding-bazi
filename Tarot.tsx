import { useState } from "react";
import {
  Feather,
  WandSparkles,
  MoonStar,
  Flower2,
  Crown,
  KeyRound,
  Heart,
  Compass,
  Flame,
  Lightbulb,
  Orbit,
  Scale,
  Hourglass,
  Leaf,
  Amphora,
  Link,
  TowerControl,
  Star,
  Moon,
  Sun,
  Bell,
  Globe2,
  Wand,
  Wine,
  Sword,
  Coins,
  Cat,
  Bird,
  Gem,
} from "lucide-react";
import { deck, historyList, shuffle, type Reading } from "./deck";
const symbols = [
  Feather,
  WandSparkles,
  MoonStar,
  Flower2,
  Crown,
  KeyRound,
  Heart,
  Compass,
  Flame,
  Lightbulb,
  Orbit,
  Scale,
  Hourglass,
  Leaf,
  Amphora,
  Link,
  TowerControl,
  Star,
  Moon,
  Sun,
  Bell,
  Globe2,
];
function Face({ id, rev }: { id: number; rev: boolean }) {
  const suit = Math.floor((id - 22) / 14),
    rank = ((id - 22) % 14) + 1;
  const Sign = [Wand, Wine, Sword, Coins][suit] || Star;
  const Center = symbols[id] || [Cat, Bird, Gem, Crown][rank - 11] || Sign;
  const total = id < 22 ? 0 : rank <= 10 ? rank : 1;
  const ink = ["#824233", "#24566b", "#415171", "#426252"][suit] || "#1e3256";
  return (
    <svg
      className="face"
      role="img"
      aria-label={deck[id].name}
      viewBox="0 0 120 194"
      style={{ transform: rev ? "rotate(180deg)" : "none" }}
    >
      <rect width="120" height="194" rx="10" fill={ink} />
      <g fill="none" stroke="#ebcb8e" strokeWidth=".8">
        <rect x="5" y="5" width="110" height="184" rx="7" />
        <path d="M11 159V62a49 49 0 0 1 98 0v97zM12 166H108M20 173h17m46 0h17" />
        <circle cx="60" cy="91" r="44" strokeDasharray="1 4" />
        <circle cx="60" cy="91" r="36" opacity=".45" />
        {Array.from({ length: 24 }, (_, i) => (
          <path
            key={i}
            transform={"rotate(" + i * 15 + " 60 91)"}
            d={"M60 51v" + (i % 2 ? 4 : 9)}
          />
        ))}
        <path d="M11 143Q29 129 56 146T109 139V159H11Z" fill="#efcd8526" />
        <path d="M11 151Q55 124 109 155M11 155Q68 135 109 149" />
      </g>
      <g fill="#ffe3a6" textAnchor="middle" fontSize="12">
        <text x="60" y="34">
          {id < 22 ? "✧ " + id + " ✧" : deck[id].name.slice(2)}
        </text>
        <text x="60" y="180">
          {deck[id].theme}
        </text>
        {[
          [16, 17],
          [104, 17],
          [32, 48],
          [88, 48],
          [60, 152],
        ].map(([x, y], i) => (
          <text key={i} x={x} y={y}>
            ✦
          </text>
        ))}
      </g>
      {id < 22 || rank > 10 || rank === 1 ? (
        <Center
          x="36"
          y="67"
          width="48"
          height="48"
          color="#ffe8b0"
          strokeWidth={1.1}
        />
      ) : (
        Array.from({ length: total }, (_, i) => {
          const theta = (i * 2 * Math.PI) / total - Math.PI / 2,
            r = total < 5 ? 19 : 29;
          return (
            <Sign
              key={i}
              x={51 + Math.cos(theta) * r}
              y={82 + Math.sin(theta) * r}
              width="18"
              height="18"
              color="#ffe3ad"
            />
          );
        })
      )}
      {rank > 10 && (
        <Sign x="50" y="121" width="20" height="20" color="#ffe3ad" />
      )}
    </svg>
  );
}
function Result({ reading: r }: { reading: Reading }) {
  return (
    <div className="result">
      {r.question && <p>「{r.question}」</p>}
      <div className="dealt">
        {r.cards.map(({ id, rev }, i) => (
          <div key={id}>
            <small>
              {r.cards.length === 1
                ? "此刻的提示"
                : ["现状", "阻碍", "建议"][i]}
            </small>
            <Face id={id} rev={rev} />
            <b>{deck[id].name}</b>
            <small>{rev ? "逆位" : "正位"}</small>
          </div>
        ))}
      </div>
      {r.cards.map(({ id, rev }, i) => (
        <article key={id}>
          <b>
            {r.cards.length === 3
              ? ["你所处的位置", "值得留意的阻碍", "可以尝试的一步"][i]
              : deck[id].name}{" "}
            · {deck[id].theme}
          </b>
          <p>{rev ? deck[id].down : deck[id].up}</p>
          {i === 1 && (
            <small>
              想一想，对「{deck[id].theme}」的执着或回避，有没有让你停在原地？
            </small>
          )}
        </article>
      ))}
    </div>
  );
}
export function Tarot({ today }: { today: string }) {
  const [history, H] = useState(historyList),
    [question, Q] = useState(""),
    [count, C] = useState(1),
    [pack, P] = useState<Reading["cards"]>([]),
    [picks, S] = useState<number[]>([]),
    [result, R] = useState<Reading | null>(null);
  function persist(a: Reading[]) {
    try {
      localStorage.setItem("pudding1tarot", JSON.stringify(a));
      H(a);
    } catch {
      alert("本机空间不足，记录未保存。");
    }
  }
  function reset() {
    P([]);
    S([]);
    R(null);
    Q("");
  }
  function reveal() {
    const r = {
      date: today,
      question: question.trim(),
      cards: picks.map((n) => pack[n]),
    };
    persist([r, ...history].slice(0, 100));
    R(r);
    P([]);
    S([]);
    window.scrollTo(0, 0);
  }
  return (
    <>
      <div className="tarotHeading">
        ✧　
        {result
          ? "布丁的解牌"
          : pack.length
            ? "凭直觉选牌"
            : "静下心，想一个问题"}
        　✧
      </div>
      {!result && !pack.length && (
        <>
          <div className="fan" aria-hidden="true">
            {[-26, -13, 0, 13, 26].map((a, i) => (
              <div
                key={i}
                className="back"
                style={{ transform: "rotate(" + a + "deg)" }}
              >
                <MoonStar />
              </div>
            ))}
          </div>
          <section>
            <div className="periods">
              {[1, 3].map((n) => (
                <button key={n} aria-pressed={count === n} onClick={() => C(n)}>
                  {n === 1 ? "单张指引" : "三张牌阵"}
                </button>
              ))}
            </div>
            <p>
              {count === 1
                ? "抽一张牌，给眼前的选择换个视角。"
                : "依次看现状、阻碍和建议。"}
            </p>
            <textarea
              aria-label="占卜问题"
              placeholder="可选填，例如「如何准备下次面试？」"
              value={question}
              maxLength={120}
              onChange={(e) => Q(e.target.value)}
            />
            <small>78 张牌 · 含正逆位 · 问题和结果仅存本机</small>
            <button className="primary" onClick={() => P(shuffle())}>
              洗牌
            </button>
          </section>
        </>
      )}
      {pack.length > 0 && (
        <section>
          <div className="row">
            <b>
              已选 {picks.length} / {count}
            </b>
            <button onClick={reset}>取消</button>
          </div>
          <small>从洗好的整副牌中选取，点已选的牌可取消。</small>
          <div className="stack">
            {pack.map((_, n) => (
              <button
                key={n}
                aria-label={"第" + (n + 1) + "张"}
                aria-pressed={picks.includes(n)}
                className="back"
                onClick={() =>
                  S(
                    picks.includes(n)
                      ? picks.filter((x) => x !== n)
                      : picks.length < count
                        ? [...picks, n]
                        : picks,
                  )
                }
              >
                {picks.includes(n) ? (
                  picks.indexOf(n) + 1
                ) : (
                  <MoonStar size={17} />
                )}
              </button>
            ))}
          </div>
          <button
            className="primary"
            disabled={picks.length !== count}
            onClick={reveal}
          >
            翻开牌面
          </button>
        </section>
      )}
      {result && (
        <section>
          <Result reading={result} />
          <button className="primary" onClick={reset}>
            再占一次
          </button>
        </section>
      )}
      <h2>占卜手记</h2>
      <small>
        本机保留最近 100 次。塔罗由随机抽牌产生，仅供娱乐和自我探索。
      </small>
      {history.map((r, i) => (
        <details className="savedDraw" key={JSON.stringify(r) + i}>
          <summary>
            {r.date}　
            {r.question || r.cards.map((x) => deck[x.id].name).join(" · ")}
          </summary>
          <Result reading={r} />
          <button
            onClick={() => {
              if (confirm("删除这次占卜记录？")) {
                persist(history.filter((_, j) => i !== j));
                if (r === result) reset();
              }
            }}
          >
            删除记录
          </button>
        </details>
      ))}
    </>
  );
}

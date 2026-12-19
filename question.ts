import { resolve } from "./gua.ts";

const kinds: [RegExp, number][] = [
  [/找回|丢了|掉哪|找不到|遗失|失物|弄丢|落在哪/, 6],
  [/面试|求职|录用|入职|跳槽|升职|辞职|实习|offer|工作机会/i, 3],
  [/考试|考研|上岸|学业|成绩|录取|挂科|考过|能考|考上|复习|答辩|考公|笔试/, 2],
  [
    /复合|分手|脱单|暗恋|表白|恋爱|感情|前任|婚姻|桃花|结婚|喜欢我|爱我|想我|暧昧/,
    1,
  ],
  [/退款|回款|还钱|欠款|投资|财运|赚钱|开销|开支|理财|涨薪|破财/, 4],
  [
    /出行|出门|启程|远行|出发|上路|行程|旅途|旅行|旅游|出游|去玩|回家|返程|赶车|转机|换乘|自驾|开车|坐车|飞机|航班|火车|高铁|地铁|堵车|晚点|赶得上|赶不上|路上|去.{1,12}(顺利|顺不顺|合适|安全吗)/,
    7,
  ],
  [/朋友|同事|室友|人际|吵架|和好|分歧|矛盾/, 5],
  [/他会|她会|对方|联系我|回消息|回我/, 1],
  [/工作|事业|加班|老板|项目/, 3],
];
export function classify(question: string, selected: number) {
  const q = question.replace(/\s/g, "");
  if (selected > 0) return selected;
  if (
    /出行|旅途|行程|出发|坐车|出门|路上/.test(q) &&
    /顺利|顺不顺|平安|安全|堵车|准点|晚点/.test(q)
  )
    return 7;
  return kinds.find(([test]) => test.test(q))?.[1] ?? 0;
}

// Interpretive prompts only. No transport, weather or live location data.
export function answer(question: string, topic: number, lines: number[]) {
  const q = question.replace(/\s/g, "");
  const a = resolve(lines).name,
    b = resolve(lines, true).name;
  const moving = lines.flatMap((x, i) => (x === 6 || x === 9 ? [i] : []));
  const phase = moving.length ? moving[0] : -1;
  const pause = (n: string) =>
    /讼|否|困|蹇|坎|遁|剥|大过|未济|屯|需|艮|蒙|小过|明夷|震为雷/.test(n);
  const slow = pause(a),
    later = pause(b);
  const when =
    q.match(
      /今天晚上|明天早上|明天上午|明天下午|明天晚上|明早|明晚|今晚|今天|明天|后天|这周末|周末|下周[一二三四五六日天]?|本周|这次|下个月|这个月|\d{1,2}月\d{1,2}[号日]/,
    )?.[0] || "这次";
  if (!q) return null;
  if (topic === 7) {
    const flight = /航班|飞机|机场|转机|登机/.test(q),
      train = /列车|火车|高铁|动车|赶车/.test(q),
      drive = /开车|自驾|堵车|高速/.test(q);
    const leg =
      phase < 0
        ? "原定路线"
        : phase <= 1
          ? "出发前的准备"
          : phase <= 3
            ? "途中衔接"
            : "抵达后的安排";
    const how = flight
      ? "先核对航班动态、航站楼和登机口关闭时间，把安检排队也算进去。"
      : train
        ? "核对出发站和停止检票时间，换乘时把出站、进站的时间算进去。"
        : drive
          ? "出发前看实时路况和天气，提前选一条备用路线。"
          : phase >= 4
            ? "提前确认目的地的开放时间和最后一段接驳。"
            : phase >= 2
              ? "别把两段行程排得太紧，提前确认下一班车或备用路线。"
              : "出门前核对时间、路线和随身物品，给第一段路留点余量。";
    const trend =
      slow && later
        ? "一路都要留些余量，尤其别把时间卡得太紧"
        : slow
          ? "开头可能费点周折，理顺之后会比较顺"
          : later
            ? "起步较顺，后半程要给临时调整留空间"
            : "整体偏顺，按原计划走就好";
    const headline = /安全|平安|危险|事故|出事/.test(q)
      ? when +
        "出行是否安全，不能靠卦象判断。请以实际路况、天气预警和交通通知为准。"
      : /延误|晚点|取消|堵车|误点|赶得上|赶上|来得及|迟到|准时/.test(q)
        ? when +
          "能否准点要看实际交通信息。按卦意，" +
          (slow || later
            ? "时间安排宜宽松，最好预备替代方案。"
            : "可以先按原定时间规划，同时留出缓冲。")
        : /要不要|该不该|适不适合|适合.*吗|改期/.test(q)
          ? when +
            "是否出发，" +
            (slow || later
              ? "卦意偏向先确认条件，关键环节没落实就留个改期选项。"
              : "卦意偏向按计划准备，出发前再看实际情况。")
          : when + "的出行，按卦意看" + trend + "。";
    return {
      headline,
      detail:
        (phase < 0
          ? "静卦，重点是核实" + leg + "。"
          : "从下往上，最先动的是" +
            "初二三四五上"[phase] +
            "爻。把行程分成出发、途中和抵达三段，对应要留意的是" +
            leg +
            "。") + how,
    };
  }
  const stance =
    slow || later ? "先理清阻碍，再往前走" : "可以主动试一小步，看实际反馈";
  if (topic === 1 || topic === 5) {
    if (/复合|和好|挽回/.test(q))
      return {
        headline: "关于能否和好，卦意偏向" + stance + "。",
        detail:
          "先看上次分开的原因有没有改变，以及双方是否都愿意再谈。单方面的想念不能代表对方的决定。",
      };
    if (/联系|回我|回消息|找我|发消息|理我/.test(q))
      return {
        headline: /找我|联系我|回我|理我|给我发/.test(q)
          ? "卦象不能确定对方会不会主动联系你。"
          : "要不要主动联系，卦意偏向" + stance + "。",
        detail:
          "如果已经发过消息，先给对方回应的空间。看对方是否愿意接着聊，比猜具体几点回复更有用。",
      };
    if (/喜欢|爱我|想我|怎么看我|心意/.test(q))
      return {
        headline: "卦象读不出对方的心意。可以观察对方有没有持续主动靠近你。",
        detail: "比如是否主动约见、记得你提过的事，以及说好的事有没有做到。",
      };
  }
  if (topic === 2 && !/准备|复习|备考/.test(q))
    return {
      headline:
        "关于" +
        when +
        "的考试结果，卦意偏向" +
        stance +
        "，不能据此判定能否通过。",
      detail:
        "还没考就用最近三次模拟成绩对照目标线；考完了可以对照评分标准估分，最终以正式成绩为准。",
    };
  if (topic === 3 && /面试|offer|录用|应聘/i.test(q))
    return {
      headline: when + "的求职进展，卦意偏向" + stance + "。",
      detail: /准备|怎么表现/.test(q)
        ? "挑一个能证明岗位能力的经历，讲明遇到的问题、你的做法和结果。"
        : "是否录用要看正式通知。过了约定的反馈时间，可以礼貌问一次进度。",
    };
  if (topic === 4 && /还钱|退款|回款|欠款/.test(q))
    return {
      headline: "这笔钱何时能收回，要看对方实际处理进度。",
      detail: "核对约定日期和付款凭证，直接确认下一次处理时间。",
    };
  if (topic === 6)
    return {
      headline:
        "找东西可以先从" +
        (phase >= 2 ? "途中停留、拿出物品的地方" : "出门前整理东西的地方") +
        "查起。",
      detail:
        "回想最后一次确定它在手里的场景，按之后的路线依次排查。卦象无法定位物品。",
    };
  return null;
}

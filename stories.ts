import { scenes } from "./scenes.ts";
import { DateTime as D } from "luxon";
import { cycles, forecast, type Profile } from "./engine.ts";
export type Cycle = ReturnType<typeof cycles>[number];
export const topics = ["综合", "学业", "桃花", "财运", "出行", "情绪"];
const daily = [
  [],
  [
    [
      "先把书合上",
      "读到第三遍还觉得陌生？试着凭记忆写出三个关键词。哪个词想不起来，就只翻回那一页。",
    ],
    [
      "给难题换个入口",
      "卡在第一步时，试着从答案倒推需要哪些条件。能把题目重新讲清楚，也算有了进展。",
    ],
    [
      "找出那一步",
      "挑一道曾经改对的题，遮住答案重新做。把第一次犹豫的地方圈起来，下一轮复习就从这里开始。",
    ],
    [
      "给自己出一道题",
      "挑一个刚看懂的概念，想想老师会怎么把它变成一道选择题。最容易混淆的选项，往往最值得写下来。",
    ],
    [
      "把难点讲给别人听",
      "找个同学互讲一个难点。对方追问「为什么」的地方，正好能帮你看清自己还缺哪一环。",
    ],
    [
      "试一次有时限的挑战",
      "挑一组平时会跳过的题，给自己二十分钟。结束时先看解题路线，再看分数，留下一条下次能直接用的思路。",
    ],
  ],
  [
    [
      "别替对方写结局",
      "一条消息没回，脑子里可能已经演完了一整部剧。先放下手机去做自己的事，等对方真的说了什么再回应。",
    ],
    [
      "把猜测换成一句问话",
      "如果一句话让你不舒服，可以问「刚才那句话，你是怎么想的？」给对方解释的机会，也把自己的感受说清。",
    ],
    [
      "从一件小事聊起",
      "上次聊到的那场考试、那家新店，后来怎么样了？记得别人说过的小事，通常比想一个漂亮的开场白更自然。",
    ],
    [
      "让喜欢有个落点",
      "想夸一个人时，试着把「你好厉害」换成具体的细节。被认真看见的感觉，往往比一句泛泛的赞美更动人。",
    ],
    [
      "给邀约一个具体时间",
      "如果正想约人见面，可以说「周六下午要不要一起去逛书店？」给对方一个好回答的问题，也留出婉拒的余地。",
    ],
    [
      "聊点彼此都好奇的事",
      "见面时不妨问问「最近有什么让你一想到就开心的事？」听完也讲一个自己的故事，让话题来回走几轮。",
    ],
  ],
  [
    [
      "先退出结算页",
      "想买的东西如果明天恢复原价，你还会买吗？把它留在购物车里过一晚，给真正的需要一点时间。",
    ],
    [
      "算一算凑单的代价",
      "离满减还差一点时，比较一下加购前后实际要付的钱。为了省十块多花三十，布丁可不认这笔账。",
    ],
    [
      "找出悄悄续费的小项",
      "翻一遍上个月同一天的扣款记录。很久没用过的会员，可以先关掉下次续费，等真正需要时再开。",
    ],
    [
      "钱花在哪最值得",
      "回想最近三次小额消费，哪一笔在几天后仍让你开心？下一次想奖励自己时，可以把预算留给类似的体验。",
    ],
    [
      "把悬着的账结清",
      "退货、报销、朋友间的垫付，挑一笔确认进度。把凭证和预计到账时间放在一起，之后就不用反复翻聊天记录。",
    ],
    [
      "给心愿留一笔钱",
      "挑一件真正想做的事，先查清完整费用，再从可自由支配的钱里留出一小部分。今天只做计划，不急着付款。",
    ],
  ],
  [
    [
      "给换乘留条退路",
      "如果一路都要踩点，不妨少排一个目的地。提前查好错过这班车之后的路线，出门时心里更有底。",
    ],
    [
      "把碰头地点说具体",
      "同一座车站可能有好几个出口。发给同行的人一个出口编号和附近的店名，比一句「到门口见」更省事。",
    ],
    [
      "顺路也能省力气",
      "把要办的几件事在地图上串起来，先确认营业时间。需要折返的那一站，可以留到下次顺路时再去。",
    ],
    [
      "换一段回家的路",
      "如果天气和路况合适，挑一段光线好、行人多的路走走。给自己留十分钟，看看平时赶路时错过了什么。",
    ],
    [
      "给行程留一站惊喜",
      "选好一个真正想去的地方，再在附近找一家可以坐下歇脚的小店。留一段不用看表的时间给自己。",
    ],
    [
      "把想去的地方排进日历",
      "挑一个收藏很久的目的地，查好预约、天气和返程。只约定一个主要活动，剩下的时间可以随兴安排。",
    ],
  ],
  [
    [
      "允许自己慢一点",
      "如果连小事都觉得费力，先做一件能让身体舒服的事。喝水、吃点东西，或者在安静的地方坐一会儿。",
    ],
    [
      "别在气头上按发送",
      "把最想说的话先写进备忘录。等情绪缓下来，再留下一句描述事实的话和一个具体请求。",
    ],
    [
      "给挂念找个地方",
      "睡前把反复想到的事情写在纸上，每件事旁边只写下一步。今晚不用在脑子里把它们全部做完。",
    ],
    [
      "给今天起个名字",
      "挑一个比「还行」更具体的词，写下它出现的那个瞬间。你可能会发现，让自己放松的条件其实很简单。",
    ],
    [
      "把舒服的片刻留下来",
      "留意哪一个时刻让你不自觉地松了口气。记下当时在哪里、在做什么，好让下次疲惫时有个可选的办法。",
    ],
    [
      "分享一件小小的好事",
      "想起今天让你笑出来的瞬间，讲给一个愿意听的人。也问问对方今天过得怎么样，让这份轻松多停留一会儿。",
    ],
  ],
];
const monthly = [
  [],
  [
    "用一次不看答案的小测找出薄弱点。接下来只选两个知识点补，不急着换整套资料。",
    "把同一类错题放在一起，分两次重做。第二次还卡住的步骤，带去问老师或同学。",
    "试着用一张纸画出这段时间的知识框架。空着的地方，留作下一轮复习的起点。",
  ],
  [
    "留意聊完之后仍想继续联系的人。先从一个共同兴趣开始，给关系一点自然发展的空间。",
    "如果一直是你在安排见面，试着把下一次的选择交给对方，看看彼此喜欢的相处节奏。",
    "回想哪一次相处让你最自在。把那种感觉说给对方听，比试探对方的态度更直接。",
  ],
  [
    "把近期确定要付的账单排好，给临时聚会和小礼物单独留一点余量。",
    "核对一次预算。花得比预期快的那一类，接下来先试试按周分配。",
    "翻出一笔最满意和一笔最后悔的消费，给下个月定一条容易坚持的购物规则。",
  ],
  [
    "想安排短途出行，可以先看预约开放日和退改条件，暂时保留两套时间方案。",
    "把跑不同地方的任务按区域合并。最耗时间的那一趟，安排在不用赶下一场的日子。",
    "整理收藏夹里仍想去的地方。挑一个交通方便、预算合适的目的地，留给下次空闲。",
  ],
  [
    "记几天起床后的感受，顺手写下前一晚几点休息。先了解自己的节奏，再考虑调整。",
    "给日程留一个不用回复消息的晚上。试试独处、散步或聊聊天，看看哪种更能恢复精力。",
    "回看最近的手记，找出两次心情变好的共同点，把其中一件小事放进下个月的日程。",
  ],
];
const annual = [
  [],
  [
    "选一项最值得长期投入的能力，留一份能代表起点的练习。",
    "把学过的内容用进一个小项目，找人指出最难理解的部分。",
    "用限时练习或作品展示检验成果，把反复出现的问题集中解决。",
    "和年初的练习对照，标出现在已经能独立完成的部分。",
  ],
  [
    "从自己喜欢的活动认识新朋友，给慢热的关系多几次自然碰面的机会。",
    "一起安排一次需要双方商量的小活动，看看彼此怎么表达不同意见。",
    "把对联系频率和独处时间的期待说清，别让默认的习惯替你做决定。",
    "回想这一年哪段关系让你感到被尊重，给值得珍惜的人留出稳定的见面时间。",
  ],
  [
    "列出未来几个月的大笔必要开支，把容易漏掉的交通和材料费也算进去。",
    "做一次订阅和闲置物品盘点，留下真正常用的东西。",
    "对照年初的计划检查预算，给接下来的节日和聚会定个舒服的上限。",
    "把一整年的花费按用途整理，看看哪些习惯值得带进下一年。",
  ],
  [
    "先在熟悉的城市里试一次轻量出行，摸清自己舒服的行程密度。",
    "规划远行时，给天气变化准备一套室内方案，提前确认退改政策。",
    "如果有跨城安排，把车票、住宿和证件整理到同一份清单里。",
    "回想今年最轻松的一次旅行，记下让它顺利的三个细节。",
  ],
  [
    "试着固定一项容易坚持的休息习惯，观察它对精力的影响。",
    "留意连续社交后需要多久恢复，给自己预留相应的安静时间。",
    "任务挤在一起时，先划出不接受临时安排的时间段。",
    "挑几段今年的手记重读，记下困难时真正帮到自己的人和事。",
  ],
];
const more = [
  [],
  [
    [
      "只开一个窗口",
      "如果桌面上有六份讲义，先把五份关掉。留下一页，读完就写一句「这页到底想告诉我什么」。",
    ],
    [
      "把问题缩小一点",
      "与其对着整章发愁，先找第一个让你断了思路的词。弄清它的意思，再读前后两句。",
    ],
    [
      "把两道错题放在一起",
      "找出两道错因相近的题，把容易忽略的条件分别圈出来。下次读题时，先找那个信号。",
    ],
    [
      "换次序试试看",
      "把熟悉的练习顺序打乱，交替做两种题型。看看自己是真会判断，还是记住了上一题的套路。",
    ],
    [
      "试着给答案挑刺",
      "选一个你很有把握的结论，改掉题目里的一个条件。还能成立吗？找到反例也是学习成果。",
    ],
    [
      "给未来的自己留张小抄",
      "把一整章压缩成一张卡片，只写关键词、一个例子和最容易掉的坑。隔天拿它试讲一次。",
    ],
  ],
  [
    [
      "先给自己一个晚上",
      "对方说得含糊时，不必连发几条消息把意思问到底。先去完成自己的计划，需要确认的事明天也能问。",
    ],
    [
      "别拿自己和照片比较",
      "看到别人的甜蜜日常，先想想你真正羡慕的是陪伴、被记得，还是一次用心的安排。想清楚再开口会容易些。",
    ],
    [
      "把话题接回来",
      "对方提起喜欢的歌时，可以问问哪句歌词最戳人。顺着一个细节往下聊，比接连抛问题更轻松。",
    ],
    [
      "不必每次都说随便",
      "下一次被问想吃什么，试着说出一家想去的店。让别人知道你的小偏好，也是给彼此靠近的机会。",
    ],
    [
      "留一句只有你们懂的话",
      "看到和上次聊天有关的小东西，拍下来分享。两个人共同记得的细节，很适合做下一次聊天的开头。",
    ],
    [
      "让见面多一点参与感",
      "比起单方面安排好一切，可以请对方挑地点，你来选甜点。看看两个人一起做决定是什么感觉。",
    ],
  ],
  [
    [
      "给下单加一道小门槛",
      "准备付款前，想想这件东西买回去放在哪、第一次什么时候用。两个问题都答不上来，就先收藏。",
    ],
    [
      "优惠券过期也可以",
      "试着把快过期的券从预算里拿掉。原本没打算买的东西，即使打折也要花掉真钱。",
    ],
    [
      "看一眼每次使用的成本",
      "挑一个常用的订阅，看看过去四周打开了几次。用得少的话，下次需要时再按月开也来得及。",
    ],
    [
      "给聚会留出余量",
      "见朋友前把往返车费、餐费和可能的临时活动算在一起。心里有数，拒绝额外安排也更自在。",
    ],
    [
      "把想买的东西排个名",
      "只保留本月最想买的三件东西，写下各自能解决的问题。把第一名和现有物品比较一下再决定。",
    ],
    [
      "为下次大开销做准备",
      "检查最近三个月有没有集中缴费的日子。在日历上提前一周设个提醒，给自己留出核对的时间。",
    ],
  ],
  [
    [
      "先查最后一班车",
      "如果晚上有活动，出门前先确认返程末班时间。定好最迟离开的提醒，玩的时候就不用一直看手机。",
    ],
    [
      "换乘少一次也值得",
      "比较两条路线时，除了总用时，也看步行距离和换乘次数。带着行李出门，绕一点可能更轻松。",
    ],
    [
      "少带一件用不上的东西",
      "出门前把包里的东西摊开，按今天实际要去的地方再装一次。给水杯和随手带回来的东西留点位置。",
    ],
    [
      "先给路上找个落脚点",
      "如果两场安排隔得远，提前找好附近可以坐一会儿的地方。等人时就不用站在路口刷手机。",
    ],
    [
      "把通勤变成小观察",
      "在熟悉的路上找一个过去没注意过的细节。到达后记下来，看看这条路一周里有哪些变化。",
    ],
    [
      "做一条半日散步路线",
      "选一个公园或展馆当终点，把沿途最感兴趣的两个地方串起来。先确认开放时间和天气再出发。",
    ],
  ],
  [
    [
      "把要求调低一格",
      "今天如果连做选择都累，就用最熟悉的选项。穿最舒服的衣服，吃方便的一餐，留点精力给必要的事。",
    ],
    [
      "暂时关掉一扇窗",
      "群消息太多时，关掉半小时通知。把需要回复的人单独记下来，等准备好了再一条条处理。",
    ],
    [
      "试试把烦恼分两列",
      "一边写能做的事，另一边写需要等的消息。只从第一列选一件开始，第二列晚些再看。",
    ],
    [
      "找出情绪转弯的时刻",
      "回想心情开始变化前发生了什么。是那句话本身，还是当时太饿、太累？给自己多一种解释。",
    ],
    [
      "做一件没有成绩单的事",
      "听完一整首歌、随手画一张小画，或者慢慢走到街角。享受过程就好，不必拍照打卡。",
    ],
    [
      "把好状态借给明天",
      "趁还有余力，替明早准备一个小惊喜。把喜欢的杯子洗好，或把想听的歌放进播放列表。",
    ],
  ],
];
const quips = [
  [],
  [
    "先写一行。你盯着书的时间，够我睡两觉了。",
    "难题可以等，脑袋也要散热。",
    "别光划重点，荧光笔又不替你考试。",
    "懂了就讲给我听，听众收费一根猫条。",
    "今天可以挑战一下压轴题，我负责压住卷子。",
  ],
  [
    "消息还没来？先来摸我，两只手都忙起来。",
    "我甩尾巴都比猜心思直接。",
    "想聊就聊，别把开场白改成毕业论文。",
    "记得对方喜欢什么，很加分。我喜欢金枪鱼。",
    "你负责开口，尴尬了就发我的照片。",
  ],
  [
    "满减是商家的快乐，你的快乐呢？",
    "购物车停一晚又不收停车费。",
    "账单翻一翻，猫粮那一栏不许动。",
    "可以犒劳自己，先看看余额。",
    "这笔账算得挺清楚，财政大臣给你盖个爪印。",
  ],
  [
    "别赶最后一班。我可不会开车接你。",
    "提前十分钟出门，回来还能多摸我十分钟。",
    "地址再看一眼，别走到隔壁小区认错猫。",
    "路上慢慢逛，回来让我闻闻新鲜事。",
    "替我巡视一下窗外的世界，回来汇报。",
  ],
  [
    "不想说话就靠过来，我也不问。",
    "心里打结的时候，我的肚皮借你三分钟。",
    "我眯一会儿，你也松松肩膀。",
    "留点好心情给自己，不必全分给别人。",
    "开心就多待一会儿，别急着赶下一件事。",
  ],
];
export const allTopics = [1, 2, 3, 4, 5];
// Within each five-day block, highlight the largest movement not yet covered.
export function dayLead(day: string, p: Profile, ids = allTopics) {
  const end = D.fromISO(day, { zone: "UTC" });
  const remaining = [...ids];
  const distance = (end.ordinal - 1) % ids.length;
  let lead = remaining[0];
  for (let n = distance; n >= 0; n--) {
    const d = end.minus({ days: n });
    const now = forecast(d.toISODate()!, p).scores,
      prior = forecast(d.minus({ days: 1 }).toISODate()!, p).scores;
    const magnitude = (i: number) => Math.abs(now[i] - prior[i]);
    remaining.sort(
      (a, b) =>
        magnitude(b) - magnitude(a) ||
        Math.abs(now[b] - 75) - Math.abs(now[a] - 75),
    );
    lead = remaining.shift()!;
  }
  return lead;
}

export function stageLeads(data: ReturnType<typeof phases>, ids = allTopics) {
  let remaining = [...ids];
  return data.map(({ avg, group }, j) => {
    if (!remaining.length) remaining = [...ids];
    const rank = (i: number) => {
      if (j === 0) return avg[i];
      if (j === 1) return -avg[i];
      if (j === 2) {
        const values = group.map((r) => r.scores[i]);
        return Math.max(...values) - Math.min(...values);
      }
      return Math.abs(avg[i] - data[j - 1].avg[i]);
    };
    remaining.sort((a, b) => rank(b) - rank(a));
    return remaining.shift()!;
  });
}
export function dailySet(day: string, p: Profile) {
  const date = D.fromISO(day, { zone: "UTC" });
  const f = forecast(day, p),
    before = forecast(date.minus({ days: 1 }).toISODate()!, p);
  const band = (n: number) => (n >= 81 ? 2 : n >= 69 ? 1 : 0);
  const counts = topics.map(() => [0, 0, 0]);
  for (
    let prev = date.startOf("year");
    prev < date;
    prev = prev.plus({ days: 1 })
  ) {
    const scores = forecast(prev.toISODate()!, p).scores;
    for (const i of allTopics) counts[i][band(scores[i])]++;
  }
  const recent = Array.from(
    { length: 6 },
    (_, i) => forecast(date.minus({ days: i + 1 }).toISODate()!, p).scores,
  );
  return allTopics.map((id) => {
    const n = f.scores[id],
      diff = n - before.scores[id],
      level = band(n),
      same = counts[id][level];
    const [title, text] = [daily, more, scenes][same % 3][id][
      level * 2 + (Math.floor(same / 3) % 2)
    ];
    const metric =
      topics[id] +
      " " +
      n +
      " 分，" +
      (diff === 0
        ? "与前一天持平"
        : "比前一天" + (diff > 0 ? "高" : "低") + Math.abs(diff) + " 分");
    const dayEffect = f.factors[2].effects[id - 1],
      monthEffect = f.factors[1].effects[id - 1];

    const past = recent.map((row) => row[id]);
    const average = past.reduce((a, b) => a + b, 0) / past.length;
    const delta = Math.round(n - average);
    const run = past.findIndex((score, j) =>
      diff > 0
        ? score >= (j ? past[j - 1] : n)
        : score <= (j ? past[j - 1] : n),
    );
    const length = run < 0 ? 6 : run;
    const trend =
      n > Math.max(...past)
        ? "近七天里，这一天的" + topics[id] + "评分最高。"
        : n < Math.min(...past)
          ? "这一天的" +
            topics[id] +
            "分数在近七天里最低，可以给自己多留一点余地。"
          : diff !== 0 && length >= 2
            ? "这项评分已连续" +
              length +
              "天" +
              (diff > 0 ? "上升。" : "回落。")
            : Math.abs(delta) >= 4
              ? "比前六天的平均水平" +
                (delta > 0 ? "高" : "低") +
                Math.abs(delta) +
                "分。"
              : "";
    const contrast =
      dayEffect > 2 && monthEffect < -2
        ? "这一天的势头比整月更积极，适合做一次小尝试。"
        : dayEffect < -2 && monthEffect > 2
          ? "这个月整体有助力，今天可以稍微放慢脚步。"
          : trend;
    return {
      id,
      title,
      text,
      metric,
      contrast,
      cat: quips[id][(date.ordinal + level) % 5],
      score: n,
      diff,
    };
  });
}
export function dailyStory(day: string, p: Profile, focus: number) {
  return dailySet(day, p)[(focus || dayLead(day, p)) - 1];
}
export function phases(v: Cycle, p: Profile) {
  const yearly = v.index === 0;
  const rows: { day: string; scores: number[]; season: number }[] = [];
  for (
    let tick = v.start.set({ hour: 12, minute: 0, second: 0, millisecond: 0 });
    tick < v.end;
    tick = tick.plus({ days: 1 })
  ) {
    if (tick < v.start) continue;
    const day = tick.toISODate()!,
      f = forecast(day, p);
    const branch = "寅卯辰巳午未申酉戌亥子丑".indexOf(f.factors[1].pillar[1]);
    rows.push({ day, scores: f.scores, season: Math.floor(branch / 3) });
  }
  return (yearly ? ["春", "夏", "秋", "冬"] : ["前段", "中段", "后段"]).map(
    (name, i) => {
      const group = rows.filter((r, j) =>
        yearly ? r.season === i : Math.floor((j * 3) / rows.length) === i,
      );
      const avg = topics.map(
        (_, k) =>
          Math.round(
            (group.reduce((s, r) => s + r.scores[k], 0) * 10) / group.length,
          ) / 10,
      );
      return { name, group, avg };
    },
  );
}
export function stageStory(
  data: ReturnType<typeof phases>,
  stage: number,
  focus: number,
) {
  const { avg, group } = data[stage],
    yearly = data.length === 4;
  const id = focus || stageLeads(data)[stage];
  const peak = group.reduce((a, b) => (b.scores[id] > a.scores[id] ? b : a));
  const crosses = group[0].day.slice(0, 4) !== group.at(-1)!.day.slice(0, 4);
  const when = (s: string) =>
    D.fromISO(s, { zone: "UTC" }).toFormat(crosses ? "yyyy.M.d" : "M月d日");
  const compare = stage === 0 ? 1 : stage - 1;
  const gap = +(avg[id] - data[compare].avg[id]).toFixed(1);
  const compareName = data[compare].name + (yearly ? "季" : "");
  const change =
    Math.abs(gap) < 1
      ? "和" + compareName + "相差不到 1 分，适合保持节奏。"
      : "比" +
        compareName +
        (gap > 0 ? "高 " : "低 ") +
        Math.abs(gap).toFixed(1) +
        " 分。";
  // Compare only full windows inside the selected phase, taking the earliest tie.
  const size = yearly ? 7 : 3;
  let start = 0,
    best = -Infinity;
  for (let j = 0; j + size <= group.length; j++) {
    const sum = group.slice(j, j + size).reduce((s, r) => s + r.scores[id], 0);
    if (sum > best) {
      best = sum;
      start = j;
    }
  }
  const from = group[start].day,
    to = group[start + size - 1].day;
  const short = (s: string) => D.fromISO(s, { zone: "UTC" }).toFormat("M月d日");
  const window = short(from) + "至" + short(to);
  const action = (
    yearly
      ? [
          "",
          "留给需要连贯思路的学习计划",
          "约一次能好好聊天的见面",
          "集中核对账单和长期订阅",
          "比较路线和住宿，预留变更时间",
          "留给自己，少排几场应酬",
        ]
      : [
          "",
          "集中练习一个难点",
          "和想念的人聊聊近况",
          "清理一笔拖着没处理的账",
          "安排一趟不赶时间的短途散步",
          "试着连续三晚留一点独处时间",
        ]
  )[id];
  const note =
    topics[id] +
    "均分" +
    change +
    window +
    "是这" +
    (yearly ? "一季" : "一段") +
    "里连续" +
    (yearly ? "七" : "三") +
    "天均分最高的时段，可以" +
    action +
    "。";
  const metric =
    topics[id] +
    "均分 " +
    avg[id].toFixed(1) +
    " · " +
    D.fromISO(peak.day, { zone: "UTC" }).toFormat("M月d日") +
    " 达到 " +
    peak.scores[id] +
    " 分";
  return {
    id,
    from,
    to,
    metric,
    note,

    text: (yearly ? annual : monthly)[id][stage],
    pattern: (() => {
      const mid = Math.floor(group.length / 2),
        mean = (a: typeof group) =>
          a.reduce((sum, x) => sum + x.scores[id], 0) / a.length;
      const gap = mean(group.slice(mid)) - mean(group.slice(0, mid));
      const spread =
        Math.max(...group.map((x) => x.scores[id])) -
        Math.min(...group.map((x) => x.scores[id]));
      const split = short(group[mid].day);
      if (Math.abs(gap) >= 2)
        return (
          split +
          "起，后半段的" +
          topics[id] +
          "均分比前半段" +
          (gap > 0 ? "高" : "低") +
          Math.abs(gap).toFixed(1) +
          "分。" +
          (gap > 0
            ? "前半段可以先试一次，再把正式安排放在后半段。"
            : "把最需要专注的环节往前放，后半段留给收尾。")
        );
      return spread >= 15
        ? "前后两段的均分接近，但单日相差最多" +
            spread +
            "分。挑日子时可以多看连续几天的走势。"
        : "前后两段的均分相差不到 2 分，按自己的时间表安排就好。";
    })(),
    peak: peak.day,
    range: when(group[0].day) + "至" + when(group.at(-1)!.day),
  };
}

// A practical trade-off between the highest and lowest visible dimensions.
const bridges: Record<string, string> = {
  "12": "学习正顺时，没必要一边做题一边猜对方的心思。先说好晚些再聊，把这段时间完整地留给自己。",
  "13": "想把功课追上来，先翻翻手边没用完的资料。找出真正卡住的章节，再决定值不值得买新课。",
  "14": "把重要资料提前下载到本地。即使路上临时换车或没有网络，也能按自己的节奏复习。",
  "15": "给自己一个明确的收工信号。做完一组题就离开书桌走一圈，让注意力有机会恢复。",
  "21": "见面前先完成一件最惦记的学习任务。这样聊天时，就不用一边笑一边惦记没写完的作业。",
  "23": "想见面又怕花销超出预算，可以约一次公园散步。带上两杯喜欢的饮料，留出慢慢聊天的时间。",
  "24": "约在双方都容易到达的地方。少一次换乘，就多一点从容坐下来说话的时间。",
  "25": "很想靠近一个人时，也给自己一点安静的余地。发出邀请后去做喜欢的事，不必守着手机等回复。",
  "31": "想买课程时，先试做一道样题。弄清自己需要的是讲解、练习还是反馈，再决定钱花在哪儿。",
  "32": "礼物不一定能代替一句解释。如果心里有个结，先把想说的话讲清楚，买不买东西可以晚点决定。",
  "34": "订票时把退改费和往返车费一起算进去。如果安排还没定，灵活的时间可能比最低价更有用。",
  "35": "想用购物奖励自己，可以先定一笔花完也安心的小预算。付钱前问问自己，此刻更想要东西还是休息。",
  "41": "把通勤分成两小段，去程听一段讲解，回来时凭记忆说出一个重点。路上不用硬啃整章。",
  "42": "有想去的地方就先安排好自己的行程，再问对方要不要同行。即使时间没碰上，也能玩得尽兴。",
  "43": "出门前给自己定个总花费上限。想多逛一站时，先看看返程和吃饭的钱还够不够。",
  "45": "给行程留一个能随时结束的节点。走累了就找个安静的地方坐下，不必为了打卡把每一站跑完。",
  "51": "趁心里比较安静，把最近拖着没碰的题读一遍。先写下已知条件，能走到哪一步就算哪一步。",
  "52": "如果一段对话没聊下去，先回到让自己舒服的日常。等双方都有空，再把真正在意的事问清楚。",
  "53": "把想犒劳自己的念头换成一个具体选择。先听一张喜欢的专辑，看看过一会儿还想不想下单。",
  "54": "给自己安排一次离家近的小放松。挑一条熟悉的路慢慢走，省下赶路和找车的精力。",
};
export function interplay(values: number[], ids = allTopics) {
  const ranked = [...ids].sort((a, b) => values[b] - values[a]);
  const high = ranked[0],
    low = ranked.at(-1)!;
  if (ids.length < 2) return null;
  return {
    high,
    low,
    text: bridges[String(high) + low],
    title: topics[high] + " × " + topics[low],
  };
}

// 上卦为行，下卦为列。初爻对应最低位。
const order = [7, 3, 5, 1, 6, 2, 4, 0];
const names = `乾为天 天泽履 天火同人 天雷无妄 天风姤 天水讼 天山遁 天地否
泽天夬 兑为泽 泽火革 泽雷随 泽风大过 泽水困 泽山咸 泽地萃
火天大有 火泽睽 离为火 火雷噬嗑 火风鼎 火水未济 火山旅 火地晋
雷天大壮 雷泽归妹 雷火丰 震为雷 雷风恒 雷水解 雷山小过 雷地豫
风天小畜 风泽中孚 风火家人 风雷益 巽为风 风水涣 风山渐 风地观
水天需 水泽节 水火既济 水雷屯 水风井 坎为水 水山蹇 水地比
山天大畜 山泽损 山火贲 山雷颐 山风蛊 山水蒙 艮为山 山地剥
地天泰 地泽临 地火明夷 地雷复 地风升 地水师 地山谦 坤为地`.split(/\s+/);
export function resolve(lines: number[], change = false) {
  const bits = lines.map((n) => (change ? n === 6 || n === 7 : n % 2 === 1));
  const tri = (i: number) =>
    order.indexOf(+bits[i] + 2 * +bits[i + 1] + 4 * +bits[i + 2]);
  return { bits, name: names[tri(3) * 8 + tri(0)] };
}

const themes =
  `主动开局 留意分寸 寻找同伴 守住本意 辨别偶遇 暂缓争执 适时退让 疏通阻隔
果断取舍 坦诚交流 更新旧法 顺势调整 减轻负担 先解困局 留意回应 聚拢资源
善用所得 尊重分歧 看清依托 清除障碍 重组资源 补齐缺口 适应新环境 逐步推进
用力有度 确认位置 把握充裕期 应对突变 长期坚持 松开束缚 小处谨慎 提前准备
积小成多 兑现承诺 理清分工 充实根基 反复沟通 分散压力 循序渐进 先看全局
等待条件 设好边界 检查收尾 理顺开端 维护根本 防范反复 受阻求助 寻求合作
蓄力待时 精简投入 留意表达 照顾日常 修补积弊 虚心求教 适时停步 保全基础
保持畅通 接近现场 低调行事 回到正轨 稳步上升 组织行动 保持谦逊 耐心承接`.split(
    /\s+/,
  );
export const meaning = (name: string) => themes[names.indexOf(name)];
export function layout(
  lines: number[],
  month: string,
  day: string,
  empty: string,
) {
  const { bits } = resolve(lines);
  const tri = (i: number) => +bits[i] + 2 * +bits[i + 1] + 4 * +bits[i + 2];
  const low = tri(0),
    high = tri(3);
  const stage = [0, 1, 3, 7, 15, 31, 23, 16].findIndex(
    (mask) => ((low + 8 * high) ^ mask) % 9 === 0,
  );
  const palace = high ^ [0, 0, 0, 0, 1, 3, 2, 2][stage];
  const self = [5, 0, 1, 2, 3, 4, 3, 2][stage];
  const z = "子丑寅卯辰巳午未申酉戌亥";
  const element = (b: string) =>
    "木火土金水".indexOf("水土木木土火火土金金土水"[z.indexOf(b)]);
  const base = "木火土金水".indexOf("土木水金土火木金"[palace]);
  const rows = bits.map((_, i) => {
    const t = i < 3 ? low : high;
    const gan = (i < 3 ? "乙庚戊丁丙己辛甲" : "癸庚戊丁丙己辛壬")[t];
    const branch = [
      "未巳卯丑亥酉",
      "子寅辰午申戌",
      "寅辰午申戌子",
      "巳卯丑亥酉未",
      "辰午申戌子寅",
      "卯丑亥酉未巳",
      "丑亥酉未巳卯",
      "子寅辰午申戌",
    ][t][i];
    const kin = ["兄弟", "子孙", "妻财", "官鬼", "父母"][
      (element(branch) - base + 5) % 5
    ];
    const spirit = ["青龙", "朱雀", "勾陈", "螣蛇", "白虎", "玄武"][
      ([0, 0, 1, 1, 2, 3, 4, 4, 5, 5]["甲乙丙丁戊己庚辛壬癸".indexOf(day[0])] +
        i) %
        6
    ];
    const mark = self === i ? "世" : (self + 3) % 6 === i ? "应" : "";
    const rel = [month[1], day[1]]
      .map((b, j) => {
        const a = z.indexOf(b),
          v = z.indexOf(branch);
        const r =
          a === v
            ? "临"
            : Math.abs(a - v) === 6
              ? "冲"
              : (a + v) % 12 === 1
                ? "合"
                : "";
        return r ? "月日"[j] + r : "";
      })
      .join("");
    return {
      kin,
      spirit,
      mark,
      stem: gan + branch + "木火土金水"[element(branch)],
      state:
        "旺相死囚休"[(element(branch) - element(month[1]) + 5) % 5] +
        (empty.includes(branch) ? "空" : "") +
        rel,
    };
  });
  return {
    palace: "坤震坎兑艮离巽乾"[palace],
    rows,
    mutual: resolve([...lines.slice(1, 4), ...lines.slice(2, 5)]).name,
  };
}

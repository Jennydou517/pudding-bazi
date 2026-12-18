import { useState } from "react";
import { queryall } from "tmap-citycoordinate";
import { chart, type Profile } from "./engine";
const areas = queryall();
type Area = (typeof areas)[number];
const provinces = areas.filter((x) => x.type === "province");
const special = (id: string) =>
  ["11", "12", "31", "50", "81", "82"].includes(id.slice(0, 2));
const zoneFor = (id: string) =>
  ({ "71": "Asia/Taipei", "81": "Asia/Hong_Kong", "82": "Asia/Macau" })[
    id.slice(0, 2)
  ] || "Asia/Shanghai";
const byId = new Map(areas.map((x) => [x.id, x]));
function pathOf(x: Area) {
  const prefix = x.id.slice(0, 2);
  return [
    ...new Set(
      [
        byId.get(prefix + "0000")?.name,
        x.type === "district" ? byId.get(x.id.slice(0, 4) + "00")?.name : null,
        x.name,
      ].filter(Boolean),
    ),
  ].join(" · ");
}
const paths = new Map(
  areas.filter((x) => x.type !== "province").map((x) => [pathOf(x), x]),
);
const zones = Intl.supportedValuesOf?.("timeZone") ?? [
  "Asia/Shanghai",
  "Asia/Taipei",
  "Asia/Hong_Kong",
  "Asia/Macau",
];
export function Birth({
  p,
  today,
  save,
}: {
  p: Profile | null;
  today: string;
  save: (p: Profile) => void;
}) {
  const prior = paths.get(p?.place || "");
  const [manual, manualMode] = useState(!!p && !prior);
  const [province, setProvince] = useState(
    prior ? prior.id.slice(0, 2) + "0000" : "",
  );
  const [city, setCity] = useState(
    prior && !special(prior.id) ? prior.id.slice(0, 4) + "00" : "",
  );
  const [district, setDistrict] = useState(
    prior && (special(prior.id) || prior.type === "district") ? prior.id : "",
  );
  const [place, Place] = useState(p?.place || ""),
    [zone, Z] = useState(p?.zone || "Asia/Shanghai"),
    [lon, X] = useState(String(p?.lon ?? "")),
    [lat, Y] = useState(String(p?.lat ?? ""));
  const [date, A] = useState(p?.date || ""),
    [time, T] = useState(p?.time || ""),
    [late, L] = useState(p?.late || false),
    [sun, S] = useState(p?.trueSun || false),
    [sex, G] = useState(p?.sex || "未指定");
  const cities = province
    ? areas.filter(
        (x) => x.type === "city" && x.id.startsWith(province.slice(0, 2)),
      )
    : [];
  const districts = special(province)
    ? cities
    : city
      ? areas.filter(
          (x) =>
            x.type === "district" &&
            x.id.startsWith(city.slice(0, 4)) &&
            x.name !== byId.get(city)?.name,
        )
      : [];
  function select(id: string, level: number) {
    if (level === 0) setProvince(id);
    if (level <= 1) setCity(level === 1 ? id : "");
    setDistrict(level === 2 ? id : "");
    const row = byId.get(level === 2 && !id ? city : id);
    const valid = row && row.type !== "province" ? row : null;
    const [x, y] = valid ? valid.location.split(",") : ["", ""];
    Place(valid ? pathOf(valid) : "");
    X(x);
    Y(y);
    Z(zoneFor(row?.id || province));
    L(false);
  }
  function picker(
    title: string,
    value: string,
    items: Area[],
    level: number,
    required = true,
  ) {
    return (
      <label>
        {title}
        <select
          required={required}
          value={value}
          onChange={(e) => select(e.target.value, level)}
        >
          <option value="">{required ? "请选择" : "使用城市中心"}</option>
          {items.map((v) => (
            <option value={v.id} key={v.id}>
              {v.name}
            </option>
          ))}
        </select>
      </label>
    );
  }
  const profile = {
    date,
    time,
    place: place.trim(),
    zone: zone.trim(),
    lon: lon === "" ? undefined : Number(lon),
    lat: lat === "" ? undefined : Number(lat),
    trueSun: sun,
    late,
    sex,
  } as Profile;
  let info: ReturnType<typeof chart> | undefined,
    err = "";
  if (date && time && zone.trim()) {
    try {
      info = chart({ ...profile, trueSun: !!lon });
    } catch {
      err = "时区无效，或当地时钟曾跳过这个时刻，请核对。";
    }
  }
  const adjusted =
    info && lon
      ? info.clock.slice(info.clock.startsWith(date) ? 11 : 0, 16)
      : "";
  return (
    <form
      className="birth"
      onSubmit={(e) => {
        e.preventDefault();
        if (!profile.place || !info || !zone.trim() || (sun && !lon))
          return alert(err || "请检查出生地点、时间、时区和经度。");
        if (
          info.fold &&
          !confirm(
            "这个时间出现过两次，当前选择" +
              (late ? "第二次" : "第一次") +
              "（UTC" +
              info.offset +
              "）。确认保存？",
          )
        )
          return;
        save({ ...profile, late: info.fold && late });
      }}
    >
      <small>按出生地当时的钟表时间填写，资料仅保存在本机。</small>
      <label>
        出生日期
        <input
          required
          type="date"
          min="1901-01-01"
          max={today}
          name="date"
          value={date}
          onChange={(e) => A(e.target.value)}
        />
      </label>
      <label>
        出生时间
        <input
          required
          type="time"
          name="time"
          value={time}
          onChange={(e) => T(e.target.value)}
        />
      </label>
      <label>
        性别
        <select name="sex" value={sex} onChange={(e) => G(e.target.value)}>
          {["未指定", "女", "男"].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
      <div className="row">
        <b>出生地点</b>
        <button
          type="button"
          onClick={() => {
            manualMode(!manual);
            if (manual) select("", 0);
          }}
        >
          {manual ? "切换到地区选择" : "海外 / 手动填写"}
        </button>
      </div>
      {manual ? (
        <label>
          地点
          <input
            name="place"
            maxLength={500}
            required
            value={place}
            placeholder="城市 / 区县"
            onChange={(e) => Place(e.target.value)}
          />
        </label>
      ) : (
        <>
          {picker("省份 / 地区", province, provinces, 0)}
          {province && !special(province) && picker("城市", city, cities, 1)}
          {districts.length > 0 &&
            picker("区县", district, districts, 2, special(province))}
        </>
      )}
      {place && (
        <div className="match">
          <b>{place}</b>
          <br />
          <small>
            {zone === "Asia/Shanghai" ? "北京时间" : zone}{" "}
            {info && "· UTC" + info.offset}{" "}
            {info?.instant.isInDST ? "· 夏令时已自动计入" : ""}
          </small>
          {adjusted && (
            <div>
              当地真太阳时约为 {adjusted}
              <br />
              <small>
                排盘使用{sun ? "真太阳时" : "钟表时间"}。可在高级设置中更改。
              </small>
            </div>
          )}
        </div>
      )}
      {err && <p role="alert">{err}</p>}
      {info?.fold && (
        <label>
          时钟回拨，出生时间出现两次
          <select
            value={late ? "2" : "1"}
            onChange={(e) => L(e.target.value === "2")}
          >
            <option value="1">第一次</option>
            <option value="2">第二次</option>
          </select>
        </label>
      )}
      <details key={String(manual)} open={manual || undefined}>
        <summary>高级设置</summary>
        <small>
          {manual
            ? "请核对出生地时区，如日本选 Asia/Tokyo。"
            : "默认使用地区中心附近的坐标，可手动修正。中国大陆默认按北京时间记录。"}{" "}
          夏令时按日期和时区自动处理。
        </small>
        <label>
          出生时区
          <input
            name="zone"
            maxLength={100}
            required
            list="zones"
            value={zone}
            onChange={(e) => Z(e.target.value)}
          />
        </label>
        <datalist id="zones">
          {zones.map((z) => (
            <option key={z}>{z}</option>
          ))}
        </datalist>
        <label>
          经度
          <input
            name="lon"
            type="number"
            step="any"
            required={sun}
            min="-180"
            max="180"
            placeholder="东正西负"
            value={lon}
            onChange={(e) => X(e.target.value)}
          />
        </label>
        <label>
          纬度
          <input
            name="lat"
            type="number"
            step="any"
            min="-90"
            max="90"
            placeholder="北正南负"
            value={lat}
            onChange={(e) => Y(e.target.value)}
          />
        </label>
        <label>
          使用真太阳时排盘
          <input
            name="trueSun"
            type="checkbox"
            checked={sun}
            onChange={(e) => S(e.target.checked)}
          />
        </label>
        <small>
          按经度和均时差校正，可能改变八字和紫微的时辰。西方星盘需要经纬度，始终使用实际出生瞬间。
        </small>
      </details>
      <button className="primary">保存档案</button>
    </form>
  );
}

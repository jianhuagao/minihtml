"use client";

import { useRef, useState, type CSSProperties } from "react";
import { Celebrate, Icon, Star } from "./Art";
import { play } from "../sound";

const MAX_COUNT = 36;
const NUMBER = /^-?\d+(\.\d+)?$/;

// Draw 53 random bits so even intervals wider than 2^32 have a nonzero limit.
function randomBelow(n: number) {
  if (n <= 1) return 0;
  const limit = Math.floor(2 ** 53 / n) * n;
  const bits = new Uint32Array(2);
  let value;
  do {
    crypto.getRandomValues(bits);
    value = (bits[0] >>> 11) * 2 ** 32 + bits[1];
  } while (value >= limit);
  return value % n;
}

function shuffle(values: string[]) {
  const cards = [...values];
  for (let i = cards.length - 1; i > 0; i--) {
    const j = randomBelow(i + 1);
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

function columns(count: number) {
  if (count === 3) return 3;
  return Math.ceil(Math.sqrt(count));
}

export default function RandomFlip() {
  const [quantity, setQuantity] = useState("9");
  const count = Math.min(
    MAX_COUNT,
    Math.max(1, Math.trunc(Number(quantity)) || 1),
  );
  const [min, setMin] = useState("1");
  const [max, setMax] = useState("2000");
  const [values, setValues] = useState<string[]>(Array(MAX_COUNT).fill(""));
  const [error, setError] = useState("");
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const [deck, setDeck] = useState<string[]>([]);
  const [round, setRound] = useState(0);
  const [open, setOpen] = useState<boolean[]>([]);
  const [wave, setWave] = useState(false);
  const filled = values.slice(0, count).filter((v) => v.trim()).length;

  function fill() {
    const a = min.trim(),
      b = max.trim();
    if (![a, b].every((v) => NUMBER.test(v) && v.length <= 12)) {
      setError("范围请填写不超过 12 个字符的数字");
      return;
    }
    const lo = Math.min(+a, +b),
      hi = Math.max(+a, +b);
    if (+a > +b) {
      setMin(b);
      setMax(a);
    }
    const scale = Number.isInteger(lo) && Number.isInteger(hi) ? 1 : 100;
    // Compare candidates in input units so floating point rounding
    // cannot exclude an endpoint like 0.29 or include a value outside it.
    let start = Math.round(lo * scale);
    let end = Math.round(hi * scale);
    if (start / scale < lo) start++;
    if (end / scale > hi) end--;
    if (start > end) {
      setError("范围内没有可用数值，随机小数最多保留两位");
      return;
    }
    const numbers = Array.from(
      { length: count },
      () => (start + randomBelow(end - start + 1)) / scale,
    )
      .sort((x, y) => x - y)
      .map(String);
    setValues([...numbers, ...values.slice(count)]);
    setError("");
    return numbers;
  }

  function deal(cards: string[]) {
    play("flip");
    setError("");
    setWave(false);
    setOpen(Array(count).fill(false));
    setDeck(shuffle(cards));
    setRound(round + 1);
    window.scrollTo(0, 0);
  }

  function start() {
    const cards = filled ? values.slice(0, count).map((v) => v.trim()) : fill();
    if (!cards) return;
    const bad = cards.findIndex((v) => !NUMBER.test(v));
    if (bad !== -1) {
      setError(
        cards[bad]
          ? "请填写有效数字，可带负号和小数点"
          : "请填完剩余数字，或使用随机填充",
      );
      inputs.current[bad]?.focus();
      return;
    }
    deal(cards);
  }

  const cols = columns(count);
  const grid = {
    "--cols": cols,
    "--small-cols": Math.min(cols, 4),
  } as CSSProperties;
  if (!deck.length)
    return (
      <form
        className="setup panel"
        onSubmit={(e) => {
          e.preventDefault();
          start();
        }}
        onChange={() => setError("")}
      >
        <div className="settings">
          <div>
            <label htmlFor="quantity">
              卡片数量 <small>1 – 36</small>
            </label>
            <div className="stepper">
              <button
                type="button"
                aria-label="减少一张"
                disabled={count === 1}
                onClick={() => {
                  setError("");
                  setQuantity(String(count - 1));
                }}
              >
                <Icon name="minus" />
              </button>
              <input
                id="quantity"
                inputMode="numeric"
                value={quantity}
                onChange={(e) =>
                  setQuantity(e.target.value.replace(/\D/g, "").slice(0, 2))
                }
                onBlur={() => setQuantity(String(count))}
              />
              <button
                type="button"
                aria-label="增加一张"
                disabled={count === MAX_COUNT}
                onClick={() => {
                  setError("");
                  setQuantity(String(count + 1));
                }}
              >
                <Icon name="plus" />
              </button>
            </div>
          </div>
          <div>
            <label htmlFor="min">随机范围</label>
            <div className="range">
              <input
                id="min"
                aria-label="最小值"
                inputMode="decimal"
                value={min}
                onChange={(e) => setMin(e.target.value)}
                placeholder="最小值"
              />
              <span>至</span>
              <input
                aria-label="最大值"
                inputMode="decimal"
                value={max}
                onChange={(e) => setMax(e.target.value)}
                placeholder="最大值"
              />
            </div>
          </div>
        </div>
        <div className="numbers-head">
          <label>
            卡片数值{" "}
            <small>
              {filled} / {count}
            </small>
          </label>
          <button
            type="button"
            className="fill press"
            onClick={() => {
              play("tap");
              fill();
            }}
          >
            <Icon name="shuffle" size={18} />
            随机填充
          </button>
        </div>
        <div className="inputs" style={grid}>
          {values.slice(0, count).map((v, i) => (
            <input
              key={i}
              ref={(el) => {
                inputs.current[i] = el;
              }}
              inputMode="decimal"
              autoComplete="off"
              maxLength={12}
              aria-label={`第 ${i + 1} 个数字`}
              value={v}
              placeholder={String(i + 1)}
              onChange={(e) => setValues(values.with(i, e.target.value))}
              onKeyDown={(e) => {
                if (e.key === "Enter" && i < count - 1) {
                  e.preventDefault();
                  inputs.current[i + 1]?.focus();
                }
              }}
            />
          ))}
        </div>
        <p role="status" className={error ? "error" : ""}>
          {error || "可手动填写数字，全部留空将随机生成"}
        </p>
        <div className="actions">
          <button
            type="button"
            className="press"
            onClick={() => {
              setValues(Array(MAX_COUNT).fill(""));
              setError("");
              inputs.current[0]?.focus();
            }}
          >
            <Icon name="bin" size={19} />
            清空
          </button>
          <button className="press primary">
            开始翻牌
            <Icon name="arrow" />
          </button>
        </div>
      </form>
    );

  const revealed = open.filter(Boolean).length;
  const complete = revealed === count;
  const remaining = new Map<string, number>();
  deck.forEach((v, i) => {
    if (open[i]) remaining.set(v, (remaining.get(v) ?? 0) + 1);
  });
  const tags = [...deck]
    .sort((a, b) => Number(a) - Number(b))
    .map((value) => {
      const n = remaining.get(value) || 0;
      remaining.set(value, n - 1);
      return { value, lit: n > 0 };
    });

  function toggle(i: number) {
    play(!open[i] && revealed === count - 1 ? "win" : "flip");
    setWave(false);
    setOpen(open.with(i, !open[i]));
  }

  return (
    <section className="table" key={round}>
      <div className="progress">
        <button
          onClick={() => {
            setDeck([]);
            window.scrollTo(0, 0);
          }}
        >
          <Icon name="edit" size={17} />
          修改设置
        </button>
        <strong role="status">
          {complete ? "全部翻开啦！" : "已翻开"} {revealed} / {count}
        </strong>
      </div>
      <div className="cards" style={{ ...grid, maxWidth: cols * 145 }}>
        {deck.map((v, i) => (
          <button
            key={i}
            className="card"
            aria-label={`第 ${i + 1} 张${open[i] ? "，" + v : ""}`}
            aria-pressed={open[i]}
            onClick={() => toggle(i)}
            style={
              {
                "--deal": i * 18 + "ms",
                "--lag": wave ? i * Math.min(55, 530 / count) + "ms" : "0ms",
              } as CSSProperties
            }
          >
            <span className="card-inner" aria-hidden>
              <span className="side hidden-side">
                <b>{i + 1}</b>
                <span className="orbit">
                  <Star />
                </span>
                <b>{i + 1}</b>
              </span>
              <span className="side number-side">
                <b>♥</b>
                <span style={{ fontSize: `min(32cqw, ${135 / v.length}cqw)` }}>
                  {v}
                </span>
                <b>♥</b>
              </span>
            </span>
          </button>
        ))}
      </div>
      <div className="tags">
        {tags.map(({ value, lit }, i) => (
          <span key={i} className={lit ? "lit" : ""}>
            {value}
          </span>
        ))}
      </div>
      <div className="actions">
        <button className="press" onClick={() => deal(deck)}>
          <Icon name="shuffle" size={20} />
          重新洗牌
        </button>
        <button
          className="press primary"
          onClick={() => {
            play(complete ? "flip" : "win");
            setWave(true);
            setOpen(Array(count).fill(!complete));
          }}
        >
          {complete ? "全部盖回" : "全部翻开"}
        </button>
      </div>
      {complete && <Celebrate />}
    </section>
  );
}

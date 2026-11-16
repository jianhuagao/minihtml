// components/RandomFlip.tsx
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/* ========== 密码学安全随机数 ========== */
function getCryptoObj(): Crypto | undefined {
  if (typeof window === "undefined") return undefined;
  return window.crypto || (window as unknown as { msCrypto?: Crypto }).msCrypto;
}

function randomBelow(n: number): number {
  if (n <= 1) return 0;
  const c = getCryptoObj();
  if (c && c.getRandomValues) {
    const limit = Math.floor(0x100000000 / n) * n;
    const buf = new Uint32Array(1);
    let x: number;
    do {
      c.getRandomValues(buf);
      x = buf[0];
    } while (x >= limit);
    return x % n;
  }
  return Math.floor(Math.random() * n);
}

function randomFloat(): number {
  const c = getCryptoObj();
  if (c && c.getRandomValues) {
    const buf = new Uint32Array(1);
    c.getRandomValues(buf);
    return buf[0] / 4294967296;
  }
  return Math.random();
}

function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randomBelow(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function gridCols(n: number): number {
  if (n <= 0) return 1;
  return Math.min(5, Math.ceil(Math.sqrt(n)));
}

const NUMBER_RE = /^-?\d+(\.\d+)?$/;
const MAX_COUNT = 36;

export default function RandomFlip({ onBack }: { onBack?: () => void }) {
  const [count, setCount] = useState(9);
  const [countText, setCountText] = useState("9");
  const [minText, setMinText] = useState("1");
  const [maxText, setMaxText] = useState("2000");
  const [values, setValues] = useState<string[]>(() => Array(9).fill(""));
  const [tip, setTip] = useState("");

  const [phase, setPhase] = useState<"setup" | "board">("setup");
  const [deck, setDeck] = useState<string[]>([]);
  const [flipped, setFlipped] = useState<boolean[]>([]);
  const [sortedTags, setSortedTags] = useState<string[]>([]);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const applyCount = useCallback((n: number) => {
    const clamped = Math.max(1, Math.min(MAX_COUNT, n));
    setCount(clamped);
    setValues((prev) => {
      if (prev.length === clamped) return prev;
      const next = prev.slice(0, clamped);
      while (next.length < clamped) next.push("");
      return next;
    });
  }, []);

  const handleCountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setCountText(raw);
    const n = parseInt(raw, 10);
    if (!isNaN(n) && n >= 1 && n <= MAX_COUNT) applyCount(n);
  };

  const handleCountBlur = () => {
    let n = parseInt(countText, 10);
    if (isNaN(n) || n < 1) n = 1;
    if (n > MAX_COUNT) n = MAX_COUNT;
    applyCount(n);
    setCountText(String(n));
  };

  const handleValueChange = (idx: number, v: string) => {
    setValues((prev) => {
      const next = [...prev];
      next[idx] = v;
      return next;
    });
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    idx: number,
  ) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    if (idx < count - 1) inputRefs.current[idx + 1]?.focus();
    else start();
  };

  /* ---------- 随机填充（从小到大排序） ---------- */
  const handleRandomFill = () => {
    let mn = parseFloat(minText);
    let mx = parseFloat(maxText);

    if (isNaN(mn) || isNaN(mx)) {
      setTip("请输入有效的范围数字");
      return;
    }
    if (mn > mx) {
      [mn, mx] = [mx, mn];
      setMinText(String(mn));
      setMaxText(String(mx));
    }
    setTip("");

    const isInt = Number.isInteger(mn) && Number.isInteger(mx);
    const arr: number[] = [];
    for (let i = 0; i < count; i++) {
      let val: number;
      if (isInt) {
        val = mn + randomBelow(mx - mn + 1);
      } else {
        val = mn + randomFloat() * (mx - mn);
        val = Math.round(val * 100) / 100;
      }
      arr.push(val);
    }
    arr.sort((a, b) => a - b);
    setValues(arr.map(String));
  };

  const handleClear = () => {
    setValues((prev) => prev.map(() => ""));
    setTip("");
    inputRefs.current[0]?.focus();
  };

  /* ---------- 开始 ---------- */
  const start = () => {
    const n = count;
    const raw = values.slice(0, n);

    if (raw.length !== n || raw.some((v) => v.trim() === "")) {
      setTip("请把每个数字都填完整");
      return;
    }
    const trimmed = raw.map((v) => v.trim());
    if (trimmed.some((v) => !NUMBER_RE.test(v))) {
      setTip("只能填写数字（可带负号和小数点）");
      return;
    }

    setTip("");
    setDeck(shuffle(trimmed.slice()));
    setFlipped(Array(n).fill(false));
    setSortedTags([...trimmed].sort((a, b) => parseFloat(a) - parseFloat(b)));
    setPhase("board");
  };

  const reset = () => {
    setPhase("setup");
    setDeck([]);
    setFlipped([]);
    setSortedTags([]);
    setTip("");
    window.setTimeout(() => inputRefs.current[0]?.focus(), 0);
  };

  const toggleFlip = (i: number) => {
    setFlipped((prev) => {
      const next = [...prev];
      next[i] = !next[i];
      return next;
    });
  };

  const revealAll = () => setFlipped(Array(deck.length).fill(true));

  /* ---------- 底部标签高亮 ---------- */
  const tagHighlights = useMemo(() => {
    const counts: Record<string, number> = {};
    deck.forEach((v, i) => {
      if (flipped[i]) counts[v] = (counts[v] || 0) + 1;
    });
    return sortedTags.map((v) => {
      if ((counts[v] || 0) > 0) {
        counts[v] -= 1;
        return true;
      }
      return false;
    });
  }, [deck, flipped, sortedTags]);

  useEffect(() => {
    if (phase === "setup") inputRefs.current[0]?.focus();
  }, [phase]);

  const cols = gridCols(count);

  return (
    <>
      <style>{CSS}</style>
      <div className="rf-wrap">
        {onBack && (
          <button type="button" className="rf-back" onClick={onBack}>
            ← 返回
          </button>
        )}

        <div className="rf-app">
          <h1 className="rf-title">随 机 翻 牌</h1>

          {phase === "setup" ? (
            <div>
              <p className="rf-hint">设定卡片数量与随机范围，或手动填写数值</p>

              <div className="rf-setup">
                <div className="rf-group">
                  <label htmlFor="rf-count">卡片数量</label>
                  <input
                    id="rf-count"
                    type="number"
                    min={1}
                    max={MAX_COUNT}
                    value={countText}
                    onChange={handleCountChange}
                    onBlur={handleCountBlur}
                  />
                </div>

                <div className="rf-group">
                  <label>随机范围</label>
                  <input
                    type="number"
                    value={minText}
                    onChange={(e) => setMinText(e.target.value)}
                    placeholder="最小值"
                  />
                  <span className="rf-sep">~</span>
                  <input
                    type="number"
                    value={maxText}
                    onChange={(e) => setMaxText(e.target.value)}
                    placeholder="最大值"
                  />
                  <button
                    type="button"
                    className="rf-mini"
                    onClick={handleRandomFill}
                  >
                    随机填充
                  </button>
                </div>
              </div>

              <div
                className="rf-inputs"
                style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
              >
                {values.map((v, i) => (
                  <input
                    key={i}
                    ref={(el) => {
                      inputRefs.current[i] = el;
                    }}
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    maxLength={12}
                    placeholder={String(i + 1)}
                    aria-label={`第 ${i + 1} 个数字`}
                    value={v}
                    onChange={(e) => handleValueChange(i, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, i)}
                  />
                ))}
              </div>

              <p className="rf-tip">{tip}</p>

              <div className="rf-actions">
                <button type="button" className="rf-primary" onClick={start}>
                  开始
                </button>
                <button
                  type="button"
                  className="rf-ghost"
                  onClick={handleClear}
                >
                  清空
                </button>
              </div>
            </div>
          ) : (
            <div>
              <p className="rf-hint">点击卡片翻开，底部对应数值会高亮</p>

              <div
                className="rf-board"
                style={{
                  gridTemplateColumns: `repeat(${gridCols(deck.length)}, 1fr)`,
                }}
              >
                {deck.map((val, i) => (
                  <div
                    key={i}
                    className={"rf-card" + (flipped[i] ? " rf-flipped" : "")}
                    onClick={() => toggleFlip(i)}
                  >
                    <div className="rf-inner">
                      <div className="rf-face rf-backface">{i + 1}</div>
                      <div className="rf-face rf-front">{val}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rf-tags">
                {sortedTags.map((val, i) => (
                  <div
                    key={i}
                    className={"rf-tag" + (tagHighlights[i] ? " rf-hl" : "")}
                  >
                    {val}
                  </div>
                ))}
              </div>

              <div className="rf-actions">
                <button type="button" className="rf-ghost" onClick={revealAll}>
                  全部翻开
                </button>
                <button type="button" className="rf-primary" onClick={reset}>
                  重新开始
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

const CSS = `
.rf-wrap {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
  background: radial-gradient(circle at 30% 15%, #2b3a67 0%, #101423 65%);
  color: #e8ecff;
  font-family: system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif;
  -webkit-tap-highlight-color: transparent;
  box-sizing: border-box;
}
.rf-wrap *, .rf-wrap *::before, .rf-wrap *::after { box-sizing: border-box; }
.rf-app { width: 100%; max-width: 620px; text-align: center; }

.rf-back {
  position: fixed;
  top: 16px;
  left: 16px;
  z-index: 20;
  padding: 8px 14px;
  border-radius: 10px;
  background: rgba(255,255,255,.08);
  border: 1px solid rgba(255,255,255,.16);
  color: #dfe6ff;
  font: inherit;
  font-size: .85rem;
  font-weight: 600;
  cursor: pointer;
  backdrop-filter: blur(8px);
  transition: background .2s ease, transform .12s ease;
}
.rf-back:hover { background: rgba(255,255,255,.18); }
.rf-back:active { transform: scale(.96); }

.rf-title { font-size: 1.55rem; letter-spacing: 3px; margin: 0 0 8px; font-weight: 700; }
.rf-hint { margin: 0 0 18px; font-size: .88rem; color: rgba(200,212,255,.62); line-height: 1.6; }

.rf-setup { display: flex; flex-direction: column; gap: 10px; margin-bottom: 16px; text-align: left; }
.rf-group { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.rf-group label { font-size: .85rem; color: rgba(200,212,255,.7); min-width: 58px; }
.rf-group input[type="number"] {
  width: 86px;
  padding: 8px 10px;
  font-size: .95rem;
  border-radius: 8px;
  border: 1px solid rgba(255,255,255,.18);
  background: rgba(255,255,255,.07);
  color: #fff;
  outline: none;
  font-family: inherit;
  transition: border-color .2s, background .2s;
}
.rf-group input[type="number"]:focus {
  border-color: #6ea8ff;
  background: rgba(110,168,255,.12);
}
.rf-sep { color: rgba(200,212,255,.5); }
.rf-mini {
  padding: 8px 14px;
  font-size: .85rem;
  border-radius: 8px;
  background: rgba(110,168,255,.25);
  color: #cfe0ff;
  border: 1px solid rgba(110,168,255,.4);
  cursor: pointer;
  font-weight: 600;
  font-family: inherit;
  transition: background .2s, transform .12s;
}
.rf-mini:hover { background: rgba(110,168,255,.4); }
.rf-mini:active { transform: scale(.97); }

.rf-inputs { display: grid; gap: 10px; margin: 14px 0 10px; }
.rf-inputs input {
  width: 100%;
  padding: 12px 8px;
  font-size: 1.05rem;
  font-family: inherit;
  text-align: center;
  border-radius: 12px;
  border: 1px solid rgba(255,255,255,.18);
  background: rgba(255,255,255,.07);
  color: #fff;
  outline: none;
  transition: border-color .2s, background .2s, box-shadow .2s;
}
.rf-inputs input::placeholder { color: rgba(255,255,255,.25); }
.rf-inputs input:focus {
  border-color: #6ea8ff;
  background: rgba(110,168,255,.15);
  box-shadow: 0 0 0 3px rgba(110,168,255,.18);
}

.rf-tip { min-height: 1.2em; margin: 6px 0 12px; font-size: .85rem; color: #ff8b8b; }

.rf-actions { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
.rf-primary, .rf-ghost {
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  border: none;
  border-radius: 12px;
  padding: 12px 24px;
  transition: transform .15s, background .2s, box-shadow .2s;
}
.rf-primary:active, .rf-ghost:active { transform: scale(.97); }
.rf-primary {
  background: linear-gradient(135deg, #5b8dff, #8b5cf6);
  color: #fff;
  box-shadow: 0 8px 20px rgba(91,141,255,.35);
}
.rf-primary:hover { box-shadow: 0 10px 26px rgba(91,141,255,.5); }
.rf-ghost {
  background: rgba(255,255,255,.08);
  color: #dfe6ff;
  border: 1px solid rgba(255,255,255,.15);
}
.rf-ghost:hover { background: rgba(255,255,255,.16); }

.rf-board { display: grid; gap: 10px; margin: 18px 0 6px; }
.rf-card { aspect-ratio: 1 / 1; perspective: 1000px; cursor: pointer; }
.rf-inner {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transition: transform .55s cubic-bezier(.4,.1,.2,1);
}
.rf-flipped .rf-inner { transform: rotateY(180deg); }
.rf-card:not(.rf-flipped):hover .rf-inner { transform: scale(1.035); }

.rf-face {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6px;
  border-radius: 14px;
  font-size: clamp(1.15rem, 5vw, 1.9rem);
  font-weight: 700;
  text-align: center;
  word-break: break-all;
  user-select: none;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  overflow: hidden;
}
.rf-backface {
  background: linear-gradient(145deg, #3b4b8a, #212a4d);
  border: 1px solid rgba(255,255,255,.16);
  color: #9fb4ff;
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.04), 0 6px 16px rgba(0,0,0,.35);
}
.rf-backface::after {
  content: "";
  position: absolute;
  inset: 7px;
  border-radius: 9px;
  border: 1px dashed rgba(255,255,255,.13);
}
.rf-front {
  transform: rotateY(180deg);
  background: linear-gradient(145deg, #ffffff, #e3eaff);
  color: #1b2340;
  border: 1px solid rgba(255,255,255,.75);
  box-shadow: 0 8px 22px rgba(0,0,0,.32);
}

.rf-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
  margin: 16px 0 18px;
  min-height: 36px;
}
.rf-tag {
  padding: 6px 14px;
  border-radius: 20px;
  font-size: .95rem;
  font-weight: 600;
  background: rgba(255,255,255,.08);
  border: 1px solid rgba(255,255,255,.15);
  color: rgba(220,230,255,.55);
  transition: all .3s ease;
  word-break: break-all;
  max-width: 100%;
}
.rf-hl {
  background: linear-gradient(135deg, #5b8dff, #8b5cf6);
  border-color: transparent;
  color: #fff;
  box-shadow: 0 4px 14px rgba(91,141,255,.45);
  transform: translateY(-2px) scale(1.05);
}
`;

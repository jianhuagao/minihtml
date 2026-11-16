// components/YuXiaXie.tsx
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/* ====================== 图案数据 ====================== */
type FaceId = "fish" | "shrimp" | "crab" | "coin" | "gourd" | "chicken";

const FACES: { id: FaceId; name: string }[] = [
  { id: "fish", name: "鱼" },
  { id: "shrimp", name: "虾" },
  { id: "crab", name: "蟹" },
  { id: "coin", name: "金钱" },
  { id: "gourd", name: "葫芦" },
  { id: "chicken", name: "鸡" },
];

const ICONS: Record<FaceId, React.ReactNode> = {
  fish: (
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <path d="M72 50 L94 29 L94 71 Z" fill="#ff5a5f" />
      <path d="M36 33 L46 13 L57 33 Z" fill="#e23b41" />
      <path d="M40 70 L48 86 L57 70 Z" fill="#e23b41" />
      <ellipse cx="42" cy="52" rx="30" ry="19" fill="#ff5a5f" />
      <circle cx="27" cy="47" r="5" fill="#fff" />
      <circle cx="27" cy="47" r="2.4" fill="#2b2b2b" />
    </svg>
  ),
  shrimp: (
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M72 26 C42 20 24 44 30 64 C34 78 50 84 62 76"
        fill="none"
        stroke="#ff8c42"
        strokeWidth="21"
        strokeLinecap="round"
      />
      <path d="M62 76 L48 94 L74 92 Z" fill="#ffb26b" />
      <circle cx="66" cy="24" r="5" fill="#fff" />
      <circle cx="66" cy="24" r="2.4" fill="#2b2b2b" />
    </svg>
  ),
  crab: (
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M24 62 L8 74 M26 72 L12 86 M76 62 L92 74 M74 72 L88 86"
        stroke="#ff7043"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <circle cx="16" cy="34" r="10" fill="#ff7043" />
      <circle cx="84" cy="34" r="10" fill="#ff7043" />
      <ellipse cx="50" cy="58" rx="27" ry="21" fill="#ff7043" />
      <line
        x1="41"
        y1="42"
        x2="37"
        y2="29"
        stroke="#ff7043"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <line
        x1="59"
        y1="42"
        x2="63"
        y2="29"
        stroke="#ff7043"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <circle cx="37" cy="27" r="5" fill="#fff" />
      <circle cx="37" cy="27" r="2.4" fill="#2b2b2b" />
      <circle cx="63" cy="27" r="5" fill="#fff" />
      <circle cx="63" cy="27" r="2.4" fill="#2b2b2b" />
    </svg>
  ),
  coin: (
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <path
        fillRule="evenodd"
        fill="#f5c542"
        d="M50 12a38 38 0 1 0 0 76a38 38 0 1 0 0-76Z M40 40h20v20H40Z"
      />
      <circle
        cx="50"
        cy="50"
        r="30"
        fill="none"
        stroke="#d99e1a"
        strokeWidth="2.5"
      />
      <rect
        x="40"
        y="40"
        width="20"
        height="20"
        fill="none"
        stroke="#d99e1a"
        strokeWidth="2.5"
      />
    </svg>
  ),
  gourd: (
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <rect x="45" y="12" width="10" height="15" rx="5" fill="#8d6e63" />
      <circle cx="50" cy="38" r="16" fill="#66bb6a" />
      <circle cx="50" cy="68" r="23" fill="#66bb6a" />
      <path
        d="M34 54 Q50 62 66 54"
        stroke="#43a047"
        strokeWidth="3"
        fill="none"
      />
    </svg>
  ),
  chicken: (
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="52" cy="66" rx="26" ry="21" fill="#ffa726" />
      <path d="M40 24 q3 -13 9 -5 q2 -12 9 -3 q7 -7 9 6" fill="#e53935" />
      <circle cx="52" cy="36" r="16" fill="#ffa726" />
      <path d="M66 34 L82 40 L66 46 Z" fill="#f57c00" />
      <circle cx="46" cy="33" r="3.2" fill="#fff" />
      <circle cx="46" cy="33" r="1.6" fill="#2b2b2b" />
    </svg>
  ),
};

/* ====================== 常量 ====================== */
const CHIP_VALUES = [1, 2, 5, 10, 20, 50];
const START_BALANCE = 1000;
const MAX_BALANCE = 99999999;

const rndFace = (): FaceId =>
  FACES[Math.floor(Math.random() * FACES.length)].id;
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const fmt = (n: number) => n.toLocaleString("zh-CN");

export default function YuXiaXie({ onBack }: { onBack?: () => void }) {
  const [balance, setBalance] = useState(START_BALANCE);
  const [bets, setBets] = useState<Record<string, number>>({});
  const [currentChip, setCurrentChip] = useState(1);
  const [rolling, setRolling] = useState(false);

  // 初始用固定骰面，避免 SSR hydration mismatch；挂载后再异步随机化
  const [dice, setDice] = useState<FaceId[]>(["fish", "shrimp", "crab"]);
  const [rollId, setRollId] = useState(0);

  const [msg, setMsg] = useState("选好筹码，左键点击格子下注");
  const [msgKey, setMsgKey] = useState(0);

  const [editingBalance, setEditingBalance] = useState(false);
  const [balanceDraft, setBalanceDraft] = useState("");

  const [resetConfirm, setResetConfirm] = useState(false);
  const [winFaces, setWinFaces] = useState<string[]>([]);
  const [bumpFace, setBumpFace] = useState<string | null>(null);

  const longPressRef = useRef(false);
  const lpTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bumpTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const balanceInputRef = useRef<HTMLInputElement | null>(null);
  const rollRef = useRef<() => Promise<void>>(async () => {});

  const sumBets = useMemo(
    () => Object.values(bets).reduce((a, b) => a + b, 0),
    [bets],
  );

  const showMsg = useCallback((text: string) => {
    setMsg(text);
    setMsgKey((k) => k + 1);
  }, []);

  /* ---------- 挂载后随机化骰面（异步，避免 effect 中同步 setState） ---------- */
  useEffect(() => {
    const t = setTimeout(() => {
      setDice([rndFace(), rndFace(), rndFace()]);
    }, 0);
    return () => clearTimeout(t);
  }, []);

  /* ---------- 余额编辑 ---------- */
  const startEditBalance = () => {
    if (editingBalance) return;
    setBalanceDraft(String(balance));
    setEditingBalance(true);
  };

  useEffect(() => {
    if (editingBalance) {
      balanceInputRef.current?.focus();
      balanceInputRef.current?.select();
    }
  }, [editingBalance]);

  const commitBalance = () => {
    if (!editingBalance) return;
    const raw = balanceDraft.trim();
    const v = Math.floor(Number(raw));
    setEditingBalance(false);

    if (raw === "" || !Number.isFinite(v) || v < 0) {
      showMsg("余额输入无效，已保持原值");
      return;
    }
    const next = Math.min(v, MAX_BALANCE);
    setBalance(next);
    showMsg(`余额已设为 ${fmt(next)}`);
  };

  const cancelEditBalance = () => {
    if (!editingBalance) return;
    setEditingBalance(false);
  };

  /* ---------- 下注 / 撤回 ---------- */
  const triggerBump = (face: string) => {
    setBumpFace(face);
    if (bumpTimer.current) clearTimeout(bumpTimer.current);
    bumpTimer.current = setTimeout(() => setBumpFace(null), 280);
  };

  const placeBet = (faceId: string) => {
    if (rolling) return;
    if (balance < currentChip) {
      showMsg("余额不足啦，试试小一点的筹码");
      return;
    }
    setBalance((b) => b - currentChip);
    setBets((prev) => ({
      ...prev,
      [faceId]: (prev[faceId] || 0) + currentChip,
    }));
    triggerBump(faceId);
  };

  const withdrawFace = (faceId: string) => {
    if (rolling) return;
    const amount = bets[faceId] || 0;
    if (!amount) return;

    setBalance((b) => b + amount);
    setBets((prev) => {
      const next = { ...prev };
      delete next[faceId];
      return next;
    });

    const name = FACES.find((f) => f.id === faceId)?.name ?? "";
    showMsg(`已撤回「${name}」的 ${fmt(amount)} 筹码`);
  };

  const clearBets = () => {
    if (rolling) return;
    const staked = sumBets;
    if (!staked) {
      showMsg("当前没有下注");
      return;
    }
    setBalance((b) => b + staked);
    setBets({});
    showMsg(`已清空下注，退回 ${fmt(staked)} 筹码`);
  };

  /* ---------- 格子交互 ---------- */
  const handleCellClick = (faceId: string) => {
    if (longPressRef.current) {
      longPressRef.current = false;
      return;
    }
    placeBet(faceId);
  };

  const handleContextMenu = (e: React.MouseEvent, faceId: string) => {
    e.preventDefault();
    withdrawFace(faceId);
  };

  const handleTouchStart = (faceId: string) => {
    if (lpTimer.current) clearTimeout(lpTimer.current);
    longPressRef.current = false;
    lpTimer.current = setTimeout(() => {
      longPressRef.current = true;
      withdrawFace(faceId);
      if (typeof navigator !== "undefined" && navigator.vibrate)
        navigator.vibrate(15);
    }, 500);
  };

  const cancelLongPress = () => {
    if (lpTimer.current) clearTimeout(lpTimer.current);
  };

  const handleTouchEnd = () => {
    cancelLongPress();
    setTimeout(() => {
      longPressRef.current = false;
    }, 350);
  };

  /* ---------- 重置 ---------- */
  const cancelResetConfirm = useCallback(() => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
    setResetConfirm(false);
  }, []);

  const resetGame = () => {
    setBalance(START_BALANCE);
    setBets({});
    setWinFaces([]);
    showMsg(`已重置，余额 ${fmt(START_BALANCE)}`);
  };

  const handleResetClick = () => {
    if (rolling) return;
    if (!resetConfirm) {
      setResetConfirm(true);
      if (resetTimer.current) clearTimeout(resetTimer.current);
      resetTimer.current = setTimeout(() => setResetConfirm(false), 3000);
      showMsg("再点一次「确认重置」即可重新开始（3 秒内有效）");
      return;
    }
    cancelResetConfirm();
    resetGame();
  };

  /* ---------- 结算 ---------- */
  const settle = (
    result: FaceId[],
    staked: number,
    betsAtRoll: Record<string, number>,
  ) => {
    const counts: Record<string, number> = {};
    result.forEach((f) => {
      counts[f] = (counts[f] || 0) + 1;
    });

    let payout = 0;
    const winners: string[] = [];

    FACES.forEach((f) => {
      const bet = betsAtRoll[f.id] || 0;
      const hit = counts[f.id] || 0;
      if (bet > 0 && hit > 0) {
        payout += bet * (hit + 1);
        winners.push(f.id);
      }
    });

    setBalance((b) => b + payout);
    setWinFaces(winners);
    setBets({});

    const net = payout - staked;
    if (payout === 0) {
      showMsg("😅 一个都没中，换个手气再试试");
    } else if (net > 0) {
      showMsg(`🎉 中了 ${fmt(payout)} 点，净赚 ${fmt(net)} 点！`);
    } else if (net === 0) {
      showMsg(`保本啦，收回 ${fmt(payout)} 点`);
    } else {
      showMsg(`中了 ${fmt(payout)} 点，净输 ${fmt(-net)} 点`);
    }
  };

  /* ---------- 摇骰子 ---------- */
  const roll = async () => {
    if (rolling) return;
    cancelResetConfirm();

    const staked = sumBets;
    if (staked === 0) {
      showMsg("先下注再摇骰子哦～");
      return;
    }

    const betsAtRoll = { ...bets };

    setRolling(true);
    setWinFaces([]);
    showMsg("摇骰中……");

    const spinTimer = setInterval(() => {
      setDice([rndFace(), rndFace(), rndFace()]);
    }, 70);

    await sleep(1000);
    clearInterval(spinTimer);

    const result: FaceId[] = [rndFace(), rndFace(), rndFace()];
    setDice(result);
    setRolling(false);
    setRollId((id) => id + 1);

    await sleep(320);
    settle(result, staked, betsAtRoll);
  };

  /* ---------- 每次渲染后同步最新的 roll 到 ref（供键盘监听使用） ---------- */
  useEffect(() => {
    rollRef.current = roll;
  });

  /* ---------- 空格键摇骰 ---------- */
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Space" && e.key !== " " && e.key !== "Spacebar") return;
      const t = e.target as HTMLElement | null;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      e.preventDefault();
      void rollRef.current();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  /* ---------- 卸载清理定时器 ---------- */
  useEffect(() => {
    return () => {
      if (lpTimer.current) clearTimeout(lpTimer.current);
      if (bumpTimer.current) clearTimeout(bumpTimer.current);
      if (resetTimer.current) clearTimeout(resetTimer.current);
    };
  }, []);

  /* ====================== 渲染 ====================== */
  return (
    <>
      <style>{CSS}</style>
      <div className="yxx-wrap">
        {onBack && (
          <button type="button" className="yxx-back" onClick={onBack}>
            ← 返回
          </button>
        )}

        <div className="yxx-app">
          <header className="yxx-head">
            <h1>鱼虾蟹</h1>
            <p className="yxx-sub">潮汕民间骰子游戏 · 纯属娱乐</p>
          </header>

          <div className="yxx-stats">
            <div className="yxx-stat">
              <span>余额</span>
              {editingBalance ? (
                <input
                  ref={balanceInputRef}
                  className="yxx-bal-input"
                  type="number"
                  min={0}
                  step={1}
                  inputMode="numeric"
                  autoComplete="off"
                  value={balanceDraft}
                  onChange={(e) => setBalanceDraft(e.target.value)}
                  onBlur={commitBalance}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      commitBalance();
                    } else if (e.key === "Escape") {
                      e.preventDefault();
                      cancelEditBalance();
                    }
                  }}
                />
              ) : (
                <b
                  className="yxx-val"
                  title="点击修改余额"
                  onClick={startEditBalance}
                >
                  {fmt(balance)}
                </b>
              )}
            </div>
            <div className="yxx-stat">
              <span>本局下注</span>
              <b>{fmt(sumBets)}</b>
            </div>
          </div>

          <div className="yxx-stage">
            <div className="yxx-dice">
              {dice.map((face, i) => (
                <div
                  key={`${rollId}-${i}`}
                  className={"yxx-die " + (rolling ? "yxx-shaking" : "yxx-pop")}
                >
                  {ICONS[face]}
                </div>
              ))}
            </div>
            <div key={msgKey} className="yxx-msg">
              {msg}
            </div>
          </div>

          <div className="yxx-board">
            {FACES.map((f) => {
              const amount = bets[f.id] || 0;
              return (
                <div
                  key={f.id}
                  className={[
                    "yxx-cell",
                    amount > 0 ? "yxx-active" : "",
                    bumpFace === f.id ? "yxx-bump" : "",
                    winFaces.includes(f.id) ? "yxx-win" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() => handleCellClick(f.id)}
                  onContextMenu={(e) => handleContextMenu(e, f.id)}
                  onTouchStart={() => handleTouchStart(f.id)}
                  onTouchMove={cancelLongPress}
                  onTouchCancel={cancelLongPress}
                  onTouchEnd={handleTouchEnd}
                >
                  <div className="yxx-icon">{ICONS[f.id]}</div>
                  <div className="yxx-name">{f.name}</div>
                  <div
                    className={"yxx-badge" + (amount > 0 ? " yxx-show" : "")}
                  >
                    {fmt(amount)}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="yxx-chips">
            {CHIP_VALUES.map((v) => {
              const tier = v >= 50 ? "yxx-tier-c" : v >= 10 ? "yxx-tier-b" : "";
              return (
                <button
                  key={v}
                  type="button"
                  className={[
                    "yxx-chip",
                    tier,
                    v === currentChip ? "yxx-sel" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() => {
                    if (rolling) return;
                    setCurrentChip(v);
                  }}
                >
                  {v}
                </button>
              );
            })}
          </div>

          <div className="yxx-actions">
            <button
              type="button"
              className="yxx-btn yxx-ghost"
              onClick={clearBets}
              disabled={rolling}
            >
              清空
            </button>
            <button
              type="button"
              className="yxx-btn yxx-primary"
              onClick={() => void roll()}
              disabled={rolling}
            >
              摇 骰 子 <kbd>空格</kbd>
            </button>
            <button
              type="button"
              className={
                "yxx-btn yxx-ghost" + (resetConfirm ? " yxx-confirm" : "")
              }
              onClick={handleResetClick}
              disabled={rolling}
            >
              {resetConfirm ? "确认重置?" : "重置"}
            </button>
          </div>

          <p className="yxx-tips">
            <em>左键</em>点击格子下注，<em>右键</em>
            （或长按）撤回该格子的全部筹码
            <br />
            押中 1 个图案赔 1 倍，2 个赔 2 倍，3 个赔 3 倍（均含本金）
            <br />
            <em>空格键</em>摇骰子 · 点击余额可修改 · 重置需二次确认
            <br />
            本游戏为虚拟筹码，仅供娱乐，请勿用于任何形式的赌博。
          </p>
        </div>
      </div>
    </>
  );
}

const CSS = `
.yxx-wrap {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  padding: 18px 14px 40px;
  background: radial-gradient(circle at 50% -10%, #4a1e10 0%, #1a0b06 55%, #0d0603 100%);
  color: #f5e6c8;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
  -webkit-tap-highlight-color: transparent;
  box-sizing: border-box;
}
.yxx-wrap *, .yxx-wrap *::before, .yxx-wrap *::after { box-sizing: border-box; }
.yxx-app { width: 100%; max-width: 500px; }

.yxx-back {
  position: fixed;
  top: 16px;
  left: 16px;
  z-index: 20;
  padding: 8px 14px;
  border-radius: 10px;
  background: rgba(255,255,255,.08);
  border: 1px solid rgba(245,197,66,.3);
  color: #f5e6c8;
  font: inherit;
  font-size: .85rem;
  font-weight: 600;
  cursor: pointer;
  backdrop-filter: blur(8px);
  transition: background .2s ease, transform .12s ease;
}
.yxx-back:hover { background: rgba(255,255,255,.18); }
.yxx-back:active { transform: scale(.96); }

.yxx-head { text-align: center; margin-bottom: 14px; }
.yxx-head h1 {
  margin: 0;
  font-size: 30px;
  letter-spacing: 8px;
  text-indent: 8px;
  background: linear-gradient(180deg, #fff3c4, #f5c542 45%, #c98b12);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  text-shadow: 0 2px 12px rgba(245,197,66,.25);
}
.yxx-sub { margin: 6px 0 0; font-size: 12px; color: #a98d63; letter-spacing: 2px; }

.yxx-stats { display: flex; gap: 10px; margin-bottom: 14px; }
.yxx-stat {
  flex: 1;
  background: rgba(255,255,255,.045);
  border: 1px solid rgba(245,197,66,.2);
  border-radius: 12px;
  padding: 8px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 46px;
}
.yxx-stat > span:first-child { font-size: 12px; color: #b39a72; }
.yxx-stat b { font-size: 19px; color: #f5c542; font-variant-numeric: tabular-nums; }
.yxx-val {
  cursor: pointer;
  border-bottom: 1px dashed rgba(245,197,66,.45);
  padding-bottom: 1px;
  transition: color .15s, border-color .15s;
}
.yxx-val:hover { color: #ffe27a; border-color: #f5c542; }
.yxx-val::after {
  content: "✎";
  font-size: 10px;
  margin-left: 4px;
  opacity: .5;
  vertical-align: 2px;
}
.yxx-bal-input {
  width: 92px;
  background: rgba(0,0,0,.45);
  border: 1px solid #f5c542;
  border-radius: 7px;
  color: #f5c542;
  font-size: 17px;
  font-weight: 800;
  font-family: inherit;
  padding: 2px 6px;
  text-align: right;
  outline: none;
  font-variant-numeric: tabular-nums;
  -moz-appearance: textfield;
}
.yxx-bal-input::-webkit-outer-spin-button,
.yxx-bal-input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }

.yxx-stage {
  background: linear-gradient(180deg, rgba(255,255,255,.05), rgba(0,0,0,.15));
  border: 1px solid rgba(245,197,66,.18);
  border-radius: 18px;
  padding: 18px 14px 14px;
  margin-bottom: 14px;
}
.yxx-dice { display: flex; gap: 12px; justify-content: center; }
.yxx-die {
  width: 82px;
  height: 82px;
  background: linear-gradient(150deg, #fffdf3, #ecdfc2);
  border-radius: 16px;
  box-shadow: 0 5px 0 #b9a97f, 0 12px 24px rgba(0,0,0,.55), inset 0 1px 0 #fff;
  display: grid;
  place-items: center;
  padding: 8px;
}
.yxx-die svg { width: 100%; height: 100%; display: block; }

@keyframes yxx-shake {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  25% { transform: translateY(-9px) rotate(-7deg); }
  75% { transform: translateY(7px) rotate(7deg); }
}
.yxx-shaking { animation: yxx-shake .16s infinite; }

@keyframes yxx-pop {
  0% { transform: scale(.55) rotate(-12deg); }
  60% { transform: scale(1.14) rotate(4deg); }
  100% { transform: scale(1) rotate(0deg); }
}
.yxx-pop { animation: yxx-pop .32s cubic-bezier(.34,1.56,.64,1); }

.yxx-msg {
  margin-top: 14px;
  text-align: center;
  font-size: 14px;
  min-height: 22px;
  color: #e8d5a8;
  letter-spacing: .5px;
  animation: yxx-msg-in .3s ease;
}
@keyframes yxx-msg-in {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}

.yxx-board {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-bottom: 16px;
}
.yxx-cell {
  position: relative;
  background: rgba(255,255,255,.04);
  border: 1.5px solid rgba(245,197,66,.25);
  border-radius: 14px;
  padding: 10px 6px 9px;
  text-align: center;
  cursor: pointer;
  user-select: none;
  touch-action: manipulation;
  transition: background .18s, border-color .18s, box-shadow .18s;
}
.yxx-cell:hover {
  background: rgba(245,197,66,.1);
  border-color: rgba(245,197,66,.55);
}
.yxx-active {
  background: rgba(245,197,66,.15);
  border-color: #f5c542;
  box-shadow: 0 0 16px rgba(245,197,66,.22), inset 0 0 16px rgba(245,197,66,.08);
}
.yxx-icon { height: 44px; display: grid; place-items: center; pointer-events: none; }
.yxx-icon svg { width: 42px; height: 42px; display: block; }
.yxx-name {
  font-size: 12.5px;
  color: #cbb389;
  margin-top: 4px;
  letter-spacing: 1px;
  pointer-events: none;
}
.yxx-badge {
  position: absolute;
  top: -7px;
  right: -7px;
  min-width: 26px;
  height: 20px;
  padding: 0 6px;
  border-radius: 10px;
  background: linear-gradient(150deg, #ffd75e, #dd9f08);
  color: #4a2c00;
  font-size: 11px;
  font-weight: 800;
  display: none;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 6px rgba(0,0,0,.5);
  font-variant-numeric: tabular-nums;
  pointer-events: none;
}
.yxx-show { display: flex; }

@keyframes yxx-bump {
  0% { transform: scale(1); }
  40% { transform: scale(1.09); }
  100% { transform: scale(1); }
}
.yxx-bump { animation: yxx-bump .25s ease; }

@keyframes yxx-win {
  0% { box-shadow: 0 0 0 0 rgba(245,197,66,.9); }
  100% { box-shadow: 0 0 0 18px rgba(245,197,66,0); }
}
.yxx-win { animation: yxx-win .7s ease-out 2; border-color: #ffe27a; }

.yxx-chips {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 8px;
  margin-bottom: 16px;
}
.yxx-chip {
  width: 100%;
  max-width: 56px;
  aspect-ratio: 1 / 1;
  justify-self: center;
  border-radius: 50%;
  border: 3px dashed rgba(255,255,255,.5);
  background: linear-gradient(150deg, #c9302c, #8a1a1a);
  color: #ffe9b0;
  font-size: 13px;
  font-weight: 800;
  cursor: pointer;
  font-family: inherit;
  padding: 0;
  transition: transform .16s, box-shadow .16s;
  box-shadow: 0 4px 10px rgba(0,0,0,.45), inset 0 2px 6px rgba(255,255,255,.18);
  font-variant-numeric: tabular-nums;
}
.yxx-tier-b { background: linear-gradient(150deg, #3a6fd8, #1d3f8a); color: #e6efff; }
.yxx-tier-c { background: linear-gradient(150deg, #f5c542, #b8860b); color: #3a1f00; }
.yxx-sel {
  transform: translateY(-6px);
  box-shadow: 0 0 0 3px #f5c542, 0 10px 18px rgba(0,0,0,.55), inset 0 2px 6px rgba(255,255,255,.25);
}
.yxx-chip:active { transform: translateY(-2px) scale(.96); }

.yxx-actions { display: flex; gap: 10px; }
.yxx-btn {
  flex: 1;
  padding: 14px 10px;
  border-radius: 13px;
  border: none;
  font-size: 16px;
  font-weight: 800;
  letter-spacing: 2px;
  cursor: pointer;
  font-family: inherit;
  transition: transform .1s, box-shadow .1s, opacity .2s, background .2s, border-color .2s;
}
.yxx-primary {
  background: linear-gradient(160deg, #ffd75e, #e0a300);
  color: #3a1f00;
  box-shadow: 0 4px 0 #a97a12, 0 10px 20px rgba(0,0,0,.45);
}
.yxx-primary:active:not(:disabled) { transform: translateY(4px); box-shadow: 0 0 0 #a97a12; }
.yxx-ghost {
  flex: 0 0 auto;
  padding: 14px 15px;
  font-size: 14px;
  letter-spacing: 1px;
  background: rgba(255,255,255,.06);
  color: #cbb389;
  border: 1px solid rgba(245,197,66,.25);
}
.yxx-ghost:active:not(:disabled) { transform: scale(.97); }
.yxx-confirm {
  background: rgba(201,48,44,.22);
  border-color: #c9302c;
  color: #ff9f9f;
  animation: yxx-bump .3s ease;
}
.yxx-btn:disabled { opacity: .45; cursor: not-allowed; }
.yxx-btn kbd {
  font-family: inherit;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0;
  background: rgba(0,0,0,.22);
  border-radius: 5px;
  padding: 2px 5px;
  margin-left: 4px;
  vertical-align: 2px;
}

.yxx-tips {
  margin: 16px 0 0;
  font-size: 11.5px;
  line-height: 1.75;
  color: #7d6a4d;
  text-align: center;
}
.yxx-tips em { color: #a98d63; font-style: normal; }

@media (max-width: 380px) {
  .yxx-die { width: 68px; height: 68px; }
  .yxx-head h1 { font-size: 25px; }
  .yxx-chip { font-size: 12px; border-width: 2.5px; }
  .yxx-ghost { padding: 14px 12px; font-size: 13px; }
}
`;

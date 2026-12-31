"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Celebrate, Icon } from "./Art";
import { play } from "../sound";

const faces = ["鱼", "虾", "蟹", "金钱", "葫芦", "鸡"];
const chips = [1, 2, 5, 10, 20, 50];
const initial = 1000;
const format = (value: number) => value.toLocaleString("zh-CN");
const firstDice = [0, 1, 2];
const orientations = [
  "0deg,0deg",
  "0deg,-90deg",
  "0deg,-180deg",
  "0deg,90deg",
  "-90deg,0deg",
  "90deg,0deg",
];
const durations = [830, 970, 1110];

function Face({ id }: { id: number }) {
  return (
    <span
      aria-hidden
      className="face"
      style={{ backgroundPosition: `${(id % 3) * 50}% ${id < 3 ? 0 : 100}%` }}
    />
  );
}

function Die({
  id,
  rolling,
  index,
}: {
  id: number;
  rolling: boolean;
  index: number;
}) {
  const [x, y] = orientations[id].split(",");
  return (
    <div className="die" role="img" aria-label={rolling ? "滚动中" : faces[id]}>
      <div
        className="tumble"
        style={{ animationDuration: durations[index] + "ms" }}
      >
        <div
          className="cube"
          style={{ transform: `rotateX(${x}) rotateY(${y})` }}
        >
          {faces.map((name, i) => (
            <div key={name} className={i === id ? "plane up" : "plane"}>
              <Face id={i} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

type Result = {
  counts: number[];
  stakes: number[];
  net: number;
  payout: number;
};

export default function YuXiaXie() {
  const [balance, setBalance] = useState(initial);
  const [draft, setDraft] = useState<string | null>(null);
  const [chip, setChip] = useState(1);
  const [stakes, setStakes] = useState<number[]>(faces.map(() => 0));
  const [dice, setDice] = useState(firstDice);
  const [rolling, setRolling] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [message, setMessage] = useState("");
  const [confirm, setConfirm] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const held = useRef(false);
  const total = stakes.reduce((a, b) => a + b, 0);

  useEffect(() => {
    if (!confirm) return;
    const timeout = setTimeout(() => setConfirm(false), 3000);
    return () => clearTimeout(timeout);
  }, [confirm]);

  function cancelHold() {
    if (timer.current) clearTimeout(timer.current);
  }
  useEffect(() => cancelHold, []);

  function editBalance() {
    if (draft === null) return;
    setDraft(null);
    const value = Math.floor(Number(draft));
    if (!draft.trim() || !Number.isFinite(value) || value < 0) {
      setMessage("请输入非负数字，余额未修改");
      return;
    }
    setBalance(Math.min(value, 99999999));
    setMessage("");
    setConfirm(false);
  }

  function bet(i: number) {
    if (rolling) return;
    setConfirm(false);
    if (balance < chip) {
      setMessage(
        balance === 0
          ? "余额不足，点击余额可修改点数"
          : "余额不足，试试更小的筹码",
      );
      return;
    }
    play("tap");
    setResult(null);
    setMessage("");
    setBalance((b) => b - chip);
    setStakes(stakes.with(i, stakes[i] + chip));
  }

  function withdraw(i?: number) {
    if (rolling) return;
    const amount = i === undefined ? total : stakes[i];
    if (!amount) return;
    play("tap");
    setBalance((b) => b + amount);
    setStakes(i === undefined ? faces.map(() => 0) : stakes.with(i, 0));
    setConfirm(false);
    setMessage(
      `已撤回${i === undefined ? "全部" : "「" + faces[i] + "」"}筹码 +${format(amount)}`,
    );
  }

  function reset() {
    play("tap");
    setConfirm(!confirm);
    if (!confirm) return;
    setBalance(initial);
    setStakes(faces.map(() => 0));
    setChip(1);
    setResult(null);
    setDice(firstDice);
    setMessage("已重置，余额 1,000 点");
  }

  function roll() {
    if (rolling || draft !== null) return;
    cancelHold();
    setConfirm(false);
    if (!total) {
      setMessage("先点击图案下注，再摇骰子");
      return;
    }
    play("roll");
    setResult(null);
    setDice(firstDice.map(() => Math.floor(Math.random() * faces.length)));
    setMessage("");
    setRolling(true);
  }

  // Keep stakes locked until the last die has landed and payment is complete.
  const settle = useEffectEvent(() => {
    const counts = faces.map((_, i) => dice.filter((id) => id === i).length);
    const payout = stakes.reduce(
      (sum, amount, i) => sum + (counts[i] ? amount * (1 + counts[i]) : 0),
      0,
    );
    setResult({ counts, stakes, payout, net: payout - total });
    setBalance((b) => b + payout);
    setStakes(faces.map(() => 0));
    setRolling(false);
    play(payout > total ? "win" : "tap");
  });
  useEffect(() => {
    if (!rolling) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timeout = setTimeout(
      settle,
      reduced ? 160 : Math.max(...durations) + 50,
    );
    return () => clearTimeout(timeout);
  }, [rolling]);

  const rollShortcut = useEffectEvent((e: KeyboardEvent) => {
    if (e.code !== "Space" || e.repeat || e.altKey || e.ctrlKey || e.metaKey)
      return;
    if (
      e.target instanceof Element &&
      e.target.closest("input,dialog,a,.toolbar")
    )
      return;
    e.preventDefault();
    roll();
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => rollShortcut(e);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const status = confirm
    ? "3 秒内再次点击「确认重置」"
    : rolling
      ? "摇骰中…"
      : message ||
        (result
          ? `收回 ${format(result.payout)} 点 · 本局 ${result.net > 0 ? "+" : ""}${format(result.net)} 点`
          : total
            ? "可以继续下注，或摇骰子开奖"
            : "选好筹码，点击图案下注");

  return (
    <>
      <section className="board panel">
        <div className="stats">
          <div>
            <Face id={3} />
            余额
            {draft === null ? (
              <button
                title="修改余额"
                onClick={() => setDraft(String(balance))}
                disabled={rolling}
              >
                {format(balance)}
                <Icon name="edit" size={15} />
              </button>
            ) : (
              <input
                aria-label="修改余额"
                autoFocus
                onFocus={(e) => e.target.select()}
                inputMode="numeric"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onBlur={editBalance}
                onKeyDown={(e) => {
                  if (e.key === "Enter") e.currentTarget.blur();
                  if (e.key === "Escape") setDraft(null);
                }}
              />
            )}
          </div>
          <div>
            本局下注 <strong>{format(total)}</strong>
          </div>
        </div>
        <div className={"stage" + (rolling ? " rolling" : "")}>
          <div className="dice-row">
            {dice.map((id, i) => (
              <Die key={i} index={i} id={id} rolling={rolling} />
            ))}
          </div>
          <p role="status">{status}</p>
        </div>
        <div className="tiles">
          {faces.map((name, i) => {
            const hits = result?.counts[i] || 0;
            const win = hits && result?.stakes[i];
            return (
              <button
                key={i}
                className={`tile ${stakes[i] ? "placed" : win ? "winner" : hits ? "hit" : ""}`}
                disabled={rolling}
                onPointerDown={(e) => {
                  cancelHold();
                  held.current = false;
                  if (e.button !== 0 || !stakes[i]) return;
                  timer.current = setTimeout(() => {
                    held.current = true;
                    withdraw(i);
                  }, 480);
                }}
                onPointerUp={cancelHold}
                onPointerCancel={cancelHold}
                onPointerLeave={cancelHold}
                onContextMenu={(e) => {
                  e.preventDefault();
                  cancelHold();
                  held.current = true;
                  withdraw(i);
                }}
                onClick={(e) => {
                  if (!held.current || e.detail === 0) bet(i);
                  held.current = false;
                }}
              >
                <Face id={i} />
                <span>{name}</span>
                {stakes[i] > 0 && <b key={stakes[i]}>{format(stakes[i])}</b>}
                {hits > 0 && <b>×{hits}</b>}
              </button>
            );
          })}
        </div>
        <div className="chips" role="group" aria-label="选择筹码">
          {chips.map((value) => (
            <button
              className="chip"
              key={value}
              aria-pressed={chip === value}
              disabled={rolling}
              onClick={() => {
                setChip(value);
                setMessage("");
                setConfirm(false);
                play("tap");
              }}
            >
              <span>{value}</span>
            </button>
          ))}
        </div>
        <div className="actions">
          <button
            className="press"
            onClick={() => withdraw()}
            disabled={rolling || total === 0}
          >
            <Icon name="undo" size={18} />
            清空
          </button>
          <button className="primary press" onClick={roll} disabled={rolling}>
            <Icon name="dice" size={20} />
            {rolling ? "摇骰中" : "摇骰子"}
            <kbd>空格</kbd>
          </button>
          <button className="press" onClick={reset} disabled={rolling}>
            {confirm ? (
              "确认重置"
            ) : (
              <>
                <Icon name="reset" size={19} />
                重置
              </>
            )}
          </button>
        </div>
        {result && result.net > 0 && <Celebrate />}
      </section>
      <p className="notice">右键或长按撤回 · 虚拟筹码，仅供娱乐</p>
    </>
  );
}

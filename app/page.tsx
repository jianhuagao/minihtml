// app/page.tsx
"use client";

import { useState } from "react";
import RandomFlip from "./components/RandomFlip";
import YuXiaXie from "./components/YuXiaXie";

type GameId = "flip" | "dice" | null;

export default function Home() {
  const [game, setGame] = useState<GameId>(null);

  if (game === "flip") return <RandomFlip onBack={() => setGame(null)} />;
  if (game === "dice") return <YuXiaXie onBack={() => setGame(null)} />;

  return (
    <>
      <style>{CSS}</style>
      <main className="pg-page">
        <div className="pg-inner">
          <header className="pg-header">
            <h1>小 游 戏 合 集</h1>
            <p>挑一个开始吧 · 纯属娱乐</p>
          </header>

          <div className="pg-grid">
            <button className="pg-card pg-blue" onClick={() => setGame("flip")}>
              <span className="pg-emoji">🃏</span>
              <h2>随机翻牌</h2>
              <p>自定义卡片数量与数值范围，翻开卡片揭晓答案</p>
              <span className="pg-cta">开始游戏 →</span>
            </button>

            <button className="pg-card pg-gold" onClick={() => setGame("dice")}>
              <span className="pg-emoji">🎲</span>
              <h2>鱼虾蟹</h2>
              <p>潮汕民间骰子游戏，虚拟筹码仅供娱乐</p>
              <span className="pg-cta">开始游戏 →</span>
            </button>
          </div>
        </div>
      </main>
    </>
  );
}

const CSS = `
.pg-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 20px;
  background: radial-gradient(circle at 50% -10%, #1e2a4a 0%, #0b0f1a 60%);
  color: #e8ecff;
  font-family: system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif;
  -webkit-tap-highlight-color: transparent;
}
.pg-inner { width: 100%; max-width: 760px; }
.pg-header { text-align: center; margin-bottom: 36px; }
.pg-header h1 {
  margin: 0;
  font-size: 1.9rem;
  letter-spacing: 6px;
  text-indent: 6px;
  font-weight: 800;
  background: linear-gradient(180deg, #ffffff, #8fb4ff 60%, #6c8fdd);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.pg-header p {
  margin: 10px 0 0;
  font-size: .85rem;
  color: rgba(180, 196, 235, .55);
  letter-spacing: 2px;
}
.pg-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 18px;
}
.pg-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
  padding: 26px 22px 22px;
  border-radius: 20px;
  border: 1px solid rgba(255,255,255,.1);
  background: rgba(255,255,255,.045);
  color: #e8ecff;
  font: inherit;
  cursor: pointer;
  overflow: hidden;
  transition: transform .2s ease, border-color .2s ease, box-shadow .2s ease, background .2s ease;
}
.pg-card::before {
  content: "";
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity .25s ease;
  pointer-events: none;
}
.pg-blue::before { background: radial-gradient(circle at 100% 0%, rgba(91,141,255,.28), transparent 65%); }
.pg-gold::before { background: radial-gradient(circle at 100% 0%, rgba(245,197,66,.26), transparent 65%); }
.pg-card:hover {
  transform: translateY(-4px);
  background: rgba(255,255,255,.07);
  border-color: rgba(255,255,255,.22);
}
.pg-card:hover::before { opacity: 1; }
.pg-blue:hover { box-shadow: 0 14px 34px rgba(91,141,255,.25); border-color: rgba(91,141,255,.55); }
.pg-gold:hover { box-shadow: 0 14px 34px rgba(245,197,66,.22); border-color: rgba(245,197,66,.55); }
.pg-card:active { transform: translateY(-1px) scale(.99); }
.pg-emoji { font-size: 2.4rem; line-height: 1; margin-bottom: 16px; filter: drop-shadow(0 6px 14px rgba(0,0,0,.45)); }
.pg-card h2 { margin: 0 0 8px; font-size: 1.25rem; letter-spacing: 2px; }
.pg-card p { margin: 0 0 18px; font-size: .83rem; line-height: 1.7; color: rgba(190,204,240,.6); }
.pg-cta { margin-top: auto; font-size: .85rem; font-weight: 700; letter-spacing: 1px; color: #9fb4ff; transition: color .2s ease, transform .2s ease; }
.pg-gold .pg-cta { color: #f5c542; }
.pg-card:hover .pg-cta { transform: translateX(4px); }
`;

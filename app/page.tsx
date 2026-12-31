"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Icon, Sky, Title } from "./components/Art";
import RandomFlip from "./components/RandomFlip";
import YuXiaXie from "./components/YuXiaXie";
import { play, setSound } from "./sound";

const games = {
  flip: {
    name: "随机翻牌",
    intro: "自定义数字，翻开未知惊喜",
    rules: [
      "设置 1 至 36 张牌。可输入每张牌的数值，也可以指定范围后随机填充，数值允许重复。",
      "开始后会随机洗牌。点一下翻开，再点一下盖回。下方亮起的数字对应当前翻开的牌。",
      "可以一次翻开全部卡片，或用同一组数字重新洗牌。",
    ],
  },
  dice: {
    name: "鱼虾蟹",
    intro: "经典潮汕骰戏，试试你的手气",
    rules: [
      "选好筹码，点击图案下注，可叠加。右键或长按图案可撤回该格全部筹码。",
      "点击摇骰子或按空格键开骰。图案出现 1、2、3 次，分别收回该格下注的 2、3、4 倍（含本金）。没出现的图案不返还筹码。",
      "点击余额可以修改点数。重置后恢复到 1,000 点，清除下注。筹码为虚拟点数，仅供娱乐。",
    ],
  },
};

function subscribe(change: () => void) {
  window.addEventListener("hashchange", change);
  return () => window.removeEventListener("hashchange", change);
}
function soundEnabled() {
  try {
    return localStorage.getItem("sound") !== "off";
  } catch {
    return true;
  }
}
function subscribeSound(change: () => void) {
  window.addEventListener("storage", change);
  return () => window.removeEventListener("storage", change);
}
function getGame() {
  const id = location.hash.slice(1);
  return id === "flip" || id === "dice" ? id : null;
}

export default function Home() {
  const game = useSyncExternalStore(subscribe, getGame, () => null);
  const storedSound = useSyncExternalStore(
    subscribeSound,
    soundEnabled,
    () => true,
  );
  const [fallback, setFallback] = useState<boolean | null>(null);
  const audio = fallback ?? storedSound;
  useEffect(() => {
    setSound(audio);
  }, [audio]);
  const [fullscreen, setFullscreen] = useState(false);
  const [canExpand, setCanExpand] = useState(false);
  const help = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    function sync() {
      setCanExpand(!!document.fullscreenEnabled);
      setFullscreen(!!document.fullscreenElement);
    }
    sync();
    document.addEventListener("fullscreenchange", sync);

    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = (game ? games[game].name : "小游戏合集") + " · 小玩铺";
    help.current?.close();
  }, [game]);

  function toggleSound() {
    try {
      localStorage.setItem("sound", audio ? "off" : "on");
      window.dispatchEvent(new Event("storage"));
    } catch {
      setFallback(!audio);
    }
    if (!audio) {
      setSound(true);
      play("tap");
    }
  }

  async function expand() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setCanExpand(false);
    }
  }

  return (
    <div className={`arcade ${game ?? "home"}`}>
      <Sky />
      <header className="toolbar">
        {game ? (
          <a href="#" className="back press" onClick={() => play("tap")}>
            <Icon name="back" size={20} />
            返回大厅
          </a>
        ) : (
          <div className="brand">
            <Image src="/icon.svg" width={49} height={42} alt="" />
            小玩铺
          </div>
        )}
        <div className="tools">
          {game && (
            <button
              className="round press"
              title="玩法说明"
              onClick={() => help.current?.showModal()}
            >
              <Icon name="help" size={25} />
            </button>
          )}
          <button
            className="round press"
            title={audio ? "关闭音效" : "打开音效"}
            onClick={toggleSound}
          >
            <Icon name={audio ? "sound" : "mute"} />
          </button>
          {canExpand && (
            <button
              className="round press"
              title={fullscreen ? "退出全屏" : "全屏"}
              onClick={expand}
            >
              <Icon name={fullscreen ? "shrink" : "expand"} />
            </button>
          )}
        </div>
      </header>
      {!game ? (
        <main className="lobby">
          <Title>小游戏合集</Title>
          <div className="games">
            {(["flip", "dice"] as const).map((id) => (
              <a
                className="cover"
                key={id}
                href={"#" + id}
                onClick={() => play("flip")}
              >
                <div className="picture">
                  <Image
                    src={`/${id}.webp`}
                    alt=""
                    width={1152}
                    height={768}
                    unoptimized
                    loading="eager"
                  />
                  <i />
                  <i />
                  <i />
                </div>
                <div className="caption">
                  <div>
                    <h2>{games[id].name}</h2>
                    <p>{games[id].intro}</p>
                  </div>
                  <span className="go">
                    <Icon name="arrow" size={30} />
                  </span>
                </div>
              </a>
            ))}
          </div>
          <footer>
            <span />
            纯属娱乐，开心就好
            <span />
          </footer>
        </main>
      ) : (
        <main className="game" key={game}>
          <Title>{games[game].name}</Title>
          {game === "flip" ? <RandomFlip /> : <YuXiaXie />}
          <dialog
            ref={help}
            aria-labelledby="guide"
            className="panel"
            onClick={(e) => {
              if (e.target === help.current) help.current.close();
            }}
          >
            <article>
              <button
                className="round press"
                title="关闭"
                onClick={() => help.current?.close()}
              >
                <Icon name="close" />
              </button>
              <h2 id="guide">{games[game].name}玩法</h2>
              <ol>
                {games[game].rules.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ol>
            </article>
          </dialog>
        </main>
      )}
    </div>
  );
}

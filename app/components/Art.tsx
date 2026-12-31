import type { CSSProperties } from "react";

const icons = {
  arrow: "M4 12h16m-7-7 7 7-7 7",
  back: "M20 12H4m7-7-7 7 7 7",
  sound: "M3 9v6h4l5 4V5L7 9H3ZM16 9q3 3 0 6m3-9q6 6 0 12",
  mute: "M3 9v6h4l5 4V5L7 9H3Zm13 1 5 5m-5 0 5-5",
  expand: "M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5",
  shrink: "M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4",
  help: "M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0ZM9.5 9a2.5 2.5 0 1 1 3.7 2.2Q12 12 12 13m0 3v.1",
  close: "M5 5l14 14M5 19 19 5",
  shuffle:
    "M3 6h2c6 0 8 12 13 12h3m-3-3 3 3-3 3M3 18h2q2 0 4-3M15 8q1-2 3-2h3m-3-3 3 3-3 3",
  edit: "m4 16 12-12q1-1 2 0l2 2q1 1 0 2L8 20l-5 1Zm10-10 4 4",
  undo: "M4 10h10a6 6 0 1 1 0 12h-3M9 5l-5 5 5 5",
  reset: "M4 10a8 8 0 1 1 1 7M4 4v6h6",
  minus: "M5 12h14",
  plus: "M5 12h14m-7-7v14",
  bin: "M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7",
  dice: "M4 2h16q2 0 2 2v16q0 2-2 2H4q-2 0-2-2V4q0-2 2-2ZM7 7v.4M17 17v.4M12 12v.4M7 17v.4M17 7v.4",
};

export function Icon({
  name,
  size = 22,
}: {
  name: keyof typeof icons;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={icons[name]} />
    </svg>
  );
}

export function Star() {
  return (
    <svg viewBox="0 0 60 60" aria-hidden>
      <path
        d="M27 6q3-6 6 0l7 13 14 2q6 1 2 6L45 38l3 14q1 6-5 3l-13-7-13 7q-6 3-5-3l3-14L4 27q-4-5 2-6l14-2Z"
        fill="#ffce16"
        stroke="#211c3d"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path fill="#ffee67" d="m30 6 7 15 16 3-25 7-12 19 2-14-11-12 15-2Z" />
      <path
        d="m25 21 5-10"
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Title({ children }: { children: string }) {
  return (
    <h1 className="title" aria-label={children}>
      <span className="rays" />
      <span className="letters" aria-hidden>
        {children.split("").map((c, i) => (
          <span key={i} data-char={c}>
            {c}
          </span>
        ))}
      </span>
      <span className="rays" />
    </h1>
  );
}

export function Sky() {
  return (
    <div className="sky" aria-hidden>
      {[0, 1].map((i) => (
        <svg key={i} className="cloud" viewBox="0 0 540 320">
          <path
            id={"cloud" + i}
            d="M-6 10Q106-4 133 103C184 78 253 105 262 177Q354 145 388 237Q478 212 531 325H-6"
            fill="#fffdf4"
            stroke="#f9d06b"
            strokeWidth="4"
          />
          <use href={"#cloud" + i} y="24" fill="#fff" opacity=".45" />
        </svg>
      ))}
      {Array.from({ length: 16 }, (_, i) => (
        <i key={i}>{[0, 5, 11].includes(i) && <Star />}</i>
      ))}
    </div>
  );
}

export function Celebrate() {
  return (
    <div className="burst" aria-hidden>
      {Array.from({ length: 44 }, (_, i) => (
        <i
          key={i}
          style={
            {
              "--x": ((i * 37) % 101) - 50 + "vw",
              "--y": -(25 + ((i * 17) % 46)) + "vh",
              "--delay": (i % 7) * 0.04 + "s",
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

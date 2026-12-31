import {
  Globe,
  MapPin,
  LockKeyhole,
  MessageCircle,
  FilePenLine,
  Bike,
  Server,
  CheckCheck,
  CirclePlay,
  Search,
  Ticket,
  Radio,
} from "lucide-react";
import "./story-art.css";

const ink = "#202343",
  cream = "#fff7df",
  orange = "#ff9850",
  mint = "#57cdbb";
const scenes = {
  "concert-seat": ["#ffe1c7", "#f5ab8b", Ticket, "A12", "surprise"],
  "cricket-score": ["#cbf1dc", "#78ceaa", Radio, "+6", "joy"],
  upi: ["#dedbff", "#bab5ef", CheckCheck, "Paid once", "surprise"],
  maps: ["#d6ebff", "#9ac5f6", MapPin, "12 min", "think"],
  streaming: ["#e5dbfc", "#bba8ee", CirclePlay, "720p", "joy"],
  messages: ["#ffdfd8", "#faaea0", MessageCircle, "Sent", "joy"],
  traffic: ["#ffe8b8", "#f3be70", Server, "Busy", "surprise"],
  login: ["#d4e3ff", "#9eb6f1", LockKeyhole, "Signed in", "joy"],
  autocomplete: ["#ddf4ce", "#a4d489", Search, "ca…", "think"],
  address: ["#ceeff1", "#88ceda", Globe, "DNS", "think"],
  rider: ["#ffe4bf", "#f9b185", Bike, "2 min", "joy"],
  collaboration: ["#f5dae8", "#e8aeca", FilePenLine, "Draft", "think"],
} as const;

type Mood = "joy" | "surprise" | "think";
function Eyes({ mood }: { mood: Mood }) {
  return (
    <g className="dr-eyes">
      {[-1, 1].map((d) => (
        <g key={d} transform={`translate(${d * 20} 0)`}>
          {mood === "joy" ? (
            <path d="M-7 3 Q0 -10 7 3" fill="none" strokeWidth="5" />
          ) : (
            <>
              <ellipse
                rx={mood === "surprise" ? 9 : 7}
                ry="11"
                fill="white"
                strokeWidth="3"
              />
              <ellipse
                cx="3"
                cy="-1"
                rx="4.5"
                ry="7"
                fill={ink}
                stroke="none"
              />
              <circle cx="4" cy="-4" r="1.5" fill="white" stroke="none" />
              <path
                d={d === 1 ? "M-6 -18 L6 -21" : "M-7 -20 L5 -17"}
                fill="none"
                strokeWidth="4"
              />
            </>
          )}
        </g>
      ))}
    </g>
  );
}

export function Pip({ mood }: { mood: Mood }) {
  return (
    <g
      stroke={ink}
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M-26 -12 Q-86 -3 -85 -79 Q-34 -72 -26 -12" fill={orange} />
      <path
        d="M-85 -79 Q-83 -55 -77 -47 L-69 -55 L-67 -45 L-57 -67 Q-65 -76 -85 -79Z"
        fill={cream}
        strokeWidth="3"
      />
      <path d="M-17 -21 L-21 -5 M20 -23 L24 -5" strokeWidth="12" />
      <path d="M-30 -3 H-14 M18 -3 H35" strokeWidth="9" />
      <path
        d="M-37 -21 Q-40 -78 -6 -81 Q28 -88 38 -21 Q7 -8 -37 -21Z"
        fill="#5268dd"
      />
      <path
        d="M-35 -23 Q-2 -17 36 -24"
        fill="none"
        stroke="#9eaefe"
        strokeWidth="5"
      />
      <path d="M-30 -57 Q-60 -49 -47 -27 Q-37 -20 -31 -40" fill={orange} />
      <path d="M-22 -64 L-3 -38 L17 -64" fill={cream} />
      <g className="dr-arm">
        <path d="M31 -53 Q54 -37 65 -65" fill="none" strokeWidth="17" />
        <path
          d="M31 -53 Q54 -37 65 -65"
          fill="none"
          stroke={orange}
          strokeWidth="9"
        />
        <path
          d="M60 -66 Q54 -79 63 -76 Q69 -94 75 -82 L72 -73 Q81 -65 67 -59Z"
          fill={orange}
        />
      </g>
      <g className="dr-head">
        <path
          d="M-53 -118 Q-65 -159 -54 -163 Q-42 -166 -19 -143 Q1 -149 21 -143 Q48 -167 54 -159 Q60 -151 51 -117 L59 -97 Q62 -77 24 -66 Q-4 -55 -39 -73 Q-68 -84 -53 -118Z"
          fill={orange}
        />
        <path
          d="M-46 -131 L-49 -151 L-29 -137 M30 -136 L47 -150 L45 -130"
          fill="#c75740"
          stroke="none"
        />
        <path
          d="M-54 -98 Q-21 -107 5 -90 Q27 -105 56 -98 C55 -78 23 -66 1 -66 Q-42 -72 -54 -98"
          fill={cream}
          stroke="none"
        />
        <g transform="translate(6 -106)">
          <Eyes mood={mood} />
        </g>
        <path d="M0 -93 Q7 -96 14 -93 Q8 -83 0 -93" fill={ink} />
        {mood === "surprise" ? (
          <ellipse cx="7" cy="-79" rx="4" ry="5" fill={ink} />
        ) : (
          <path d="M-2 -84 Q6 -74 17 -85" fill="none" strokeWidth="3.5" />
        )}
      </g>
    </g>
  );
}

export function Luma({ mood }: { mood: Mood }) {
  return (
    <g
      stroke={ink}
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M-18 -30 V-8 M16 -30 V-8" strokeWidth="8" />
      <path d="M-27 -4 H-9 M9 -4 H30" strokeWidth="9" stroke="#d87d33" />
      <path d="M-37 -30 L-73 -24 L-49 -60" fill="#289993" />
      <path
        d="M-55 -69 Q-52 -127 4 -131 Q56 -130 56 -63 Q62 -16 7 -17 Q-52 -13 -55 -69"
        fill={mint}
      />
      <path
        d="M-21 -21 Q-28 -73 17 -73 Q51 -65 38 -28 Q18 -11 -21 -21Z"
        fill={cream}
        stroke="none"
      />
      <path
        d="M-46 -76 L-30 -39 Q-23 -26 -44 -30 Q-72 -44 -46 -76Z"
        fill="#299b94"
      />
      <g className="dr-arm">
        <path
          d="M44 -72 C81 -98 84 -87 73 -74 Q85 -64 52 -49Z"
          fill="#299b94"
        />
      </g>
      <g className="dr-head">
        <path
          d="M-48 -92 Q-60 -146 -17 -150 Q-65 -175 -20 -177 Q-2 -175 6 -153 Q5 -185 26 -178 Q40 -174 24 -153 Q66 -144 56 -90 C44 -65 -33 -65 -48 -92Z"
          fill={mint}
        />
        <path
          d="M-33 -107 Q-27 -145 8 -127 Q43 -143 47 -109 Q49 -86 12 -88 Q-31 -83 -33 -107Z"
          fill={cream}
          stroke="none"
        />
        <g transform="translate(8 -110)">
          <Eyes mood={mood} />
        </g>
        <path
          d="M-2 -96 Q7 -108 24 -97 L9 -84Z"
          fill="#ffbf49"
          strokeWidth="3.5"
        />
        <path
          d="M-46 -86 Q-9 -72 50 -86 L44 -66 Q-8 -46 -46 -70Z"
          fill="#ff7469"
        />
        <path d="M-31 -71 L-46 -43 L-26 -38 L-16 -66Z" fill="#ff7469" />
      </g>
    </g>
  );
}

export function StoryArt({ slug }: { slug: string }) {
  const [sky, floor, Icon, caption, mood] =
    scenes[slug as keyof typeof scenes] ?? scenes.messages;
  return (
    <svg
      className="dr-art"
      aria-hidden="true"
      viewBox="0 0 480 270"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="480" height="270" fill={sky} />
      <circle cx="240" cy="137" r="118" fill="white" opacity=".34" />
      <path d="M0 201 Q240 172 480 201 V270 H0Z" fill={floor} />
      <g fill={ink} opacity=".14">
        <ellipse cx="101" cy="231" rx="74" ry="10" />
        <ellipse cx="389" cy="231" rx="65" ry="10" />
      </g>
      <path
        d="M50 23v19m-9-10h18m375 116v15m-7-8h14M326 32v12m-6-6h12"
        stroke="white"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <g transform="translate(104 232)">
        <Pip mood={mood} />
      </g>
      <g transform="translate(386 232) scale(-1 1)">
        <Luma
          mood={
            mood === "think" ? "joy" : mood === "joy" ? "surprise" : "think"
          }
        />
      </g>
      <g className="dr-token" stroke={ink} strokeWidth="4">
        <rect x="188" y="66" width="104" height="101" rx="28" fill={ink} />
        <rect x="188" y="59" width="104" height="101" rx="28" fill="#fffdf6" />
        <Icon
          x="209"
          y="78"
          width="62"
          height="62"
          strokeWidth="1.85"
          color="#3459c4"
        />
        <text
          x="240"
          y="207"
          textAnchor="middle"
          fontFamily="system-ui, sans-serif"
          fontSize={caption.length > 6 ? 21 : 25}
          fontWeight="750"
          fill={ink}
          stroke="none"
        >
          {caption}
        </text>
      </g>
    </svg>
  );
}

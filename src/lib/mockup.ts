/**
 * Art-directed procedural website previews.
 * Renders realistic, Awwwards-grade editorial website compositions with rich
 * visual hierarchy, organic tonal photography placeholders, and balanced whitespace.
 */

export type MockupInput = {
  name: string;
  tagline?: string;
  category?: string;
  accent?: string;
  layout?: number;
  seed?: string;
  page?: number;
};

const W = 1440;
const H = 900;

function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed: number) {
  let s = seed || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 10000) / 10000;
  };
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);

type Theme = { bg: string; fg: string; mute: string; line: string; panel: string; accent: string };

function theme(kind: "dark" | "light" | "sand" | "ink", accent: string): Theme {
  switch (kind) {
    case "light":
      return { bg: "#F4F1EB", fg: "#191918", mute: "#19191878", line: "#1919181A", panel: "#EAE5DC", accent };
    case "sand":
      return { bg: "#D8CBB3", fg: "#1C1B19", mute: "#1C1B1980", line: "#1C1B191E", panel: "#CEBF9F", accent };
    case "ink":
      return { bg: "#121316", fg: "#ECE7DD", mute: "#ECE7DD72", line: "#ECE7DD1A", panel: "#1A1C21", accent };
    default:
      return { bg: "#1B1B1A", fg: "#E2D7C3", mute: "#E2D7C37A", line: "#E2D7C31C", panel: "#232220", accent };
  }
}

const SANS = "Space Grotesk, Helvetica Neue, Helvetica, Arial, sans-serif";
const BODY = "Inter, Helvetica Neue, Arial, sans-serif";
const MONO = "IBM Plex Mono, Menlo, Consolas, monospace";

function topNav(t: Theme, name: string, items = ["Work", "Practice", "Journal", "Contact"]) {
  return `
  <g>
    <text x="64" y="64" font-family="${SANS}" font-weight="600" font-size="22" fill="${t.fg}" letter-spacing="-0.6">${esc(name)}</text>
    ${items.map((it, i) => `<text x="${840 + i * 112}" y="62" font-family="${BODY}" font-size="14" fill="${t.mute}">${esc(it)}</text>`).join("")}
    <circle cx="${W - 72}" cy="57" r="5" fill="${t.accent}"/>
  </g>`;
}

function splitLines(text: string, max = 18) {
  const words = text.split(/\s+/);
  const out: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > max && cur) {
      out.push(cur);
      cur = w;
    } else cur = (cur + " " + w).trim();
  }
  if (cur) out.push(cur);
  return out.slice(0, 3);
}

function displayText(x: number, y: number, lines: string[], size: number, color: string, anchor = "start", weight = 500) {
  return lines
    .map(
      (line, i) =>
        `<text x="${x}" y="${y + i * size * 0.96}" text-anchor="${anchor}" font-family="${SANS}" font-weight="${weight}" font-size="${size}" letter-spacing="${(-size * 0.04).toFixed(1)}" fill="${color}">${esc(line)}</text>`,
    )
    .join("");
}

/** Atmospheric photographic composition: soft studio light, architectural silhouettes & subtle grain */
function artPhoto(x: number, y: number, w: number, h: number, accent: string, r: () => number, id: string, mood = 0) {
  const palettes = [
    ["#171A21", "#2B3242", "#D8CBB3", accent],
    ["#2B241E", "#6B5440", "#E4D4BA", "#C9A97E"],
    ["#181D1B", "#374A42", "#D9D2C5", "#86A495"],
    ["#1C1A1F", "#3B3447", "#D8CBB3", accent],
    ["#CFC4B0", "#9E8E76", "#1E1E1E", "#5A4E3E"],
  ];
  const p = palettes[mood % palettes.length];
  const cx = x + w * (0.35 + r() * 0.35);
  const cy = y + h * (0.32 + r() * 0.32);
  const rad = Math.max(w, h) * (0.42 + r() * 0.22);

  return `
  <g>
    <defs>
      <clipPath id="cp-${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>
      <linearGradient id="bg-${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${p[0]}"/>
        <stop offset="55%" stop-color="${p[1]}"/>
        <stop offset="100%" stop-color="${p[0]}"/>
      </linearGradient>
      <radialGradient id="orb-${id}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${p[3]}" stop-opacity="0.72"/>
        <stop offset="55%" stop-color="${p[2]}" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="${p[0]}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="arch-${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${p[2]}" stop-opacity="0.34"/>
        <stop offset="100%" stop-color="${p[0]}" stop-opacity="0.04"/>
      </linearGradient>
      <pattern id="dot-${id}" width="8" height="8" patternUnits="userSpaceOnUse">
        <circle cx="4" cy="4" r="1.15" fill="${p[2]}" fill-opacity="0.26"/>
      </pattern>
    </defs>
    <g clip-path="url(#cp-${id})">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#bg-${id})"/>
      <circle cx="${cx}" cy="${cy}" r="${rad}" fill="url(#orb-${id})"/>
      <ellipse cx="${x + w * 0.72}" cy="${y + h * 0.78}" rx="${w * 0.55}" ry="${h * 0.38}" fill="${p[0]}" opacity="0.62"/>
      <path d="M${x + w * 0.14} ${y + h} L${x + w * 0.14} ${y + h * 0.38} A${w * 0.24} ${w * 0.24} 0 0 1 ${x + w * 0.62} ${y + h * 0.38} L${x + w * 0.62} ${y + h} Z" fill="url(#arch-${id})"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#dot-${id})" opacity="0.65"/>
      <line x1="${x}" y1="${y + h * 0.68}" x2="${x + w}" y2="${y + h * 0.68}" stroke="${p[2]}" stroke-opacity="0.16"/>
    </g>
  </g>`;
}

export function mockupSVG(input: MockupInput): string {
  const accent = /^#[0-9a-f]{6}$/i.test(input.accent ?? "") ? input.accent! : "#2F6BFF";
  const seed = hash((input.seed ?? input.name) + ":" + (input.page ?? 0));
  const r = rng(seed);
  const layout = (((input.layout ?? seed) % 8) + 8) % 8;
  const page = input.page ?? 0;
  const name = input.name || "Untitled";
  const tag = splitLines(input.tagline || "Designed for what comes next", 17);
  const cat = (input.category || "Website").toUpperCase();

  const kinds: Array<"dark" | "light" | "ink" | "sand"> = ["dark", "light", "ink", "sand", "ink", "light", "sand", "dark"];
  const t = theme(kinds[(layout + page) % 8], accent);
  const v = page > 0 ? (layout + page * 3) % 8 : layout;
  let body = "";

  switch (v) {
    case 0: {
      body += topNav(t, name);
      body += `<text x="64" y="168" font-family="${MONO}" font-size="12" fill="${t.mute}" letter-spacing="2.4">${esc(cat)} · EDITION 26</text>`;
      body += displayText(64, 290, tag, 96, t.fg, "start", 500);
      body += `<text x="64" y="694" font-family="${BODY}" font-size="18" fill="${t.mute}">Independent advisory &amp; digital strategy</text>`;
      body += `<text x="64" y="724" font-family="${BODY}" font-size="18" fill="${t.mute}">crafted for enduring clarity.</text>`;
      body += `<rect x="64" y="766" width="188" height="50" rx="25" fill="${t.accent}"/>`;
      body += `<text x="158" y="796" text-anchor="middle" font-family="${BODY}" font-weight="500" font-size="14" fill="#fff">Explore Practice →</text>`;
      body += artPhoto(760, 128, 616, 708, t.accent, r, "a0", 0);
      break;
    }
    case 1: {
      body += topNav(t, name, ["Program", "Curriculum", "Faculty", "Apply"]);
      body += displayText(W / 2, 238, tag.slice(0, 2), 86, t.fg, "middle", 500);
      body += `<text x="${W / 2}" y="388" text-anchor="middle" font-family="${BODY}" font-size="18" fill="${t.mute}">A calm, structured environment for modern craft and thinking.</text>`;
      body += artPhoto(64, 456, 430, 444, t.accent, r, "b0", 1);
      body += artPhoto(514, 456, 412, 370, t.accent, r, "b1", 2);
      body += artPhoto(946, 456, 430, 444, t.accent, r, "b2", 4);
      break;
    }
    case 2: {
      body += topNav(t, name, ["Objects", "Collections", "Journal", "Bag (2)"]);
      body += `<line x1="64" y1="100" x2="${W - 64}" y2="100" stroke="${t.line}"/>`;
      body += displayText(64, 210, [tag[0] ?? name], 72, t.fg, "start", 500);
      body += `<text x="${W - 64}" y="206" text-anchor="end" font-family="${MONO}" font-size="12" fill="${t.mute}" letter-spacing="2">AUTUMN / WINTER COLLECTION</text>`;
      const titles = ["Vessel No. 04", "Linen Throw", "Cast Lamp", "Stone Tray"];
      const prices = ["€145", "€210", "€380", "€95"];
      for (let i = 0; i < 4; i++) {
        const x = 64 + i * 334;
        body += artPhoto(x, 260, 310, 430, t.accent, r, `c${i}`, i + 1);
        body += `<text x="${x}" y="726" font-family="${BODY}" font-size="17" font-weight="500" fill="${t.fg}">${titles[i]}</text>`;
        body += `<text x="${x + 310}" y="726" text-anchor="end" font-family="${MONO}" font-size="14" fill="${t.mute}">${prices[i]}</text>`;
        body += `<text x="${x}" y="754" font-family="${BODY}" font-size="13" fill="${t.mute}">Small-batch studio edition</text>`;
      }
      break;
    }
    case 3: {
      body += artPhoto(0, 0, W, H, t.accent, r, "d0", 2);
      body += `<rect width="${W}" height="${H}" fill="#0F1110" opacity="0.34"/>`;
      body += topNav({ ...t, fg: "#F5F1E9", mute: "#F5F1E9B8", line: "#F5F1E928" }, name, ["Residences", "Private", "Advisors", "Journal"]);
      body += displayText(64, 340, tag, 92, "#F5F1E9", "start", 500);
      body += `<rect x="64" y="688" width="900" height="84" fill="#F5F1E9"/>`;
      ["Neighborhood", "Residence Type", "Price Guide"].forEach((lbl, i) => {
        body += `<text x="${96 + i * 244}" y="720" font-family="${MONO}" font-size="10" fill="#1C1B1975" letter-spacing="1.8">${lbl.toUpperCase()}</text>`;
        body += `<text x="${96 + i * 244}" y="748" font-family="${BODY}" font-size="16" fill="#1C1B19">${["Zurich · Geneva", "Architectural Villa", "€1.5M — €6M"][i]}</text>`;
      });
      body += `<rect x="814" y="700" width="136" height="60" fill="${t.accent}"/>`;
      body += `<text x="882" y="736" text-anchor="middle" font-family="${BODY}" font-weight="500" font-size="15" fill="#fff">Search</text>`;
      break;
    }
    case 4: {
      body += topNav(t, name, ["Platform", "Customers", "Pricing", "Docs"]);
      body += `<text x="${W / 2}" y="170" text-anchor="middle" font-family="${MONO}" font-size="12" fill="${t.accent}" letter-spacing="2.4">RELEASE 4.2 · REAL-TIME ENGINE</text>`;
      body += displayText(W / 2, 252, tag.slice(0, 2), 76, t.fg, "middle", 500);
      body += `<defs><radialGradient id="sg" cx="50%" cy="30%" r="55%"><stop offset="0%" stop-color="${t.accent}" stop-opacity="0.32"/><stop offset="100%" stop-color="${t.accent}" stop-opacity="0"/></radialGradient></defs>`;
      body += `<rect x="120" y="340" width="1200" height="560" fill="url(#sg)"/>`;
      body += `<rect x="180" y="400" width="1080" height="500" fill="${t.panel}" stroke="${t.line}"/>`;
      body += `<line x1="400" y1="400" x2="400" y2="900" stroke="${t.line}"/>`;
      ["Overview", "Deployments", "Observability", "Edges", "Settings"].forEach((navItem, i) => {
        body += `<text x="216" y="${462 + i * 44}" font-family="${BODY}" font-size="14" fill="${i === 0 ? t.fg : t.mute}">${navItem}</text>`;
      });
      let path = "M450 820";
      for (let i = 1; i <= 14; i++) path += ` C${450 + i * 54 - 24} ${800 - i * 16 - r() * 80}, ${450 + i * 54 - 12} ${780 - i * 18 - r() * 60}, ${450 + i * 54} ${770 - i * 18 - r() * 75}`;
      body += `<path d="${path}" fill="none" stroke="${t.accent}" stroke-width="3"/>`;
      body += `<text x="450" y="482" font-family="${SANS}" font-size="44" font-weight="500" fill="${t.fg}">99.98%</text>`;
      body += `<text x="450" y="510" font-family="${MONO}" font-size="12" fill="${t.mute}">GLOBAL P95 LATENCY 14MS</text>`;
      break;
    }
    case 5: {
      body += topNav(t, name, ["Essays", "Architecture", "Sound", "Subscribe"]);
      body += `<line x1="64" y1="98" x2="${W - 64}" y2="98" stroke="${t.line}"/>`;
      body += `<text x="64" y="150" font-family="${MONO}" font-size="12" fill="${t.mute}" letter-spacing="2.2">ISSUE NO. 18 — ${esc(cat)}</text>`;
      body += displayText(64, 248, tag.slice(0, 2), 82, t.fg, "start", 400);
      body += artPhoto(64, 412, 700, 440, t.accent, r, "e0", 1);
      body += `<line x1="816" y1="138" x2="816" y2="852" stroke="${t.line}"/>`;
      const articles = ["The Quiet Return of Print Grids", "Architecture Without Ornament", "Light, Material & Slow Software"];
      for (let i = 0; i < 3; i++) {
        const y = 160 + i * 238;
        body += artPhoto(856, y, 168, 186, t.accent, r, `e${i + 1}`, (i + 2) % 5);
        body += `<text x="1050" y="${y + 28}" font-family="${MONO}" font-size="11" fill="${t.accent}" letter-spacing="1.8">ESSAY 0${i + 1}</text>`;
        body += `<text x="1050" y="${y + 70}" font-family="${SANS}" font-size="24" font-weight="500" fill="${t.fg}">${articles[i]}</text>`;
        body += `<text x="1050" y="${y + 106}" font-family="${BODY}" font-size="14" fill="${t.mute}">8 min read · Autumn Issue</text>`;
      }
      break;
    }
    case 6: {
      body += topNav(t, name, ["Menu", "Cellar", "Private", "Reserve"]);
      body += displayText(64, 300, tag, 92, t.fg, "start", 500);
      body += `<text x="64" y="616" font-family="${BODY}" font-size="18" fill="${t.mute}">Open-hearth cooking, coastal produce &amp; low-intervention wines.</text>`;
      body += `<rect x="64" y="664" width="210" height="52" rx="26" fill="${t.fg}"/>`;
      body += `<text x="169" y="695" text-anchor="middle" font-family="${BODY}" font-weight="500" font-size="15" fill="${t.bg}">Book a Table</text>`;
      body += artPhoto(820, 128, 556, 708, t.accent, r, "r0", 1);
      break;
    }
    default: {
      body += topNav(t, name, ["Selected", "Archive", "Info"]);
      body += `<text x="64" y="290" font-family="${SANS}" font-weight="500" font-size="178" letter-spacing="-9" fill="${t.fg}">${esc(name.split(" ")[0])}</text>`;
      body += `<text x="${W - 64}" y="170" text-anchor="end" font-family="${MONO}" font-size="12" fill="${t.mute}" letter-spacing="2">SELECTED WORKS 2021—2026</text>`;
      body += artPhoto(64, 356, 560, 500, t.accent, r, "p0", 0);
      body += artPhoto(654, 356, 360, 320, t.accent, r, "p1", 3);
      body += artPhoto(1044, 356, 332, 500, t.accent, r, "p2", 4);
      break;
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
<rect width="${W}" height="${H}" fill="${t.bg}"/>
${body}
</svg>`;
}

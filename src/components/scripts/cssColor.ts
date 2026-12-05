export interface GraphColor {
  /** `rgb(r, g, b)` with 0–255 channels, which PixiJS can parse */
  color: string;
  /** 0–1 */
  alpha: number;
}

const NUMBER = String.raw`[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?`;
const ALPHA = String.raw`(?:\s*[,/]\s*(${NUMBER}%?))?`;
const RGB = new RegExp(
  String.raw`^rgba?\(\s*(${NUMBER})[\s,]+(${NUMBER})[\s,]+(${NUMBER})${ALPHA}\s*\)$`,
  "i",
);
const SRGB = new RegExp(
  String.raw`^color\(\s*srgb\s+(${NUMBER})\s+(${NUMBER})\s+(${NUMBER})${ALPHA}\s*\)$`,
  "i",
);

function alphaOf(value: string | undefined): number {
  if (value === undefined) return 1;
  const n = parseFloat(value);
  return value.endsWith("%") ? n / 100 : n;
}

const clamp = (n: number, max: number) => Math.min(max, Math.max(0, n));

/**
 * A computed colour as browsers serialise it, `rgb()`/`rgba()` or `color(srgb …)`
 * (what `color-mix(in srgb, …)` computes to), as `rgb()` plus alpha. Out-of-gamut
 * channels are clipped. Other forms give `null`.
 */
export function parseComputedColor(value: string): GraphColor | null {
  const text = value.trim();
  let channels: number[];
  let alpha: string | undefined;
  const rgb = RGB.exec(text);
  const srgb = rgb ? null : SRGB.exec(text);
  if (rgb) {
    channels = [rgb[1], rgb[2], rgb[3]].map((c) => parseFloat(c!));
    alpha = rgb[4];
  } else if (srgb) {
    channels = [srgb[1], srgb[2], srgb[3]].map((c) => parseFloat(c!) * 255);
    alpha = srgb[4];
  } else {
    return null;
  }
  const [r, g, b] = channels.map((c) => Math.round(clamp(c, 255)));
  return { color: `rgb(${r}, ${g}, ${b})`, alpha: clamp(alphaOf(alpha), 1) };
}

/**
 * Any CSS colour (`oklch()`, `lab()`, `color-mix()`, hex…) as `rgb()` plus alpha. The
 * browser converts it: wrapped in `color-mix(in srgb, …)`, its computed value is sRGB.
 * Earlier versions painted a canvas pixel and read it back, which gives random colours
 * in browsers that block canvas reads (graph#41).
 */
export function cssColorToRgb(value: string | undefined | null): GraphColor | null {
  if (!value || typeof document === "undefined" || !document.body) return null;
  const probe = document.createElement("div");
  probe.style.cssText = "position:absolute;width:0;height:0;visibility:hidden";
  probe.style.color = `color-mix(in srgb, ${value} 100%, transparent)`;
  // browsers without color-mix(): computed rgb() colours still parse
  if (!probe.style.color) probe.style.color = value;
  if (!probe.style.color) return null;
  document.body.appendChild(probe);
  const computed = getComputedStyle(probe).color;
  probe.remove();
  return parseComputedColor(computed);
}

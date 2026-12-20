#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════════
 *  HW Design — 단일 파일 HTML 빌더
 *  외부 디자인 프로토타입 공유용. 모든 외부 자산(CSS·로고·폰트)을
 *  base64 / <style> 로 인라인하여 HTML 한 개로 완결시킨다.
 *
 *  사용:
 *    node build-standalone.mjs                  # 기본: core 4 weight 인라인
 *    node build-standalone.mjs --fonts none     # 시스템 폴백 (~200KB)
 *    node build-standalone.mjs --fonts all      # fonts.css 전체 인라인 (한화체·한화고딕·AtoZ·IBM Plex)
 *    node build-standalone.mjs index.html out.html
 *
 *  의존성: Node.js 18+ (그 외 zero dep). token-audit.mjs 와 같은 패턴.
 * ═══════════════════════════════════════════════════════════════════ */

import { readFileSync, writeFileSync, existsSync, statSync } from "node:fs";
import { resolve, dirname, join, basename } from "node:path";

/* ──────────────────────────────────────────────────
 *  CLI 파싱
 * ──────────────────────────────────────────────── */
const args = process.argv.slice(2);
let inputPath = null;
let outputPath = null;
let fontsMode = "core";

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "-h" || a === "--help") {
    console.log(`HW Design — standalone HTML builder

Usage:
  node build-standalone.mjs [input] [output] [options]

Options:
  --fonts core     한화체 R/B + 한화고딕 R/B 만 인라인 (~1.5MB, 사이즈 절약)
  --fonts all      fonts.css 통째 mirror — 한화체 3w + 한화고딕 5w
                   + AtoZ 9w + IBM Plex 2개 모두 인라인 (~12MB,
                   index.html 과 시각적으로 100% 동일)
  --fonts none     폰트 제외, 시스템 폴백 (~200KB)
  -h, --help       이 도움말

Defaults:
  input  = ./index.html
  output = ./standalone.html`);
    process.exit(0);
  }
  if (a === "--fonts") {
    fontsMode = args[++i];
    if (!["core", "all", "none"].includes(fontsMode)) {
      console.error(`✗ --fonts 값 오류: '${fontsMode}'. core | all | none 중 선택.`);
      process.exit(1);
    }
  } else if (a.startsWith("--")) {
    console.error(`✗ 알 수 없는 플래그: ${a}`);
    process.exit(1);
  } else if (!inputPath) inputPath = a;
  else if (!outputPath) outputPath = a;
}

inputPath = resolve(inputPath || "index.html");
outputPath = resolve(outputPath || join(dirname(inputPath), "standalone.html"));
const baseDir = dirname(inputPath);

if (!existsSync(inputPath)) {
  console.error(`✗ 입력 파일 없음: ${inputPath}`);
  process.exit(1);
}

/* ──────────────────────────────────────────────────
 *  core 모드가 인라인하는 폰트 — fonts.css 가 있는 폴더 기준 상대경로
 * ──────────────────────────────────────────────── */
const CORE_FONTS = [
  { family: "Hanwha",       weight: 400, file: "Hanwha/HanwhaR.woff2" },
  { family: "Hanwha",       weight: 700, file: "Hanwha/HanwhaB.woff2" },
  { family: "HanwhaGothic", weight: 400, file: "HanwhaGothic/HanwhaGothicR.woff2" },
  { family: "HanwhaGothic", weight: 700, file: "HanwhaGothic/HanwhaGothicB.woff2" },
];

/* ──────────────────────────────────────────────────
 *  유틸
 * ──────────────────────────────────────────────── */
const b64 = (path, mime) =>
  `data:${mime};base64,` + readFileSync(path).toString("base64");

const fmtKB = (n) => `${(n / 1024).toFixed(0)} KB`;
const fmtMB = (n) => `${(n / 1024 / 1024).toFixed(2)} MB`;

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * fonts.css 본문을 그대로 보존하면서 안쪽 url() 의 woff2/woff/ttf/otf 를
 * 모두 base64 data URL 로 치환한다.
 *
 * core 모드는 사이즈 절약이 목적이라 폴백 폰트가 빠지지만,
 * mirror 모드는 fonts.css 정의를 그대로 옮기므로 외부 로드와 동일하게 렌더된다.
 */
function inlineFontsCssMirror(fontsCssPath) {
  const cssDir = dirname(fontsCssPath);
  let css = readFileSync(fontsCssPath, "utf8");
  let bytes = 0, count = 0;
  const missing = [];

  css = css.replace(
    /url\(\s*["']?([^"')]+\.(?:woff2|woff|ttf|otf))["']?\s*\)/gi,
    (full, relPath) => {
      if (relPath.startsWith("data:") || relPath.startsWith("http")) return full;
      const fontPath = resolve(cssDir, relPath);
      if (!existsSync(fontPath)) {
        missing.push(relPath);
        return full;
      }
      const ext = relPath.split(".").pop().toLowerCase();
      const mime = ext === "woff2" ? "font/woff2"
                 : ext === "woff"  ? "font/woff"
                 : ext === "otf"   ? "font/otf"
                 : "font/ttf";
      const dataUrl = b64(fontPath, mime);
      bytes += dataUrl.length;
      count++;
      return `url("${dataUrl}")`;
    }
  );

  return { css, bytes, count, missing };
}

/* ──────────────────────────────────────────────────
 *  변환
 * ──────────────────────────────────────────────── */
let html = readFileSync(inputPath, "utf8");
const inputName = basename(inputPath);
console.log(`▸ 입력: ${inputName} (${fmtKB(statSync(inputPath).size)})`);

// 요청한 폰트를 못 넣었는데 흔적이 남지 않는 경우 — 4) 검증에 안 잡히므로 따로 표시한다
let fontsFailed = false;

// 인라인 대상은 평범한 stylesheet <link> 뿐이다 (속성 순서 무관). media·disabled 가 붙은 조건부
// 링크는 <style> 로 바꾸면 조건이 사라지므로 건드리지 않는다 — 4) 검증에서 외부 참조로 남는다
const stylesheetLinkRe = (file, tail = "") => new RegExp(
  `<link\\b(?=[^>]*\\brel\\s*=\\s*["']?stylesheet)(?![^>]*\\s(?:media|disabled)[\\s=>/])` +
  `[^>]*\\bhref\\s*=\\s*"([^"]*${file}\\.css)"[^>]*>${tail}`, "i");

// 1) tokens.css 인라인
const tokensLinkRe = stylesheetLinkRe("tokens");
const tokensMatch = html.match(tokensLinkRe);
let tokensInlined = false;
if (tokensMatch) {
  const tokensPath = resolve(baseDir, tokensMatch[1]);
  if (existsSync(tokensPath)) {
    const tokensCss = readFileSync(tokensPath, "utf8");
    html = html.replace(tokensLinkRe, `<style data-source="tokens.css">\n${tokensCss}\n  </style>`);
    tokensInlined = true;
    console.log(`▸ tokens.css 인라인 (${fmtKB(tokensCss.length)})`);
  } else {
    console.warn(`⚠ tokens.css 경로 못 찾음: ${tokensPath} — link 보존`);
  }
}

// 2) fonts.css 처리 — 모드별
const fontsLinkRe = stylesheetLinkRe("fonts", "\\s*\\n?\\s*");
const fontsLinkMatch = html.match(fontsLinkRe);
let fontFaceBlock = "";
let fontsBytes = 0;

if (fontsMode === "none") {
  if (fontsLinkMatch) {
    html = html.replace(fontsLinkRe, "");
    console.log(`▸ fonts: 시스템 폴백 (link 제거)`);
  }
} else if (fontsMode === "all") {
  // fonts.css 통째 mirror — 한화체 + 한화고딕 + AtoZ + IBM Plex 모두 인라인.
  // 외부 로드와 동일 렌더 보장이 목적이라 사이즈는 큼.
  if (!fontsLinkMatch) {
    console.warn(`⚠ fonts.css link 없음 — mirror 위치 못 찾음`);
    fontsFailed = true;
  } else {
    const fontsCssPath = resolve(baseDir, fontsLinkMatch[1]);
    if (!existsSync(fontsCssPath)) {
      console.warn(`⚠ fonts.css 경로 못 찾음: ${fontsCssPath} — link 보존`);
      fontsFailed = true;
    } else {
      const result = inlineFontsCssMirror(fontsCssPath);
      fontsBytes = result.bytes;
      html = html.replace(
        fontsLinkRe,
        `<style data-source="fonts.css (mirror)">\n${result.css}\n  </style>\n  `
      );
      console.log(`▸ fonts: all 모드 (mirror) — ${result.count}개 인라인 (${fmtMB(fontsBytes)})`);
      if (result.missing.length > 0) {
        console.warn(`⚠ fonts.css 안에서 못 찾은 파일 ${result.missing.length}개:`);
        result.missing.forEach((p) => console.warn(`    - ${p}`));
      }
      if (result.missing.length > 0 || result.count === 0) fontsFailed = true;
    }
  }
} else {
  // core 모드 — CORE_FONTS 만 인라인 (사이즈 절약, 폴백 폰트 제외)
  if (!fontsLinkMatch) {
    console.warn(`⚠ fonts.css link 없음 — @font-face 블록 추가 위치 못 찾음`);
    fontsFailed = true;
  } else {
    const fontsDir = dirname(resolve(baseDir, fontsLinkMatch[1]));
    let count = 0;
    for (const { family, weight, file } of CORE_FONTS) {
      const fontPath = join(fontsDir, file);
      if (!existsSync(fontPath)) {
        console.warn(`⚠ 폰트 파일 없음: ${fontPath} — 건너뜀`);
        fontsFailed = true;
        continue;
      }
      const dataUrl = b64(fontPath, "font/woff2");
      fontsBytes += dataUrl.length;
      count++;
      fontFaceBlock += `\n@font-face {\n  font-family: "${family}";\n  font-style: normal;\n  font-weight: ${weight};\n  font-display: swap;\n  src: url("${dataUrl}") format("woff2");\n}`;
    }
    html = html.replace(
      fontsLinkRe,
      `<style data-source="fonts.css">${fontFaceBlock}\n  </style>\n  `
    );
    console.log(`▸ fonts: core 모드 — ${count}/${CORE_FONTS.length}개 인라인 (${fmtMB(fontsBytes)})`);
  }
}

// 3) 로고/이미지 PNG 모두 base64 — src="..." 와 href="..." 둘 다
const pngRe = /(src|href)="(\.\/[^"]+\.png|[^"]+\.png)"/g;
const pngMatches = new Set();
let m;
while ((m = pngRe.exec(html)) !== null) {
  if (!m[2].startsWith("data:") && !m[2].startsWith("http")) {
    pngMatches.add(m[2]);
  }
}
let imageBytes = 0;
for (const path of pngMatches) {
  const fullPath = resolve(baseDir, path);
  if (!existsSync(fullPath)) {
    console.warn(`⚠ 이미지 없음: ${path} — 건너뜀`);
    continue;
  }
  const dataUrl = b64(fullPath, "image/png");
  imageBytes += dataUrl.length;
  const escaped = escapeRegex(path);
  html = html.replace(new RegExp(`(src|href)="${escaped}"`, "g"), `$1="${dataUrl}"`);
}
console.log(`▸ 이미지 base64: ${pngMatches.size}개 (${fmtKB(imageBytes)})`);

// 4) 외부 참조 검증 — 인라인되지 않은 로컬 파일과 원격에서 불러오는 자산이 남으면 경고
const isEmbedded = (v) => /^(data:|#|mailto:|tel:|javascript:)/i.test(v);
const isRemote = (v) => /^(https?:)?\/\//i.test(v);
// 파일을 불러오는 <link> — canonical·alternate 같은 문서 관계 링크는 자산이 아니다
const loadingRelRe = /\brel\s*=\s*["']?[^"'>]*\b(stylesheet|icon|preload|modulepreload|manifest)\b/i;
// srcset 은 후보가 여럿이다 — data: 후보와 배율 표기(2x, 480w)를 빼고 남은 주소를 하나씩 본다
const srcsetUrls = (v) => v.replace(/data:\S+/gi, "").split(",")
  .map((c) => c.trim().split(/\s+/)[0]).filter((u) => u && !/^[\d.]+[xw]$/i.test(u));
const remainingSet = new Set();
const cssChunks = [];
const live = html.replace(/<!--[\s\S]*?-->/g, "");   // 주석 처리한 태그는 불러오지 않는다
// 태그 — 따옴표 안의 > 는 태그 끝이 아니다
for (const [, rawTag, attrs] of live.matchAll(/<([a-zA-Z][\w:-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g)) {
  const tag = rawTag.toLowerCase();
  // 속성 — 이름 전체가 일치할 때만 (data-src 는 브라우저가 불러오지 않는다)
  for (const [, rawName, , quoted, bare] of attrs.matchAll(/(?<![\w-])(href|src|srcset|style)\s*=\s*(?:(["'])([\s\S]*?)\2|([^\s"'>]+))/gi)) {
    const name = rawName.toLowerCase();
    const value = quoted ?? bare;
    if (!value) continue;
    if (name === "style") { cssChunks.push(value); continue; }
    for (const url of name === "srcset" ? srcsetUrls(value) : [value]) {
      if (isEmbedded(url)) continue;
      if (name === "href") {
        if (tag === "link" && !loadingRelRe.test(attrs)) continue;
        if ((tag === "a" || tag === "area") && isRemote(url)) continue;   // 이동용 링크
      }
      remainingSet.add(url);
    }
  }
}
// CSS 의 url() 과 @import — <style> 과 style 속성 안에서만 찾는다. 주석 속 예시는 참조가 아니다.
// fonts.css mirror 에서 못 찾은 폰트도 여기서 잡힌다
for (const [, css] of live.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) cssChunks.push(css);
const cssText = cssChunks.join("\n").replace(/\/\*[\s\S]*?\*\//g, "");
for (const [, dq, sq, bare] of cssText.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^"')\s]+))\s*\)/gi)) {
  const url = dq ?? sq ?? bare;
  if (url && !isEmbedded(url)) remainingSet.add(url);
}
for (const [, , url] of cssText.matchAll(/@import\s*(["'])([^"']+)\1/gi)) remainingSet.add(url);
const remaining = [...remainingSet];
if (remaining.length > 0) {
  console.warn(`⚠ 외부 참조 남음 (${remaining.length}개):`);
  remaining.forEach((p) => console.warn(`    - ${p}`));
} else {
  console.log(`▸ 외부 참조 검증: 없음 ✓`);
}

/* ──────────────────────────────────────────────────
 *  출력
 * ──────────────────────────────────────────────── */
writeFileSync(outputPath, html);
const finalSize = statSync(outputPath).size;
console.log(`\n✓ 생성: ${basename(outputPath)} — ${fmtMB(finalSize)} (${finalSize.toLocaleString()} bytes)`);

if (fontsFailed) console.error(`✗ 요청한 폰트를 모두 넣지 못함 — 위 경고 확인`);
if (remaining.length > 0 || fontsFailed) process.exit(1);

/* Adapted directly from the official ThreeUI Sketchbook engine
   (revision 3938bc8def563f89ed587e52ac35ddc056c0a5f0).
   Preserves the exact DOM + CSS 3D nested-strip page curl, drag/tap turning,
   interactive tilt, and movable magnifying glass loupe.
   Refined for pure black (#000000) background with strictly TWO font colors:
   White (#FFFFFF) and portfolio Orange (#E99543), non-looping sequential
   navigation, smooth loupe return-to-rest, and animated CGPA / % counters. */

export const CANONICAL_SKETCHBOOK_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Education</title>
<style>
:root{
  --bg-main:#000000;
  --desk:#050505;
  --page:#0A0A0A;
  --ink:#FFFFFF;
  --accent:#E99543;
  --border:#27272A;
  --display:Inter,"Segoe UI",-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;
  --font:Inter,"Segoe UI",-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif;
  --mono:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,"Liberation Mono",monospace;
  --track-caps:.22em;
}
*{box-sizing:border-box}
html,body{margin:0;padding:0;width:100%;height:100%;background:var(--bg-main);color:var(--ink)}
html{-webkit-text-size-adjust:100%}
body{
  font-family:var(--font);font-weight:400;background:var(--bg-main);color:var(--ink);
  -webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;overflow:hidden;
}
button{font:inherit;color:inherit}

/* ---------------- stage ---------------- */
.page{width:100%;height:100%;background:var(--bg-main)}
.hero{
  position:relative;display:grid;justify-items:center;align-content:center;
  width:100%;height:100%;min-height:0;overflow:hidden;
  padding:clamp(28px,4.5vh,48px) clamp(12px,2.5vw,28px) clamp(24px,4vh,40px);
  background:var(--bg-main);
}
.hero,.hero *{-webkit-user-select:none;-moz-user-select:none;user-select:none}

.sb-wrap{display:grid;justify-items:center;gap:clamp(10px,1.8vh,16px);width:100%;position:relative;z-index:2}
.sb-stage{
  display:flex;align-items:center;justify-content:center;width:100%;
  position:relative;touch-action:pan-y;gap:clamp(6px,1.4vw,18px);
}
.sb-arrow{
  flex:none;display:inline-flex;align-items:center;justify-content:center;
  width:40px;height:68px;border:0;background:transparent;
  color:var(--ink);cursor:pointer;
  transition:color .2s ease, opacity .25s ease, transform .2s ease;
  -webkit-tap-highlight-color:transparent;z-index:95;
}
.sb-arrow:hover:not(:disabled){color:var(--accent)}
.sb-arrow.left:hover:not(:disabled){transform:translateX(-2px)}
.sb-arrow.right:hover:not(:disabled){transform:translateX(2px)}
.sb-arrow:disabled{opacity:.2;cursor:not-allowed;color:var(--ink)}

/* ---------------- 3D book frame ---------------- */
.sb-3d{
  position:relative;flex:1 1;min-width:0;
  max-width:min(900px,84vw,calc((100vh - 150px) * 1.6));
  perspective:1900px;perspective-origin:50% 48%;
}
.sb-tilt{
  position:relative;transform-style:preserve-3d;
  transform:rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg)) scale(var(--zoom,1));
  will-change:transform;
}
.sb-book{
  position:relative;width:100%;aspect-ratio:1760/1100;
  transform-style:preserve-3d;z-index:1;
  border-radius:14px;
  box-shadow:
    0 0 0 1px rgba(233,149,67,.32),
    0 0 54px 7px rgba(233,149,67,.24),
    0 0 88px 14px rgba(233,149,67,.10),
    0 24px 60px rgba(0,0,0,.88);
}

/* soft orange ambient glow beneath the book (zero filter:blur for 60fps compositing) */
.sb-cast{position:absolute;pointer-events:none;z-index:0}
.sb-cast.ambient{
  left:-8%;right:-8%;top:-8%;bottom:-15%;
  background:radial-gradient(55% 55% at 50% 50%,
    rgba(233,149,67,.22) 0%,rgba(233,149,67,.10) 46%,rgba(0,0,0,0) 78%);
  opacity:calc(1 - var(--shade,0) * .26);
}
.sb-cast.contact{
  left:1%;right:1%;top:48%;bottom:-9%;
  background:radial-gradient(50% 48% at 50% 46%,
    rgba(0,0,0,.95) 0%,rgba(0,0,0,.45) 48%,rgba(0,0,0,0) 78%);
  opacity:calc(1 - var(--shade,0) * .45);
}
.sb-cast.hair{
  left:4%;right:4%;top:68%;bottom:-4%;
  background:radial-gradient(50% 52% at 50% 42%,
    rgba(0,0,0,.85) 0%,rgba(0,0,0,0) 74%);
  opacity:calc(1 - var(--shade,0) * .55);
}

/* base full spread & static halves */
.sb-full{position:absolute;inset:0;overflow:hidden;border-radius:14px}
.sb-half{position:absolute;top:0;bottom:0;width:50%;overflow:hidden}
.sb-half.left{left:0;border-radius:14px 0 0 14px}
.sb-half.right{left:50%;border-radius:0 14px 14px 0}
.sb-half>.sb-spread{position:absolute;top:0;bottom:0;width:200%;height:100%}
.sb-half.left>.sb-spread{left:0}
.sb-half.right>.sb-spread{left:-100%}

/* gutter shadow thrown by the turning leaf */
.gutter-shade{
  position:absolute;top:0;bottom:0;width:54%;
  pointer-events:none;z-index:12;
  opacity:calc(var(--shade,0) * .82);
}
.gutter-shade.left{right:0;background:linear-gradient(270deg,rgba(0,0,0,.85),rgba(0,0,0,0) 84%)}
.gutter-shade.right{left:0;background:linear-gradient(90deg,rgba(0,0,0,.80),rgba(0,0,0,0) 84%)}

/* ---- turning leaf: 12 nested strips forming a curved arc ---- */
.curl{
  position:absolute;top:0;height:100%;
  width:calc(var(--bw,0px) * var(--span));
  transform-style:preserve-3d;z-index:6;
}
.curl.next{left:50%;transform-origin:left center;transform:rotateY(calc(-1 * var(--tt,0deg)))}
.curl.prev{right:50%;transform-origin:right center;transform:rotateY(var(--tt,0deg))}
.strip{
  position:absolute;top:0;height:100%;
  width:calc(var(--bw,0px) * var(--span) / var(--n));
  transform-style:preserve-3d;
}
.curl.next .strip{transform-origin:left center}
.curl.prev .strip{transform-origin:right center}
.curl.next>.strip{left:0}
.curl.prev>.strip{right:0;left:auto}
.curl.next .strip .strip{left:100%;transform:rotateY(var(--td,0deg))}
.curl.prev .strip .strip{right:100%;transform:rotateY(calc(-1 * var(--td,0deg)))}
.face{
  position:absolute;top:0;bottom:0;left:0;right:-1.1px;
  backface-visibility:hidden;-webkit-backface-visibility:hidden;
  background-repeat:no-repeat;background-size:var(--bw,0px) 100%;
  background-color:var(--page);
  will-change:transform;
}
.face.back{transform:rotateY(180deg)}
.face .sh{position:absolute;inset:0;pointer-events:none;z-index:4}
.curl.next .face.front .sh,.curl.prev .face.back .sh{
  background:linear-gradient(90deg,rgba(0,0,0,var(--a1,0)),rgba(0,0,0,var(--a2,0)));
}
.curl.next .face.back .sh,.curl.prev .face.front .sh{
  background:linear-gradient(90deg,rgba(0,0,0,var(--a2,0)),rgba(0,0,0,var(--a1,0)));
}
.face .gl{
  position:absolute;inset:0;pointer-events:none;z-index:5;
  background:rgba(255,255,255,.08);
  opacity:calc(var(--shade,0) * var(--lit,1) * var(--lit,1) * .28);
}

/* ---------------- dark black & orange editorial spread ---------------- */
.sb-spread{
  position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr;
  width:100%;height:100%;
  background:var(--desk);
  border:1px solid var(--border);
  border-radius:14px;
  overflow:hidden;
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.03);
}
/* subtle paper-edge stacks on outer left & right */
.sb-spread:before,.sb-spread:after{
  content:"";position:absolute;top:3%;bottom:3%;width:6px;pointer-events:none;z-index:10;
}
.sb-spread:before{
  left:0;
  background:repeating-linear-gradient(90deg,#1c1c1f 0 1px,#08080a 1px 2px);
  border-right:1px solid #27272A;
}
.sb-spread:after{
  right:0;
  background:repeating-linear-gradient(90deg,#08080a 0 1px,#1c1c1f 1px 2px);
  border-left:1px solid #27272A;
}

.sb-folio{
  position:relative;height:100%;
  background:var(--page);
  padding:clamp(16px,4.2%,46px) clamp(20px,5.4%,56px);
  display:flex;flex-direction:column;justify-content:space-between;
  overflow:hidden;
}
.sb-folio.left{
  border-right:1px solid var(--border);
  background:
    linear-gradient(270deg,rgba(0,0,0,.55) 0%,rgba(0,0,0,.18) 8%,rgba(10,10,10,0) 24%),
    var(--page);
}
.sb-folio.right{
  background:
    linear-gradient(90deg,rgba(0,0,0,.55) 0%,rgba(0,0,0,.18) 8%,rgba(10,10,10,0) 24%),
    var(--page);
}
/* thin neutral spine accent hairline */
.sb-folio.left:after{
  content:"";position:absolute;top:0;bottom:0;right:0;width:1px;
  background:rgba(255,255,255,.16);
}

/* running header & footer inside each folio (all white labels, safe right margin) */
.ed-meta-row{
  position:relative;z-index:15;flex:0 0 auto;
  display:flex;align-items:center;justify-content:space-between;gap:8px;
  font-family:var(--mono);font-size:clamp(7px,0.82vw,9.5px);
  letter-spacing:.14em;text-transform:uppercase;color:var(--ink);
  border-bottom:1px solid var(--border);
  padding:0 4px clamp(8px,1.2vw,12px) 0;
  white-space:nowrap;
}
.ed-meta-row span:last-child{color:var(--ink);text-align:right}
.ed-meta-foot{
  position:relative;z-index:15;flex:0 0 auto;
  display:flex;align-items:center;justify-content:space-between;gap:8px;
  font-family:var(--mono);font-size:clamp(7px,0.82vw,9.5px);
  letter-spacing:.14em;text-transform:uppercase;color:var(--ink);
  border-top:1px solid var(--border);
  padding:clamp(8px,1.1vw,12px) 4px 0 0;
  white-space:nowrap;
}
.ed-meta-foot span:last-child{color:var(--ink);text-align:right}
.ed-dot{
  display:inline-block;width:5px;height:5px;border-radius:50%;
  background:var(--ink);margin-right:6px;vertical-align:middle;
}

.ed-body{
  flex:1 1;display:flex;flex-direction:column;justify-content:center;
  gap:clamp(8px,1.35vw,16px);padding:clamp(8px,1.4vw,18px) 0;
  min-height:0;
}
.ed-body.center{align-items:center;text-align:center}

/* Typography hierarchy — Orange ONLY on highlighted scores & active numbers; White everywhere else */
.ed-eyebrow{
  font-family:var(--mono);font-size:clamp(8px,0.92vw,10.5px);
  letter-spacing:.22em;text-transform:uppercase;color:var(--ink);margin:0;
}
.ed-cover-title{
  font-family:var(--display);font-weight:800;
  font-size:clamp(22px,4.4vw,50px);
  letter-spacing:-.025em;line-height:.98;text-transform:uppercase;
  color:var(--ink);margin:0;
}
.ed-title{
  font-family:var(--display);font-weight:800;
  font-size:clamp(15px,2.7vw,32px);
  letter-spacing:-.025em;line-height:1.06;text-transform:uppercase;
  color:var(--ink);margin:0;
}
.ed-title-lg{
  font-family:var(--display);font-weight:800;
  font-size:clamp(24px,4.8vw,54px);
  letter-spacing:-.03em;line-height:.96;text-transform:uppercase;
  color:var(--ink);margin:0;
}
.ed-subtitle{
  font-family:var(--mono);font-size:clamp(8px,0.95vw,11px);
  letter-spacing:.26em;text-transform:uppercase;color:var(--ink);margin:0;
}
.ed-degree{
  font-size:clamp(10.5px,1.4vw,16px);font-weight:600;
  line-height:1.4;color:var(--ink);margin:0;
}
.ed-institution{
  font-size:clamp(9.5px,1.2vw,14px);font-weight:400;
  line-height:1.45;color:var(--ink);margin:0;
}
.ed-index-num{
  font-family:var(--display);font-weight:800;
  font-size:clamp(22px,4vw,48px);line-height:1;
  color:var(--accent);letter-spacing:-.04em;
  font-variant-numeric:tabular-nums;margin:0;
}
.ed-rule{
  width:clamp(28px,5vw,56px);height:1px;
  background:rgba(255,255,255,.35);
  margin:2px 0;
}
.ed-rule.center{margin:4px auto;width:clamp(44px,8vw,86px)}

/* Cover index list */
.ed-toc{
  list-style:none;margin:0;padding:0;width:100%;
  display:flex;flex-direction:column;gap:clamp(6px,1.1vw,14px);
}
.ed-toc li{
  display:flex;align-items:baseline;justify-content:space-between;gap:8px;
  border-bottom:1px solid var(--border);padding-bottom:clamp(5px,0.9vw,10px);
  font-size:clamp(9px,1.15vw,13px);letter-spacing:.08em;text-transform:uppercase;
}
.ed-toc .n{font-family:var(--mono);color:var(--accent);font-size:.88em;margin-right:8px}
.ed-toc .label{color:var(--ink);font-weight:700;flex:1}
.ed-toc .yr{font-family:var(--mono);color:var(--ink);font-size:.82em;white-space:nowrap}

/* Score display — score value in Orange, label & unit in White */
.ed-score-block{
  display:flex;flex-direction:column;gap:4px;
  padding:clamp(10px,1.6vw,18px) 0;
  border-top:1px solid var(--border);border-bottom:1px solid var(--border);
}
.ed-score-label{
  font-family:var(--mono);font-size:clamp(7.5px,0.88vw,10px);
  letter-spacing:.22em;text-transform:uppercase;color:var(--ink);
}
.ed-score-row{display:flex;align-items:baseline;gap:6px}
.ed-score-value{
  font-family:var(--display);font-weight:800;
  font-size:clamp(24px,4.8vw,56px);line-height:1;
  letter-spacing:-.035em;color:var(--accent);font-variant-numeric:tabular-nums;
}
.ed-score-unit{
  font-family:var(--mono);font-size:clamp(10px,1.35vw,16px);
  font-weight:600;letter-spacing:.12em;color:var(--ink);
}

/* Status badge — white circular dot & neutral outline */
.ed-status{
  display:inline-flex;align-items:center;gap:6px;align-self:flex-start;
  padding:clamp(4px,0.6vw,6px) clamp(8px,1.1vw,12px);
  border:1px solid rgba(255,255,255,.35);
  background:rgba(255,255,255,.05);
  color:var(--ink);
  border-radius:999px;
  font-family:var(--mono);font-size:clamp(7.5px,0.85vw,9.5px);
  letter-spacing:.2em;text-transform:uppercase;font-weight:600;
}
.ed-status.done{
  border-color:var(--border);background:#0D0D10;color:var(--ink);
}
.ed-status-dot{width:5px;height:5px;border-radius:50%;background:var(--ink)}

/* Duration & key-value meta */
.ed-kv{display:flex;flex-direction:column;gap:3px}
.ed-kv-k{
  font-family:var(--mono);font-size:clamp(7.5px,0.82vw,9.5px);
  letter-spacing:.2em;text-transform:uppercase;color:var(--ink);
}
.ed-kv-v{
  font-family:var(--mono);font-size:clamp(9px,1.1vw,12.5px);
  letter-spacing:.14em;text-transform:uppercase;color:var(--ink);
}

/* Subject pills */
.ed-subjects{display:flex;flex-wrap:wrap;gap:clamp(4px,0.65vw,7px)}
.ed-pill{
  display:inline-block;
  padding:clamp(3px,0.5vw,5px) clamp(6px,0.9vw,10px);
  border:1px solid var(--border);
  background:#0D0D10;
  color:var(--ink);
  border-radius:999px;
  font-family:var(--mono);font-size:clamp(6.8px,0.78vw,9px);
  letter-spacing:.14em;text-transform:uppercase;white-space:nowrap;
}

.ed-cta-hint{
  font-family:var(--mono);font-size:clamp(7.5px,0.85vw,9.5px);
  letter-spacing:.22em;text-transform:uppercase;color:var(--ink);
  margin-top:clamp(6px,1vw,14px);
}

/* ---------------- movable magnifying glass loupe (neutral white/grey ring) ---------------- */
.loupe{
  position:absolute;left:0;top:0;
  width:var(--lr,210px);height:var(--lr,210px);
  pointer-events:none;z-index:80;opacity:0;
  transition:opacity .2s ease;will-change:transform;
}
.loupe.on{opacity:1}
.loupe.held .ring{cursor:grabbing}
.loupe .ring{
  position:absolute;inset:0;border-radius:50%;
  pointer-events:auto;cursor:grab;
  padding:calc(var(--lr,210px) * .055);
  box-shadow:
    0 2px 6px rgba(0,0,0,.65),
    0 12px 24px rgba(0,0,0,.55),
    0 28px 44px rgba(0,0,0,.45);
}
/* neutral white/grey metallic annulus bezel */
.loupe .ring:before{
  content:"";position:absolute;inset:0;border-radius:50%;pointer-events:none;
  background:linear-gradient(146deg,
    #d4d4d8 0%,#71717a 20%,#18181b 46%,#52525b 68%,#f4f4f5 88%,#3f3f46 100%);
  box-shadow:
    inset 0 1px 1px rgba(255,255,255,.45),
    inset 0 -2px 3px rgba(0,0,0,.85);
  -webkit-mask-image:radial-gradient(circle closest-side at 50% 50%,transparent 0 88.2%,#000 89.8% 100%);
  mask-image:radial-gradient(circle closest-side at 50% 50%,transparent 0 88.2%,#000 89.8% 100%);
}
.loupe .grip{
  position:absolute;left:50%;top:50%;
  width:calc(var(--lr,210px) * .68);height:calc(var(--lr,210px) * .115);
  transform-origin:0 50%;
  transform:rotate(40deg) translate(calc(var(--lr,210px) * .33),-50%);
  border-radius:calc(var(--lr,210px) * .06);
  pointer-events:auto;cursor:grab;
  background:
    linear-gradient(180deg,rgba(255,255,255,.16) 0 14%,rgba(255,255,255,0) 44%,rgba(0,0,0,.45) 100%),
    linear-gradient(90deg,#52525b 0 16%,#27272a 16% 24%,#09090b 24% 88%,#27272a 88% 100%);
  box-shadow:0 8px 18px rgba(0,0,0,.7),0 0 0 1px rgba(255,255,255,.08);
}
.lens{
  position:relative;display:block;width:100%;height:100%;border-radius:50%;
  overflow:hidden;
  box-shadow:
    inset 0 0 0 1px rgba(255,255,255,.28),
    inset 0 4px 12px rgba(0,0,0,.55),
    inset 0 -6px 16px rgba(255,255,255,.06);
}
.lens:before,.lens:after{content:"";position:absolute;inset:0;border-radius:50%;pointer-events:none}
.lens:before{
  z-index:1;
  background:radial-gradient(circle at 50% 50%,rgba(0,0,0,0) 58%,rgba(0,0,0,.28) 100%);
}
.lens:after{
  z-index:2;
  background:
    radial-gradient(36% 26% at 29% 19%,rgba(255,255,255,.22),rgba(255,255,255,0) 76%),
    radial-gradient(24% 16% at 74% 86%,rgba(255,255,255,.08),rgba(255,255,255,0) 80%);
}
.zoomwrap{
  position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:2;opacity:0;
}
.zoominner{position:absolute;inset:0;transform-origin:0 0}
@media (pointer:coarse){.loupe{display:none}}

/* interactive turn zones */
.sb-zone{position:absolute;top:0;bottom:0;border:0;background:transparent;cursor:grab;z-index:60;-webkit-tap-highlight-color:transparent}
.sb-zone:active{cursor:grabbing}
.sb-zone.is-disabled{cursor:default;pointer-events:none}
.sb-prev{left:0;width:50%}
.sb-next{right:0;width:50%}

/* minimal page indicator & hint (strictly white & orange) */
.sb-footer-bar{
  display:flex;align-items:center;justify-content:center;gap:14px;
  font-family:var(--mono);font-size:11px;letter-spacing:.2em;text-transform:uppercase;
}
.sb-page-count{color:var(--ink);font-variant-numeric:tabular-nums}
.sb-page-count .cur{color:var(--accent);font-weight:700}
.sb-hint{
  margin:0;font-family:var(--mono);font-size:10px;letter-spacing:.14em;
  text-transform:uppercase;color:var(--ink);transition:opacity .4s ease;text-align:center;
}
.sb-hint.gone{opacity:0}

@media (max-width:640px){
  .hero{padding:10px 6px}
  .sb-stage{gap:0}
  .sb-arrow{position:absolute;top:50%;transform:translateY(-50%);z-index:95;width:28px;height:48px}
  .sb-arrow.left{left:-2px}
  .sb-arrow.right{right:-2px}
  .sb-3d{max-width:96vw}
  .sb-book{aspect-ratio:1760/1220}
  .sb-folio{padding:10px 10px}
  .ed-meta-row,.ed-meta-foot{font-size:6.5px;letter-spacing:.09em;padding-bottom:6px;padding-top:6px}
  .ed-pill{font-size:6.2px;padding:2px 6px;letter-spacing:.08em}
}
</style>
</head>
<body>
<main class="page">
  <section id="sketchbook" class="hero">
    <div class="sb-wrap" id="sbWrap">
      <div class="sb-stage" id="sbStage">
        <button class="sb-arrow left" id="sbLeft" aria-label="previous page">
          <svg viewBox="0 0 14 44" width="14" height="44" fill="none" aria-hidden="true"><polyline points="11,3 3,22 11,41" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
        <div class="sb-3d" id="sb3d">
          <div class="sb-tilt" id="sbTilt">
            <div class="sb-cast ambient" aria-hidden="true"></div>
            <div class="sb-cast contact" aria-hidden="true"></div>
            <div class="sb-cast hair" aria-hidden="true"></div>
            <div class="sb-book" id="sbBook"></div>
          </div>
          <div class="zoomwrap" id="zoomWrap" aria-hidden="true"><div class="zoominner" id="zoomInner"></div></div>
          <div class="loupe" id="loupe"><span class="grip"></span><span class="ring"><span class="lens" id="loupeLens"></span></span></div>
        </div>
        <button class="sb-arrow right" id="sbRight" aria-label="next page">
          <svg viewBox="0 0 14 44" width="14" height="44" fill="none" aria-hidden="true"><polyline points="3,3 11,22 3,41" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
      </div>
      <div class="sb-footer-bar">
        <span class="sb-page-count" id="sbPageCount"><span class="cur">01</span> / 04</span>
      </div>
    </div>
  </section>
</main>

<script>
/* =====================================================================
   ThreeUI Sketchbook Engine — Black & Orange Education Edition
   - Non-looping linear navigation (Pages 1 to 4)
   - Smooth loupe auto-return to resting position
   - Animated CGPA & percentage counting on Pages 2, 3, and 4
   - 12-strip nested CSS 3D curl with cached text-only GPU textures
   ===================================================================== */
const PAGES = [
  {
    score: null,
    html: \`
      <div class="sb-spread">
        <div class="sb-folio left">
          <div class="ed-meta-row">
            <span><span class="ed-dot"></span>VOLUME 01</span>
            <span>2010 — PRESENT</span>
          </div>
          <div class="ed-body center">
            <p class="ed-subtitle">MY ACADEMIC JOURNEY</p>
            <div class="ed-rule center"></div>
            <h1 class="ed-cover-title">EDUCATION</h1>
            <div class="ed-rule center"></div>
          </div>
          <div class="ed-meta-foot">
            <span>PORTFOLIO</span>
            <span>01 / 04</span>
          </div>
        </div>
        <div class="sb-folio right">
          <div class="ed-meta-row">
            <span>CONTENTS</span>
            <span>INDEX</span>
          </div>
          <div class="ed-body">
            <p class="ed-eyebrow">ACADEMIC TIMELINE</p>
            <div class="ed-rule"></div>
            <ul class="ed-toc">
              <li><span class="n">01</span><span class="label">EDUCATION</span><span class="yr">COVER</span></li>
              <li><span class="n">02</span><span class="label">B.TECH</span><span class="yr">2024 – PRESENT</span></li>
              <li><span class="n">03</span><span class="label">CLASS 12 (+2)</span><span class="yr">2022 – 2024</span></li>
              <li><span class="n">04</span><span class="label">CLASS 10</span><span class="yr">2010 – 2022</span></li>
            </ul>
            <p class="ed-cta-hint">TURN PAGE TO EXPLORE &rarr;</p>
          </div>
          <div class="ed-meta-foot">
            <span>ACADEMIC RECORD</span>
            <span>PAGE 01</span>
          </div>
        </div>
      </div>\`
  },
  {
    score: { target: 8.57, decimals: 2, unit: 'CGPA' },
    html: \`
      <div class="sb-spread">
        <div class="sb-folio left">
          <div class="ed-meta-row">
            <span><span class="ed-dot"></span>EDUCATION</span>
            <span>FOLIO 02</span>
          </div>
          <div class="ed-body">
            <p class="ed-index-num">02</p>
            <p class="ed-eyebrow">CURRENT DEGREE</p>
            <h2 class="ed-title-lg">B.TECH</h2>
            <div class="ed-rule"></div>
            <p class="ed-institution">2024 – PRESENT</p>
          </div>
          <div class="ed-meta-foot">
            <span>UNDERGRADUATE</span>
            <span>02 / 04</span>
          </div>
        </div>
        <div class="sb-folio right">
          <div class="ed-meta-row">
            <span>ACADEMIC RECORD</span>
            <span>2024 – PRESENT</span>
          </div>
          <div class="ed-body">
            <span class="ed-status"><span class="ed-status-dot"></span>PURSUING</span>
            <p class="ed-degree">B.Tech in Computer Science &amp; Engineering (AI &amp; ML)</p>
            <p class="ed-institution">Chitkara University, Punjab</p>
            <div class="ed-score-block">
              <span class="ed-score-label">ACADEMIC SCORE</span>
              <span class="ed-score-row">
                <span class="ed-score-value" data-score-value>0.00</span>
                <span class="ed-score-unit">CGPA</span>
              </span>
            </div>
            <div class="ed-kv">
              <span class="ed-kv-k">SPECIALIZATION</span>
              <br>
              <span class="ed-kv-v">ARTIFICIAL INTELLIGENCE <br>&amp; MACHINE LEARNING</span>
            </div>
          </div>
          <div class="ed-meta-foot">
            <span>CHITKARA UNIVERSITY</span>
            <span>PAGE 02</span>
          </div>
        </div>
      </div>\`
  },
  {
    score: { target: 87.2, decimals: 1, unit: '%' },
    html: \`
      <div class="sb-spread">
        <div class="sb-folio left">
          <div class="ed-meta-row">
            <span><span class="ed-dot"></span>EDUCATION</span>
            <span>FOLIO 03</span>
          </div>
          <div class="ed-body">
            <p class="ed-index-num">03</p>
            <p class="ed-eyebrow">12TH STANDARD</p>
            <h2 class="ed-title">HIGHER SECONDARY EDUCATION</h2>
            <div class="ed-rule"></div>
            <p class="ed-institution">2022 – 2024</p>
          </div>
          <div class="ed-meta-foot">
            <span>CLASS 12 (+2)</span>
            <span>03 / 04</span>
          </div>
        </div>
        <div class="sb-folio right">
          <div class="ed-meta-row">
            <span>ACADEMIC RECORD</span>
            <span>2022 – 2024</span>
          </div>
          <div class="ed-body">
            <span class="ed-status done"><span class="ed-status-dot"></span>COMPLETED</span>
            <p class="ed-institution">Public Model Senior Secondary School, Uhal</p>
            <div class="ed-score-block">
              <span class="ed-score-label">ACADEMIC SCORE</span>
              <span class="ed-score-row">
                <span class="ed-score-value" data-score-value>0.0</span>
                <span class="ed-score-unit">%</span>
              </span>
            </div>
            <div class="ed-kv">
              <span class="ed-kv-k">SUBJECTS</span>
              <br>
              <div class="ed-subjects">
                <span class="ed-pill">PHYSICS</span>
                <span class="ed-pill">CHEMISTRY</span>
                <span class="ed-pill">MATHEMATICS</span>
                <span class="ed-pill">ENGLISH</span>
                <span class="ed-pill">COMPUTER SCIENCE</span>
              </div>
            </div>
          </div>
          <div class="ed-meta-foot">
            <span>+2</span>
            <span>PAGE 03</span>
          </div>
        </div>
      </div>\`
  },
  {
    score: { target: 92.2, decimals: 1, unit: '%' },
    html: \`
      <div class="sb-spread">
        <div class="sb-folio left">
          <div class="ed-meta-row">
            <span><span class="ed-dot"></span>EDUCATION</span>
            <span>FOLIO 04</span>
          </div>
          <div class="ed-body">
            <p class="ed-index-num">04</p>
            <p class="ed-eyebrow">10TH STANDARD</p>
            <h2 class="ed-title">SECONDARY EDUCATION</h2>
            <div class="ed-rule"></div>
            <p class="ed-institution">2010 – 2022</p>
          </div>
          <div class="ed-meta-foot">
            <span>CLASS 10</span>
            <span>04 / 04</span>
          </div>
        </div>
        <div class="sb-folio right">
          <div class="ed-meta-row">
            <span>ACADEMIC RECORD</span>
            <span>2010 – 2022</span>
          </div>
          <div class="ed-body">
            <span class="ed-status done"><span class="ed-status-dot"></span>COMPLETED</span>
            <p class="ed-institution">Little Angels Public School, Tauni Devi</p>
            <div class="ed-score-block">
              <span class="ed-score-label">ACADEMIC SCORE</span>
              <span class="ed-score-row">
                <span class="ed-score-value" data-score-value>0.0</span>
                <span class="ed-score-unit">%</span>
              </span>
            </div>
            <div class="ed-kv">
              <span class="ed-kv-k">SUBJECTS</span>
              <br>  
              <div class="ed-subjects">
                <span class="ed-pill">SCIENCE</span>
                <span class="ed-pill">MATHEMATICS</span>
                <span class="ed-pill">SOCIAL SCIENCE</span>
                <br>
                <span class="ed-pill">ENGLISH</span>
                <span class="ed-pill">COMPUTER SCIENCE</span>
              </div>
            </div>
          </div>
          <div class="ed-meta-foot">
            <span>10TH</span>
            <span>PAGE 04</span>
          </div>
        </div>
      </div>\`
  }
];
const M = PAGES.length;

const stage = document.getElementById('sbStage');
const sb3d = document.getElementById('sb3d');
const book = document.getElementById('sbBook');
const hint = null;
const leftBtn = document.getElementById('sbLeft');
const rightBtn = document.getElementById('sbRight');
const pageCountEl = document.getElementById('sbPageCount');
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------- score count-up animation */
let scoreRaf = null;
function cancelScoreAnim() {
  if (scoreRaf !== null) {
    cancelAnimationFrame(scoreRaf);
    scoreRaf = null;
  }
}
function runScoreAnim(pageIndex) {
  cancelScoreAnim();
  const cfg = PAGES[pageIndex] && PAGES[pageIndex].score;
  if (!cfg) return;
  const targets = () => document.querySelectorAll('[data-score-value]');
  if (REDUCED) {
    targets().forEach(node => { node.textContent = cfg.target.toFixed(cfg.decimals); });
    return;
  }
  const duration = 680;
  const startTime = performance.now();
  const tickScore = now => {
    const p = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    const val = (eased * cfg.target).toFixed(cfg.decimals);
    targets().forEach(node => { node.textContent = val; });
    if (p < 1) {
      scoreRaf = requestAnimationFrame(tickScore);
    } else {
      targets().forEach(node => { node.textContent = cfg.target.toFixed(cfg.decimals); });
      scoreRaf = null;
    }
  };
  targets().forEach(node => { node.textContent = (0).toFixed(cfg.decimals); });
  scoreRaf = requestAnimationFrame(tickScore);
}

/* ------------------------------------------------ the turning leaf */
const N = 12;
const SPAN = 0.5;
const BETA = 0.58;
let idx = 0, turn = null;
let strips = [];

/* Offscreen canvas typography renderer (strictly black, white #FFFFFF & orange #E99543) */
const PAGE_META = [
  {
    kind: 'cover',
    leftTop: ['VOLUME 01', '2010 — PRESENT'],
    leftBot: ['PORTFOLIO', '01 / 04'],
    rightTop: ['CONTENTS', 'INDEX'],
    rightBot: ['ACADEMIC RECORD', 'PAGE 01'],
  },
  {
    kind: 'btech',
    num: '02',
    eyebrow: 'CURRENT DEGREE',
    title: 'B.TECH',
    duration: '2024 – PRESENT',
    status: 'PURSUING',
    statusDone: false,
    degree: 'B.Tech in Computer Science & Engineering (AI & ML)',
    institution: 'Chitkara University, Punjab',
    score: '8.57',
    unit: 'CGPA',
    extraLabel: 'SPECIALIZATION',
    extraValue: 'ARTIFICIAL INTELLIGENCE & MACHINE LEARNING',
    leftTop: ['EDUCATION', 'FOLIO 02'],
    leftBot: ['UNDERGRADUATE', '02 / 04'],
    rightTop: ['ACADEMIC RECORD', '2024 – PRESENT'],
    rightBot: ['CHITKARA UNIVERSITY', 'PAGE 02'],
  },
  {
    kind: 'school',
    num: '03',
    eyebrow: '12TH STANDARD',
    title: 'HIGHER SECONDARY\\nEDUCATION',
    duration: '2022 – 2024',
    status: 'COMPLETED',
    statusDone: true,
    institution: 'Public Model Senior Secondary School, Uhal',
    score: '87.2',
    unit: '%',
    subjects: ['PHYSICS', 'CHEMISTRY', 'MATHEMATICS', 'ENGLISH', 'COMPUTER SCIENCE'],
    leftTop: ['EDUCATION', 'FOLIO 03'],
    leftBot: ['CLASS 12 (+2)', '03 / 04'],
    rightTop: ['ACADEMIC RECORD', '2022 – 2024'],
    rightBot: ['+2', 'PAGE 03'],
  },
  {
    kind: 'school',
    num: '04',
    eyebrow: '10TH STANDARD',
    title: 'SECONDARY\\nEDUCATION',
    duration: '2010 – 2022',
    status: 'COMPLETED',
    statusDone: true,
    institution: 'Little Angels Public School, Tauni Devi',
    score: '92.2',
    unit: '%',
    subjects: ['SCIENCE', 'MATHEMATICS', 'SOCIAL SCIENCE', 'ENGLISH', 'COMPUTER SCIENCE'],
    leftTop: ['EDUCATION', 'FOLIO 04'],
    leftBot: ['CLASS 10', '04 / 04'],
    rightTop: ['ACADEMIC RECORD', '2010 – 2022'],
    rightBot: ['10TH', 'PAGE 04'],
  },
];

const SANS = 'Inter,"Segoe UI",-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif';
const MONO = 'ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace';
const texCache = new Array(M).fill(null);

function drawWrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '';
  for (let i = 0; i < words.length; i++) {
    const test = line ? line + ' ' + words[i] : words[i];
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y);
      line = words[i];
      y += lineH;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, y);
  return y;
}

function getSpreadTex(pageIndex) {
  if (texCache[pageIndex]) return texCache[pageIndex];
  const W = 1760, H = 1100;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const m = PAGE_META[pageIndex];

  ctx.fillStyle = '#0A0A0A';
  ctx.fillRect(0, 0, W, H);

  const lg = ctx.createLinearGradient(W / 2 - 210, 0, W / 2, 0);
  lg.addColorStop(0, 'rgba(0,0,0,0)');
  lg.addColorStop(1, 'rgba(0,0,0,0.58)');
  ctx.fillStyle = lg;
  ctx.fillRect(W / 2 - 210, 0, 210, H);

  const rg = ctx.createLinearGradient(W / 2, 0, W / 2 + 210, 0);
  rg.addColorStop(0, 'rgba(0,0,0,0.58)');
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(W / 2, 0, 210, H);

  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(W / 2 - 1, 0, 2, H);

  ctx.strokeStyle = '#27272A';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, W - 2, H - 2);
  for (let x = 2; x < 10; x += 3) {
    ctx.fillStyle = '#1c1c1f';
    ctx.fillRect(x, 36, 1, H - 72);
    ctx.fillRect(W - x - 1, 36, 1, H - 72);
  }

  const PAD_X = 96, PAD_Y = 74;
  const drawChrome = (ox, topL, topR, botL, botR) => {
    const lw = W / 2 - PAD_X * 2;
    ctx.font = '500 17px ' + MONO;
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(topL, ox + PAD_X, PAD_Y + 18);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(topR, ox + W / 2 - PAD_X, PAD_Y + 18);
    ctx.strokeStyle = '#27272A';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ox + PAD_X, PAD_Y + 42);
    ctx.lineTo(ox + PAD_X + lw, PAD_Y + 42);
    ctx.moveTo(ox + PAD_X, H - PAD_Y - 42);
    ctx.lineTo(ox + PAD_X + lw, H - PAD_Y - 42);
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(botL, ox + PAD_X, H - PAD_Y - 8);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(botR, ox + W / 2 - PAD_X, H - PAD_Y - 8);
  };

  drawChrome(0, m.leftTop[0], m.leftTop[1], m.leftBot[0], m.leftBot[1]);
  drawChrome(W / 2, m.rightTop[0], m.rightTop[1], m.rightBot[0], m.rightBot[1]);

  if (m.kind === 'cover') {
    const cx = W * 0.25;
    ctx.textAlign = 'center';
    ctx.font = '500 20px ' + MONO;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('MY ACADEMIC JOURNEY', cx, 470);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(cx - 72, 502, 144, 2);
    ctx.font = '800 94px ' + SANS;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('EDUCATION', cx, 610);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(cx - 72, 642, 144, 2);

    const rx = W / 2 + PAD_X;
    ctx.textAlign = 'left';
    ctx.font = '500 20px ' + MONO;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('ACADEMIC TIMELINE', rx, 340);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(rx, 366, 92, 2);

    const rows = [
      ['01', 'EDUCATION', 'COVER'],
      ['02', 'B.TECH', '2024 – PRESENT'],
      ['03', 'CLASS 12 (+2)', '2022 – 2024'],
      ['04', 'CLASS 10', '2010 – 2022'],
    ];
    let ry = 460;
    rows.forEach(([n, lbl, yr]) => {
      ctx.textAlign = 'left';
      ctx.font = '500 20px ' + MONO;
      ctx.fillStyle = '#E99543';
      ctx.fillText(n, rx, ry);
      ctx.font = '700 24px ' + SANS;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(lbl, rx + 52, ry);
      ctx.textAlign = 'right';
      ctx.font = '400 18px ' + MONO;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(yr, W - PAD_X, ry);
      ctx.strokeStyle = '#27272A';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(rx, ry + 26);
      ctx.lineTo(W - PAD_X, ry + 26);
      ctx.stroke();
      ry += 84;
    });
    ctx.textAlign = 'left';
    ctx.font = '500 18px ' + MONO;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('TURN PAGE TO EXPLORE →', rx, ry + 14);
  } else {
    ctx.textAlign = 'left';
    ctx.font = '800 84px ' + SANS;
    ctx.fillStyle = '#E99543';
    ctx.fillText(m.num, PAD_X, 340);

    let y = 410;
    ctx.font = '500 20px ' + MONO;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(m.eyebrow, PAD_X, y);
    y += 76;

    if (m.kind === 'school') {
      ctx.font = '800 56px ' + SANS;
      ctx.fillStyle = '#FFFFFF';
      m.title.split('\\n').forEach(ln => {
        ctx.fillText(ln, PAD_X, y);
        y += 66;
      });
      y += 6;
    } else {
      ctx.font = '800 98px ' + SANS;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(m.title, PAD_X, y + 20);
      y += 64;
    }

    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(PAD_X, y, 92, 2);
    y += 50;
    ctx.font = '400 24px ' + MONO;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(m.duration, PAD_X, y);

    const rx = W / 2 + PAD_X;
    const maxRW = W / 2 - PAD_X * 2;
    ctx.font = '600 18px ' + MONO;
    const bw = ctx.measureText(m.status).width + 48;
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.strokeStyle = m.statusDone ? '#27272A' : 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(rx, 240, bw, 46, 23);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'left';
    ctx.fillText(m.status, rx + 24, 270);

    let ryy = 340;
    if (m.degree) {
      ctx.font = '600 28px ' + SANS;
      ctx.fillStyle = '#FFFFFF';
      ryy = drawWrapText(ctx, m.degree, rx, ryy, maxRW, 38) + 42;
    }
    ctx.font = '400 24px ' + SANS;
    ctx.fillStyle = '#FFFFFF';
    ryy = drawWrapText(ctx, m.institution, rx, ryy, maxRW, 34) + 38;

    ctx.strokeStyle = '#27272A';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(rx, ryy); ctx.lineTo(rx + maxRW, ryy);
    ctx.moveTo(rx, ryy + 178); ctx.lineTo(rx + maxRW, ryy + 178);
    ctx.stroke();

    ctx.font = '500 18px ' + MONO;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('ACADEMIC SCORE', rx, ryy + 48);

    ctx.font = '800 94px ' + SANS;
    ctx.fillStyle = '#E99543';
    ctx.fillText(m.score, rx, ryy + 146);
    const sw = ctx.measureText(m.score).width;
    ctx.font = '600 28px ' + MONO;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(m.unit, rx + sw + 14, ryy + 146);

    ryy += 228;
    if (m.kind === 'btech') {
      ctx.font = '500 18px ' + MONO;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(m.extraLabel, rx, ryy);
      ctx.font = '500 21px ' + MONO;
      ctx.fillStyle = '#FFFFFF';
      drawWrapText(ctx, m.extraValue, rx, ryy + 36, maxRW, 30);
    } else {
      ctx.font = '500 18px ' + MONO;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('SUBJECTS', rx, ryy);
      let px = rx, py = ryy + 30;
      ctx.font = '500 17px ' + MONO;
      m.subjects.forEach(subj => {
        const pw = ctx.measureText(subj).width + 32;
        if (px + pw > rx + maxRW) { px = rx; py += 52; }
        ctx.fillStyle = '#0D0D10';
        ctx.strokeStyle = '#27272A';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(px, py, pw, 40, 20);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(subj, px + 16, py + 26);
        px += pw + 12;
      });
    }
  }

  texCache[pageIndex] = c.toDataURL('image/png');
  return texCache[pageIndex];
}

function el(t, c) { const e = document.createElement(t); if (c) e.className = c; return e; }

function spreadEl(i) {
  const wrap = document.createElement('div');
  wrap.innerHTML = PAGES[i].html.trim();
  return wrap.firstElementChild;
}

function halfEl(pos, i) {
  const d = el('div', 'sb-half ' + pos);
  d.appendChild(spreadEl(i));
  d.appendChild(el('div', 'gutter-shade ' + pos));
  return d;
}

function buildCurl(dir, from, to) {
  strips = [];
  const c = el('div', 'curl ' + dir);
  c.style.setProperty('--n', N);
  c.style.setProperty('--span', SPAN);
  const fromUrl = getSpreadTex(from);
  const toUrl = getSpreadTex(to);
  let host = c;
  const gut = 'calc(var(--bw) * 0.5)';
  const sw = 'calc(var(--bw) * ' + SPAN + ' / ' + N + ')';
  for (let i = 0; i < N; i++) {
    const s = el('div', 'strip');
    s.style.setProperty('--i', i);
    const rightHalfOffset = 'calc(-1 * (' + gut + ' + ' + i + ' * ' + sw + '))';
    const leftHalfOffset  = 'calc(-1 * (' + gut + ' - ' + (i + 1) + ' * ' + sw + '))';
    const f = el('div', 'face front'), b = el('div', 'face back');
    f.style.backgroundImage = 'url(' + fromUrl + ')';
    f.style.backgroundPositionX = dir === 'next' ? rightHalfOffset : leftHalfOffset;
    b.style.backgroundImage = 'url(' + toUrl + ')';
    b.style.backgroundPositionX = dir === 'next' ? leftHalfOffset : rightHalfOffset;
    f.appendChild(el('div', 'sh')); f.appendChild(el('div', 'gl'));
    b.appendChild(el('div', 'sh')); b.appendChild(el('div', 'gl'));
    s.appendChild(f); s.appendChild(b);
    if (i === N - 1) s.classList.add('edge');
    host.appendChild(s);
    host = s;
    strips.push(s);
  }
  return c;
}

function applyTurn(t) {
  const th = Math.PI * t;
  const beta = BETA * Math.sin(Math.PI * t);
  const D = 180 / Math.PI;
  const tt = th + beta, td = 2 * beta / N;
  sb3d.style.setProperty('--tt', (tt * D).toFixed(2) + 'deg');
  sb3d.style.setProperty('--td', (td * D).toFixed(3) + 'deg');
  sb3d.style.setProperty('--shade', Math.sin(Math.PI * t).toFixed(3));
  for (let i = 0; i < strips.length; i++) {
    const l1 = Math.abs(Math.cos(tt - i * td));
    const l2 = Math.abs(Math.cos(tt - (i + 1) * td));
    const st = strips[i].style;
    st.setProperty('--lit', l1.toFixed(3));
    st.setProperty('--a1', ((1 - l1) * 0.62).toFixed(3));
    st.setProperty('--a2', ((1 - l2) * 0.62).toFixed(3));
  }
}

function updateNavUI() {
  const active = turn ? turn.to : idx;
  leftBtn.disabled = active <= 0;
  rightBtn.disabled = active >= M - 1;
  leftBtn.setAttribute('aria-disabled', String(active <= 0));
  rightBtn.setAttribute('aria-disabled', String(active >= M - 1));
  pageCountEl.innerHTML =
    '<span class="cur">' + String(active + 1).padStart(2, '0') + '</span> / ' + String(M).padStart(2, '0');
}

function paint() {
  book.textContent = '';
  if (!turn) {
    const f = el('div', 'sb-full');
    f.appendChild(spreadEl(idx));
    book.appendChild(f);
    sb3d.style.setProperty('--shade', '0');
  } else {
    const next = turn.dir === 'next';
    book.appendChild(halfEl('left',  next ? turn.from : turn.to));
    book.appendChild(halfEl('right', next ? turn.to   : turn.from));
    book.appendChild(buildCurl(turn.dir, turn.from, turn.to));
    applyTurn(turn.t);
  }
  const a = el('button', 'sb-zone sb-prev');
  const b = el('button', 'sb-zone sb-next');
  a.setAttribute('aria-label', 'previous page');
  b.setAttribute('aria-label', 'next page');
  if (idx <= 0) a.classList.add('is-disabled');
  if (idx >= M - 1) b.classList.add('is-disabled');
  book.appendChild(a);
  book.appendChild(b);
  layout();
  updateNavUI();
  if (typeof syncZoomLayer === 'function') syncZoomLayer();
  if (typeof placeLoupe === 'function') placeLoupe();
  if (!turn) runScoreAnim(idx);
}

function layout() {
  sb3d.style.setProperty('--bw', book.clientWidth + 'px');
}
addEventListener('resize', layout);

/* ------------------------------------------------------ spring loop */
let spring = null;
function animateTo(target, onDone, stiff, damp) {
  spring = { kind: 'spring', v: 0, target: target, done: onDone, k: stiff || 150, c: damp || 22 };
  kick();
}
let raf = null, last = 0;
function tick(now) {
  raf = null;
  const dt = Math.min(0.032, (now - last) / 1000 || 0.016); last = now;
  if (spring && turn) {
    const s = spring;
    const x = turn.t - s.target;
    s.v += (-s.k * x - s.c * s.v) * dt;
    turn.t += s.v * dt;
    if (Math.abs(turn.t - s.target) < 0.002 && Math.abs(s.v) < 0.02) {
      turn.t = s.target; spring = null;
      applyTurn(turn.t);
      const d = s.done; d && d();
    } else applyTurn(turn.t);
  }
  viewSpring();
  const lmoved = loupeEase();
  if ((spring || viewActive || lmoved) && raf === null) raf = requestAnimationFrame(tick);
}
function kick() { if (raf === null) { last = performance.now(); raf = requestAnimationFrame(tick); } }

/* ------------------------------------------- tilt + zoom of the book */
const TILT_X = 4.5, TILT_Y = 7;
const ZOOM_MIN = 0.9, ZOOM_MAX = 1.5;
const view = { rx: 0, ry: 0, z: 1, trx: 0, try_: 0, tz: 1 };
let viewActive = false;
let lastZ = 1;
function applyView() {
  sb3d.style.setProperty('--rx', view.rx.toFixed(2) + 'deg');
  sb3d.style.setProperty('--ry', view.ry.toFixed(2) + 'deg');
  sb3d.style.setProperty('--zoom', view.z.toFixed(3));
  if (view.z !== lastZ) { lastZ = view.z; if (typeof placeLoupe === 'function') placeLoupe(); }
}
function viewSpring() {
  const e = 0.14;
  let moved = false;
  for (const [k, t] of [['rx', 'trx'], ['ry', 'try_'], ['z', 'tz']]) {
    const d = view[t] - view[k];
    if (Math.abs(d) > 0.0006) { view[k] += d * e; moved = true; }
    else view[k] = view[t];
  }
  if (moved) applyView();
  viewActive = moved;
  return moved;
}
function setView(rx, ry, z) {
  view.trx = Math.max(-TILT_X, Math.min(TILT_X, rx));
  view.try_ = Math.max(-TILT_Y, Math.min(TILT_Y, ry));
  view.tz = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, z));
  viewActive = true; kick();
}
function tiltTo(cx, cy) {
  if (drag) return;
  const r = book.getBoundingClientRect();
  if (!r.width) return;
  const nx = Math.max(-1, Math.min(1, (cx - (r.left + r.width / 2)) / (r.width * 0.62)));
  const ny = Math.max(-1, Math.min(1, (cy - (r.top + r.height / 2)) / (r.height * 0.9)));
  setView(-ny * TILT_X, nx * TILT_Y, view.tz);
}
addEventListener('pointermove', e => {
  if (e.pointerType === 'touch') return;
  tiltTo(e.clientX, e.clientY);
}, { passive: true });
addEventListener('pointerout', e => { if (!e.relatedTarget) { setView(0, 0, view.tz); returnLoupeHome(); } });
addEventListener('blur', () => { setView(0, 0, view.tz); returnLoupeHome(); });
stage.addEventListener('pointerleave', () => { setView(0, 0, view.tz); returnLoupeHome(); });
stage.addEventListener('dblclick', () => setView(view.trx, view.try_, 1));

/* ------------------------------------------------------- pointer work */
let drag = null;
function bookRect() { return book.getBoundingClientRect(); }
function hideHint() { void hint; }

stage.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  const onBook = e.target.closest('.sb-zone');
  if (!onBook) return;
  const r = bookRect();
  const dir = (e.clientX - r.left) / r.width > 0.5 ? 'next' : 'prev';
  /* Strict non-looping bounds */
  if (dir === 'next' && idx >= M - 1) return;
  if (dir === 'prev' && idx <= 0) return;
  e.preventDefault();
  stage.setPointerCapture(e.pointerId);
  hideHint();
  startTurn(dir, 0);
  drag = { dir: dir, x0: e.clientX, w: r.width, moved: 0, vel: 0, tPrev: performance.now() };
});
stage.addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x0;
  drag.moved = Math.max(drag.moved, Math.abs(dx));
  const raw = (drag.dir === 'next' ? -dx : dx) / (drag.w * 0.62);
  const t = Math.max(0, Math.min(1, raw));
  const now = performance.now();
  drag.vel = (t - (turn ? turn.t : 0)) / Math.max(0.001, (now - drag.tPrev) / 1000);
  drag.tPrev = now;
  if (turn) { turn.t = t; applyTurn(t); }
});
function endDrag() {
  if (!drag) return;
  const d = drag; drag = null;
  if (!turn) return;
  if (d.moved < 6) { commit(); return; }
  const go = turn.t > 0.42 || d.vel > 1.1;
  if (go) commit(); else cancel();
}
stage.addEventListener('dragstart', e => e.preventDefault());
stage.addEventListener('selectstart', e => e.preventDefault());
stage.addEventListener('pointerup', endDrag);
stage.addEventListener('pointercancel', endDrag);

/* ------------------------------------------------------ turn control (NO LOOPING) */
function startTurn(dir, t) {
  const targetIdx = dir === 'next' ? idx + 1 : idx - 1;
  if (targetIdx < 0 || targetIdx >= M) return;
  cancelScoreAnim();
  spring = null;
  if (turn) { idx = turn.to; turn = null; }
  returnLoupeHome();
  const from = idx;
  const nextTo = dir === 'next' ? from + 1 : from - 1;
  if (nextTo < 0 || nextTo >= M) return;
  turn = { dir: dir, from: from, to: nextTo, t: t || 0 };
  paint();
}
function commit() {
  if (!turn) return;
  if (REDUCED) { idx = turn.to; turn = null; paint(); return; }
  animateTo(1, () => { idx = turn.to; turn = null; paint(); }, 220, 29);
  kick();
}
function cancel() {
  if (!turn) return;
  animateTo(0, () => { turn = null; paint(); }, 200, 27);
  kick();
}
function step(dir) {
  if (turn) { idx = turn.to; turn = null; }
  const targetIdx = dir === 'next' ? idx + 1 : idx - 1;
  if (targetIdx < 0 || targetIdx >= M) return;
  startTurn(dir, 0);
  commit();
}
leftBtn.onclick = () => { if (idx <= 0) return; hideHint(); step('prev'); };
rightBtn.onclick = () => { if (idx >= M - 1) return; hideHint(); step('next'); };
addEventListener('keydown', e => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  e.preventDefault(); hideHint();
  step(e.key === 'ArrowRight' ? 'next' : 'prev');
});

/* --------------------------------------------------- loupe (auto-returns smoothly) */
const loupe = document.getElementById('loupe');
const zoomWrap = document.getElementById('zoomWrap');
const zoomInner = document.getElementById('zoomInner');
const MAG = 2.3;
let lx = null, ly = null, lgrab = null, lTarget = null;
let loupeIdleTimer = null;

function loupeSize() { return Math.round(Math.max(145, Math.min(220, book.clientWidth * 0.21))); }
function bookBox() { return { x: 0, y: 0, w: book.clientWidth, h: book.clientHeight }; }
function loupeHome() {
  const b = bookBox();
  return { x: b.x + b.w * 0.89, y: b.y + b.h * 0.84 };
}
function restLoupe() {
  const home = loupeHome();
  lx = home.x;
  ly = home.y;
  lTarget = null;
  placeLoupe();
}
function returnLoupeHome() {
  if (lgrab || lx === null) return;
  const home = loupeHome();
  if (Math.hypot(home.x - lx, home.y - ly) < 1) return;
  lTarget = home;
  kick();
}
function syncZoomLayer() {
  zoomInner.textContent = '';
  for (const c of book.children) {
    if (c.classList.contains('sb-zone') || c.classList.contains('curl')) continue;
    zoomInner.appendChild(c.cloneNode(true));
  }
}
function placeLoupe() {
  if (lx === null) return;
  const B = bookBox(), bw = B.w, bh = B.h;
  if (!bw) return;
  const R = loupeSize() / 2, bez = R * 2 * 0.055;
  loupe.style.setProperty('--lr', R * 2 + 'px');
  loupe.style.transform = 'translate3d(' + (lx - R).toFixed(1) + 'px,' + (ly - R).toFixed(1) + 'px,0)';
  loupe.classList.add('on');

  const z = view.z, cx = bw / 2, cy = bh / 2;
  const x0 = cx + (0 - cx) * z, x1 = cx + (bw - cx) * z;
  const y0 = cy + (0 - cy) * z, y1 = cy + (bh - cy) * z;
  const nx = Math.max(x0, Math.min(lx, x1));
  const ny = Math.max(y0, Math.min(ly, y1));
  const inside = (lx > x0 && lx < x1 && ly > y0 && ly < y1)
    ? Math.min(lx - x0, x1 - lx, ly - y0, y1 - ly)
    : -Math.hypot(lx - nx, ly - ny);
  const k = Math.max(0, Math.min(1, (inside + R * 0.35) / (R * 0.5)));

  zoomWrap.style.opacity = k.toFixed(3);
  if (k <= 0.002) return;
  const r = (R - bez).toFixed(1);
  const mask = 'radial-gradient(circle ' + r + 'px at ' + lx.toFixed(1) + 'px ' + ly.toFixed(1) + 'px,#000 calc(100% - 1px),transparent 100%)';
  zoomWrap.style.webkitMaskImage = mask;
  zoomWrap.style.maskImage = mask;
  const px = cx + (lx - cx) / z, py = cy + (ly - cy) / z, s = MAG * z;
  zoomInner.style.transform = 'translate(' + (lx - px * s).toFixed(1) + 'px,' + (ly - py * s).toFixed(1) + 'px) scale(' + s.toFixed(4) + ')';
}
function loupeEase() {
  if (!lTarget) return false;
  if (lgrab) { lTarget = null; return false; }
  const dx = lTarget.x - lx, dy = lTarget.y - ly;
  if (Math.abs(dx) < 0.8 && Math.abs(dy) < 0.8) {
    lx = lTarget.x; ly = lTarget.y; lTarget = null;
    placeLoupe();
    return false;
  }
  lx += dx * 0.34;
  ly += dy * 0.34;
  placeLoupe();
  return true;
}
function scheduleLoupeReturn() {
  clearTimeout(loupeIdleTimer);
  returnLoupeHome();
}
loupe.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  e.preventDefault(); e.stopPropagation();
  clearTimeout(loupeIdleTimer);
  lTarget = null;
  lgrab = { cx: e.clientX, cy: e.clientY, lx0: lx, ly0: ly };
  loupe.classList.add('held');
  loupe.setPointerCapture(e.pointerId);
  hideHint();
});
loupe.addEventListener('pointermove', e => {
  if (!lgrab) return;
  const b = bookBox(), R = loupeSize() / 2;
  lx = Math.max(b.x - R * 0.5, Math.min(b.x + b.w + R * 0.5, lgrab.lx0 + (e.clientX - lgrab.cx)));
  ly = Math.max(b.y - R * 0.5, Math.min(b.y + b.h + R * 0.7, lgrab.ly0 + (e.clientY - lgrab.cy)));
  placeLoupe();
});
function dropLoupe() {
  if (!lgrab) return;
  lgrab = null;
  loupe.classList.remove('held');
  scheduleLoupeReturn();
}
loupe.addEventListener('pointerup', dropLoupe);
loupe.addEventListener('pointercancel', dropLoupe);
addEventListener('resize', () => { lx = null; restLoupe(); });

/* ------------------------------------------------------------- boot */
(function boot() {
  idx = 0;
  paint();
  applyView();
  restLoupe();
  const warm = () => { for (let i = 0; i < M; i++) getSpreadTex(i); };
  if ('requestIdleCallback' in window) requestIdleCallback(warm, { timeout: 600 });
  else setTimeout(warm, 80);
  document.body.dataset.ready = '1';
})();
</script>
</body>
</html>
`;

export function createSketchbookDocument(assetBaseUrl = "/sketchbook/") {
  void assetBaseUrl;
  return CANONICAL_SKETCHBOOK_HTML;
}

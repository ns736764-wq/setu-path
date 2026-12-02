export const styles = `
html:has(.sp-app){scroll-padding-top:132px;scroll-behavior:smooth}
body:has(.sp-app){margin:0;display:block;min-width:0;background:#f5f5dc}
#root:has(.sp-app){width:100%;max-width:none;margin:0;padding:0;text-align:left;min-height:100vh}

.sp-app{
  --burnt:#e35336;--burnt-deep:#b9381f;--burnt-soft:#fff1ee;
  --cream:#f5f5dc;--cream-border:#dfd7bc;--canvas:#fbfbf6;--surface:#ffffff;
  --sandy:#f4a460;--sandy-hover:#f7b67c;--sandy-text:#ffe4c4;
  --sienna:#a0522d;--sienna-dark:#874222;
  --stone-200:#e6dec8;--stone-300:#d6ceb8;--stone-400:#a8a29e;--stone-600:#57534e;--stone-700:#44403c;--stone-900:#1c1917;
  --success:#15803d;--success-bg:#f0fdf4;--warning:var(--burnt-deep);--error:#b91c1c;--error-bg:#fef2f2;--info:var(--sienna);
  --ink:var(--stone-900);--heading:var(--stone-900);--muted:var(--stone-600);--accent:var(--burnt);--green:var(--sienna);--line:var(--stone-200);
  --radius-sm:8px;--radius-md:10px;--radius-lg:12px;
  min-height:100vh;width:100%;display:flex;flex-direction:column;background:var(--cream);color:var(--ink);
  font:400 16px/1.65 "Source Sans 3","Source Sans 3 Fallback","Noto Sans Devanagari",system-ui,-apple-system,"Segoe UI",sans-serif;
  text-align:left;color-scheme:light;-webkit-font-smoothing:antialiased
}
.sp-app *,.sp-app *::before,.sp-app *::after{box-sizing:border-box}
.sp-app :where(h1,h2,h3,p,ul,ol){margin:0}
.sp-app h1,.sp-app h2,.sp-app h3,.sp-brand strong{
  color:var(--heading);
  font-family:"Lexend","Lexend Fallback","Noto Sans Devanagari",system-ui,-apple-system,sans-serif;
  text-wrap:pretty
}
.sp-app h1{font-size:clamp(1.9rem,3.2vw,2.5rem);line-height:1.18;font-weight:700;letter-spacing:-0.025em;color:var(--stone-900)}
.sp-app h2{font-size:clamp(1.3rem,2vw,1.55rem);line-height:1.28;font-weight:700;letter-spacing:-0.018em}
.sp-app h3{font-size:1.15rem;line-height:1.36;font-weight:600;letter-spacing:-0.01em}
.sp-app :is(button,a,select,input,textarea):focus-visible{outline:2px solid var(--burnt);outline-offset:2px}
.sp-skip-link{position:absolute;left:-9999px;top:8px;z-index:100;padding:10px 16px;border-radius:9px;background:var(--stone-900);color:#ffffff;font-size:14px;font-weight:700;text-decoration:none}
.sp-skip-link:focus{left:16px}
.sp-app :is(button,a){-webkit-tap-highlight-color:transparent}
.sp-app button,.sp-app select,.sp-app textarea,.sp-app input{font:inherit;color:inherit}

/* Unified Button System */
.sp-app button,.sp-app a.sp-primary,.sp-app a.sp-btn{
  display:inline-flex;align-items:center;justify-content:center;gap:8px;
  min-height:40px;padding:8px 16px;border-radius:9px;
  border:1px solid var(--line);background:var(--surface);color:var(--ink);
  font-size:14px;font-weight:600;line-height:1.3;letter-spacing:0;
  cursor:pointer;text-decoration:none;white-space:nowrap;
  transition:background-color 180ms ease,border-color 180ms ease,color 180ms ease,transform 200ms cubic-bezier(.22,1,.36,1),box-shadow 220ms ease
}
.sp-app button:hover:not(:disabled),.sp-app a.sp-primary:hover,.sp-app a.sp-btn:hover{border-color:var(--stone-400);transform:translateY(-1px)}
.sp-app button:active:not(:disabled),.sp-app a.sp-primary:active,.sp-app a.sp-btn:active{transform:scale(.97)}
.sp-app button:disabled{opacity:.6;cursor:not-allowed}
.sp-app button svg,.sp-app a.sp-primary svg,.sp-app a.sp-btn svg{width:16px;height:16px;flex-shrink:0;transition:transform 220ms cubic-bezier(.22,1,.36,1)}

.sp-app button.sp-primary,.sp-app a.sp-primary,.sp-app button.sp-btn-primary,.sp-app a.sp-btn-primary{
  background:var(--sienna);border-color:var(--sienna);color:#ffffff
}
.sp-app button.sp-primary:hover:not(:disabled),.sp-app a.sp-primary:hover,.sp-app button.sp-btn-primary:hover:not(:disabled),.sp-app a.sp-btn-primary:hover{
  background:var(--sienna-dark);border-color:var(--sienna-dark);color:#ffffff
}
.sp-app button.sp-btn-secondary{
  background:var(--cream);border-color:var(--cream-border);color:var(--sienna-dark)
}
.sp-app button.sp-btn-secondary:hover:not(:disabled){
  background:#ececc8;border-color:var(--sienna)
}
.sp-app button.sp-btn-outline{
  background:var(--surface);border-color:var(--stone-300);color:var(--stone-900)
}
.sp-app button.sp-btn-outline:hover:not(:disabled){
  background:var(--canvas);border-color:var(--sienna);color:var(--sienna-dark)
}
.sp-app button.sp-btn-ghost{
  background:transparent;border-color:transparent;color:var(--muted)
}
.sp-app button.sp-btn-ghost:hover:not(:disabled){
  background:var(--cream);color:var(--sienna-dark);border-color:transparent
}
.sp-app button.sp-btn-danger{
  background:var(--surface);border-color:#f5c2c0;color:var(--error)
}
.sp-app button.sp-btn-danger:hover:not(:disabled){
  background:var(--error-bg);border-color:var(--error)
}
.sp-app button.sp-btn-google{
  width:100%;background:var(--surface);border-color:var(--stone-300);color:var(--stone-900);font-weight:600
}
.sp-app button.sp-btn-google:hover:not(:disabled){
  background:var(--canvas);border-color:var(--sienna)
}
.sp-app button.sp-btn-lg{min-height:44px;padding:10px 18px;font-size:14.5px}
.sp-app button.sp-icon-btn{min-height:36px;width:36px;padding:0;border-radius:9px}
.sp-app button.sp-small{min-height:34px;padding:6px 12px;font-size:13px}

/* Container & Header */
.sp-wrap{width:min(calc(100% - 48px),1184px);margin-inline:auto}
.sp-header{position:sticky;top:0;z-index:10;background:var(--surface);border-bottom:1px solid var(--line)}
.sp-top,.sp-controls,.sp-tabs,.sp-brand,.sp-card-meta,.sp-card-actions,.sp-source,.sp-samples,.sp-pills,.sp-filter-foot,.sp-matcher-head,.sp-feed-head,.sp-voice-buttons{display:flex;align-items:center}
.sp-top{min-height:74px;padding-block:10px;justify-content:space-between;gap:16px}
.sp-brand{gap:12px}
.sp-brand-symbol{display:grid;place-items:center;width:44px;height:44px;border-radius:12px;background:linear-gradient(135deg,var(--burnt),#c94127);color:var(--cream);flex-shrink:0;box-shadow:0 4px 12px rgba(227,83,54,.24);transition:transform 280ms cubic-bezier(.34,1.56,.64,1),box-shadow 260ms ease}
.sp-brand:hover .sp-brand-symbol{transform:rotate(-5deg) scale(1.06);box-shadow:0 8px 18px rgba(227,83,54,.3)}
.sp-brand strong{font-size:23px;line-height:1.1;display:block;letter-spacing:-0.025em;font-weight:700;color:var(--stone-900)}
.sp-brand strong span{color:var(--sienna)}
.sp-brand small{display:block;font-size:12px;color:var(--muted);margin-top:2px;line-height:1.3}
.sp-controls{gap:10px;flex-wrap:wrap;justify-content:flex-end}

.sp-languages{display:inline-flex;align-items:center;gap:2px;min-height:36px;border:1px solid var(--line);border-radius:9px;padding:3px;background:var(--canvas)}
.sp-languages>svg{margin:0 5px;color:var(--muted)}
.sp-languages button{font-size:12.5px;padding:4px 9px;border-color:transparent;border-radius:6px;min-height:28px;background:transparent;color:var(--muted)}
.sp-languages button:hover:not(:disabled){color:var(--ink);background:rgba(255,255,255,.7);border-color:transparent}
.sp-languages button[aria-pressed=true]{color:var(--sienna-dark);background:var(--cream);border-color:var(--cream-border);font-weight:700}

.sp-app button.sp-lite-switch{font-size:13px;min-height:36px;padding:6px 12px;border-radius:9px;background:var(--canvas);border-color:var(--line)}
.sp-switch{width:28px;height:16px;background:var(--stone-300);border-radius:999px;padding:2px;display:block;transition:background-color 200ms ease}
.sp-switch::before{content:"";display:block;width:12px;height:12px;border-radius:50%;background:white;transition:transform 240ms cubic-bezier(.34,1.56,.64,1)}
[aria-pressed=true]>.sp-switch{background:var(--burnt)}
[aria-pressed=true]>.sp-switch::before{transform:translateX(12px)}

.sp-account-controls{display:flex;align-items:center;gap:8px;min-width:0}
.sp-app button.sp-header-auth-btn{min-height:36px;padding:6px 14px;font-size:13px}
.sp-app button.sp-account-pill{min-width:0;max-width:210px;min-height:36px;padding:6px 13px;border-radius:999px;font-size:13px}
.sp-account-pill span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

.sp-tabs{gap:8px;border-top:1px solid rgba(230,222,200,.55);padding-top:2px}
.sp-tabs button{
  position:relative;border:0;border-bottom:3px solid transparent;border-radius:8px 8px 0 0;
  padding:10px 12px 11px;background:transparent;font-size:14px;font-weight:600;
  color:var(--muted);min-height:44px
}
.sp-tabs button::after{
  content:"";position:absolute;left:10px;right:10px;bottom:-3px;height:3px;border-radius:999px;
  background:var(--burnt);transform:scaleX(0);transform-origin:center;
  transition:transform 280ms cubic-bezier(.22,1,.36,1)
}
.sp-tabs button:hover:not(:disabled){color:var(--sienna-dark);background:var(--canvas);border-color:transparent;transform:none}
.sp-tabs button:hover:not(:disabled) svg{transform:translateY(-1px) scale(1.06)}
.sp-tabs button[aria-current=page]{color:var(--sienna-dark);background:transparent}
.sp-tabs button[aria-current=page]::after{transform:scaleX(1)}
.sp-count{background:var(--cream);border:1px solid var(--cream-border);border-radius:999px;padding:1px 7px;font-size:11px;color:var(--sienna-dark);font-weight:700;animation:sp-pop-in 320ms cubic-bezier(.34,1.56,.64,1)}

/* Main Layout & Flowy Motion System */
.sp-main{position:relative;overflow-x:clip;padding-block:30px 48px;flex:1;width:100%;background:var(--cream)}
.sp-app:not(.sp-lite) .sp-main::before{
  content:"";position:absolute;inset:-80px -5% auto -5%;height:380px;pointer-events:none;z-index:0;
  background:radial-gradient(ellipse 55% 60% at 18% 25%,rgba(244,164,96,.16),transparent 70%),radial-gradient(ellipse 50% 55% at 85% 20%,rgba(227,83,54,.08),transparent 72%)
}
.sp-main>.sp-wrap{position:relative;z-index:1}
.sp-tab-panel{animation:sp-panel-in 260ms cubic-bezier(.22,1,.36,1)}
@keyframes sp-panel-in{from{transform:translateY(6px)}to{transform:translateY(0)}}
@keyframes sp-flow-up{from{opacity:0;transform:translateY(16px) scale(.988)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes sp-pop-in{0%{opacity:0;transform:scale(.84)}70%{transform:scale(1.04)}100%{opacity:1;transform:scale(1)}}
@keyframes sp-reveal-down{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}}
@keyframes sp-dialog-in{from{opacity:0;transform:translateY(18px) scale(.96)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes sp-backdrop-in{from{opacity:0}to{opacity:1}}
.sp-page-heading{margin-bottom:18px}
.sp-page-heading p,.sp-muted{color:var(--muted);font-size:14.5px;line-height:1.6}
.sp-page-heading p{margin-top:6px}
.sp-privacy,.sp-status{display:flex;align-items:center;gap:9px;color:var(--stone-700);font-size:14px;line-height:1.55}
.sp-privacy svg{color:var(--sienna)}
.sp-privacy{margin-bottom:18px}
.sp-privacy svg,.sp-status svg{width:17px;height:17px;flex-shrink:0}
.sp-status{border:1px solid var(--cream-border);background:var(--cream);color:var(--sienna-dark);border-radius:var(--radius-md);padding:10px 14px;margin-bottom:16px}
.sp-panel{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius-lg)}

/* Discover Hero & Summary Strip */
.sp-discover-hero{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:18px 24px;align-items:end;margin-bottom:20px}
.sp-discover-heading{margin-bottom:0}
.sp-discover-heading .sp-privacy{margin:8px 0 0}
.sp-summary-strip{display:grid;grid-template-columns:repeat(3,minmax(145px,1fr));gap:12px;margin-bottom:0}
.sp-stat-card{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px 16px;background:var(--surface);border:1px solid var(--line);border-radius:var(--radius-lg);text-align:left;animation:sp-flow-up 480ms cubic-bezier(.22,1,.36,1) both;transition:transform 240ms cubic-bezier(.22,1,.36,1),box-shadow 240ms ease,border-color 220ms ease}
.sp-summary-strip>:nth-child(1){animation-delay:40ms}
.sp-summary-strip>:nth-child(2){animation-delay:110ms}
.sp-summary-strip>:nth-child(3){animation-delay:180ms}
.sp-stat-card>div{display:grid;gap:2px}
.sp-stat-icon{color:var(--sienna);opacity:.85;flex-shrink:0;transition:transform 260ms cubic-bezier(.34,1.56,.64,1)}
.sp-app button.sp-stat-btn{width:100%;min-height:64px;justify-content:space-between;padding:13px 16px;border-radius:var(--radius-lg);font-weight:inherit}
.sp-app button.sp-stat-btn:hover:not(:disabled){border-color:var(--sienna);background:var(--cream);transform:translateY(-3px);box-shadow:0 10px 22px -10px rgba(160,82,45,.22)}
.sp-app button.sp-stat-btn:hover:not(:disabled) .sp-stat-icon{transform:scale(1.14) rotate(-6deg)}
.sp-stat-label{font-size:12.5px;color:var(--muted);font-weight:600;white-space:nowrap}
.sp-stat-val{display:inline-flex;align-items:center;gap:5px;font-family:"Lexend",system-ui,sans-serif;font-size:20px;font-weight:700;color:var(--sienna-dark);font-variant-numeric:tabular-nums;line-height:1.15}

/* Matcher */
.sp-matcher{position:relative;z-index:4;padding:0;overflow:visible;border-radius:var(--radius-lg);animation:sp-flow-up 520ms 120ms cubic-bezier(.22,1,.36,1) both}
.sp-matcher-head{justify-content:space-between;align-items:center;gap:18px;padding:20px 24px;border-radius:var(--radius-lg) var(--radius-lg) 0 0;background:linear-gradient(125deg,#994c29,#ad5932,#8d4423);color:white;border-bottom:1px solid var(--sienna-dark)}
.sp-kicker{display:inline-block;margin-bottom:4px;font-size:11.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--sandy-text)}
.sp-matcher-head h2{font-size:21px;color:white}
.sp-matcher-head .sp-muted{margin-top:4px;color:var(--cream);font-size:14px}
.sp-voice{max-width:50%;min-width:260px;display:flex;flex-direction:column;align-items:flex-end;gap:8px}
.sp-voice-buttons{justify-content:flex-end;flex-wrap:wrap;gap:8px}
.sp-app .sp-matcher-head button.sp-voice-main{background:var(--sandy);border-color:var(--sandy);color:var(--stone-900);font-weight:700;min-height:40px;padding:8px 15px;box-shadow:0 4px 12px rgba(28,25,23,.14)}
.sp-app .sp-matcher-head button.sp-voice-main:hover:not(:disabled){background:var(--sandy-hover);border-color:var(--sandy-hover);transform:translateY(-1px);box-shadow:0 6px 16px rgba(28,25,23,.2)}
.sp-app .sp-matcher-head button.sp-voice-main.is-listening{background:#ffffff;border-color:#ffe4c4;color:var(--burnt-deep);box-shadow:0 0 0 3px rgba(244,164,96,.4)}
.sp-app .sp-matcher-head button.sp-voice-sample-btn{background:rgba(255,255,255,.14);border-color:rgba(255,228,196,.45);color:#ffffff;font-weight:600;min-height:38px}
.sp-app .sp-matcher-head button.sp-voice-sample-btn:hover:not(:disabled){background:rgba(255,255,255,.24);border-color:#ffe4c4}
.sp-voice-wave-box{display:flex;align-items:center;gap:10px;padding:8px 13px;border-radius:12px;background:rgba(28,25,23,.26);border:1px solid rgba(255,228,196,.42);max-width:100%;animation:sp-pop-in 260ms cubic-bezier(.22,1,.36,1)}
.sp-voice-bars{display:flex;align-items:center;gap:3px;height:28px;flex-shrink:0}
.sp-voice-bar{width:3.5px;height:26px;border-radius:999px;background:var(--sandy);transform-origin:center;transform:scaleY(0.22);transition:transform 65ms ease-out,background-color 140ms ease;will-change:transform}
.sp-voice-bar.is-hot{background:#ffe4c4}
.sp-voice-wave-copy{display:grid;gap:1px;min-width:0;text-align:left}
.sp-voice-wave-status{font-size:12.5px;font-weight:700;color:#ffffff;line-height:1.25}
.sp-voice-live-text{font-size:12.5px;color:var(--cream);line-height:1.35;max-width:280px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sp-voice-note{margin-top:2px;font-size:12.5px;color:var(--cream);line-height:1.45;text-align:right}
.sp-transcript{animation:sp-appear .22s ease-out}
@keyframes sp-appear{from{opacity:0;transform:translateY(-3px)}to{opacity:1;transform:translateY(0)}}

.sp-fields{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;padding:22px 24px;background:var(--cream)}
.sp-fields label,.sp-label,.sp-field-label{font-size:14px;font-weight:600;display:block;color:var(--stone-700)}
.sp-fields select,.sp-app textarea,.sp-field-label select,.sp-field-label input,.sp-select-native{
  background:var(--surface);border:1.5px solid var(--stone-300);border-radius:10px;
  padding:9px 12px;width:100%;color:var(--ink);font-size:15px;min-height:44px;margin-top:6px;
  transition:border-color 160ms ease,box-shadow 160ms ease,background-color 160ms ease
}
.sp-fields select:hover,.sp-field-label select:hover,.sp-field-label input:hover,.sp-select-native:hover{border-color:var(--sienna)}
.sp-fields select,.sp-field-label select,.sp-select-native{
  display:block;font-weight:600;padding-right:38px;appearance:none;-webkit-appearance:none;
  background-color:#fffdf8;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='15' height='15' viewBox='0 0 24 24' fill='none' stroke='%23874222' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
  background-repeat:no-repeat;background-position:right 12px center;cursor:pointer
}
.sp-fields select::picker-icon,.sp-select-native::picker-icon{display:none}

/* Custom Burnt Sienna Themed Select Controls */
.sp-select-field{display:block;min-width:0;position:relative}
.sp-select-field.is-open{z-index:40}
.sp-select-label{display:block;font-size:14px;font-weight:600;color:#44403c}
.sp-select-wrap{position:relative;margin-top:6px}
.sp-select-field.is-compact .sp-select-wrap{margin-top:0}
.sp-select-btn,.sp-app button.sp-select-btn{
  display:flex;align-items:center;justify-content:space-between;gap:10px;
  width:100%;min-height:44px;padding:7px 8px 7px 12px;
  border-radius:10px;border:1.5px solid #d6ceb8;
  background:linear-gradient(180deg,#ffffff 0%,#fbf7ec 100%);
  color:#1c1917;font:inherit;font-size:14.5px;font-weight:600;line-height:1.3;
  text-align:left;white-space:normal;cursor:pointer;
  box-shadow:0 1px 2px rgba(160,82,45,.07),inset 0 1px 0 rgba(255,255,255,.85);
  transition:border-color 180ms ease,background 180ms ease,box-shadow 180ms ease,transform 180ms cubic-bezier(.22,1,.36,1)
}
.sp-select-btn:hover,.sp-app button.sp-select-btn:hover:not(:disabled){
  border-color:#a0522d;
  background:linear-gradient(180deg,#fffdf8 0%,#f5f0dc 100%);
  box-shadow:0 4px 12px -4px rgba(160,82,45,.18);
  transform:translateY(-1px)
}
.sp-select-btn:active,.sp-app button.sp-select-btn:active:not(:disabled){transform:scale(.99)}
.sp-select-btn:focus-visible{outline:2px solid #e35336;outline-offset:2px}
.sp-select-btn.is-accent,.sp-app button.sp-select-btn.is-accent{
  border-color:#c97b53;
  background:linear-gradient(180deg,#fff9ef 0%,#f8ebd0 100%);
  color:#874222
}
.sp-select-btn.is-open,.sp-app button.sp-select-btn.is-open{
  border-color:#e35336;
  background:#ffffff;
  box-shadow:0 0 0 3px rgba(227,83,54,.18),0 8px 18px -6px rgba(160,82,45,.2);
  transform:none
}
.sp-select-btn.is-compact,.sp-app button.sp-select-btn.is-compact{
  min-height:38px;padding:5px 6px 5px 10px;border-radius:9px;
  background:linear-gradient(180deg,#fbf8f1 0%,#f5f0dc 100%);
  border-color:#dfd7bc;font-size:13.5px;gap:7px;width:auto
}
.sp-select-main{display:inline-flex;align-items:center;gap:8px;min-width:0;flex:1}
.sp-select-prefix{display:inline-flex;align-items:center;color:#a0522d;flex-shrink:0}
.sp-select-dot{width:7px;height:7px;border-radius:50%;background:#e35336;flex-shrink:0;box-shadow:0 0 0 2px #fff1ee}
.sp-select-val{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sp-select-chevron{
  display:grid;place-items:center;width:28px;height:28px;border-radius:7px;flex-shrink:0;
  background:#f5ebd4;color:#874222;border:1px solid #e6dec8;
  transition:transform 220ms cubic-bezier(.22,1,.36,1),background-color 180ms ease,color 180ms ease,border-color 180ms ease
}
.sp-select-btn.is-compact .sp-select-chevron{width:24px;height:24px;border-radius:6px}
.sp-select-btn:hover .sp-select-chevron{background:#f0dec0;border-color:#d4b48c;color:#a0522d}
.sp-select-btn.is-open .sp-select-chevron{transform:rotate(180deg);background:#fff1ee;border-color:#fbd5cd;color:#b9381f}
.sp-select-menu{
  position:absolute;top:calc(100% + 6px);left:0;right:0;min-width:100%;z-index:50;
  margin:0;padding:6px;list-style:none;max-height:260px;overflow-y:auto;
  background:#ffffff;border:1.5px solid #d9cfb8;border-radius:12px;
  box-shadow:0 18px 36px -8px rgba(135,66,34,.22),0 4px 10px rgba(28,25,23,.06);
  animation:sp-menu-in 180ms cubic-bezier(.22,1,.36,1);
  scrollbar-width:thin;scrollbar-color:#d6ceb8 transparent
}
.sp-select-menu.is-up{top:auto;bottom:calc(100% + 6px)}
.sp-select-menu.is-compact{left:auto;right:0;min-width:140px}
.sp-select-menu:focus{outline:none}
.sp-select-option{
  display:flex;align-items:center;justify-content:space-between;gap:10px;
  min-height:38px;padding:7px 10px;border-radius:8px;
  font-size:14px;font-weight:500;color:#1c1917;cursor:pointer;
  transition:background-color 120ms ease,color 120ms ease
}
.sp-select-option.is-active{background:#f5f5dc;color:#874222}
.sp-select-option.is-selected{background:#fff1ee;color:#874222;font-weight:700}
.sp-select-option.is-selected.is-active{background:#fae5df}
.sp-select-check{color:#e35336;flex-shrink:0}
@keyframes sp-menu-in{from{opacity:0;transform:translateY(-4px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}

.sp-filter-foot{justify-content:space-between;gap:14px;padding:14px 24px;font-size:13.5px;flex-wrap:wrap;background:var(--surface);border-top:1px solid var(--line);border-radius:0 0 var(--radius-lg) var(--radius-lg)}
.sp-filter-actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-left:auto}
.sp-app button.sp-apply-pending{border-color:var(--burnt);box-shadow:0 0 0 3px rgba(227,83,54,.24)}
.sp-check{display:flex;align-items:center;gap:9px;cursor:pointer;color:var(--ink);font-size:14px}
.sp-check input{width:17px;height:17px;flex-shrink:0;accent-color:var(--burnt);margin:0;cursor:pointer}
.sp-app button.sp-text,.sp-app button.sp-guide-link{border-color:transparent;background:transparent;padding:6px 10px;min-height:34px;font-size:13.5px;color:var(--muted)}
.sp-app button.sp-text:hover:not(:disabled),.sp-app button.sp-guide-link:hover:not(:disabled){background:var(--cream);color:var(--sienna-dark);border-color:transparent}

/* Directory & Cards */
.sp-feed{margin-top:28px;scroll-margin-top:145px}
.sp-feed-head,.sp-card-meta,.sp-card-actions{justify-content:space-between;gap:12px}
.sp-feed-head{flex-wrap:wrap}
.sp-total{font-size:13.5px;color:var(--sienna-dark);font-weight:700;font-variant-numeric:tabular-nums}
.sp-dir-filters{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px 20px;margin:14px 0 20px;padding:14px 18px;background:var(--surface);border:1px solid var(--line);border-radius:var(--radius-lg)}
.sp-filter-group{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
.sp-filter-label{font-size:11.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin-right:4px}
.sp-pills,.sp-samples{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.sp-pills{margin:0}
.sp-pills button{border-radius:999px;font-size:13px;padding:6px 14px;min-height:34px;background:var(--canvas);border-color:var(--line);color:var(--stone-700)}
.sp-pills button:hover:not(:disabled){border-color:var(--sienna);color:var(--sienna-dark)}
.sp-pills button[aria-pressed=true]{background:var(--sienna);border-color:var(--sienna);color:white}

.sp-source-seg{display:inline-flex;align-items:center;flex-wrap:wrap;gap:4px;padding:4px;background:var(--canvas);border:1px solid var(--line);border-radius:10px}
.sp-source-seg button.sp-source-pill{border:1px solid transparent;border-radius:7px;font-size:12.5px;padding:5px 11px;min-height:30px;background:transparent;color:var(--muted)}
.sp-source-seg button.sp-source-pill:hover:not(:disabled){color:var(--ink);border-color:transparent}
.sp-source-seg button.sp-source-pill[aria-pressed=true]{background:var(--cream);border-color:var(--cream-border);color:var(--sienna-dark);font-weight:700}

.sp-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
.sp-app:not(.sp-lite) .sp-reveal{opacity:0;transform:translateY(22px) scale(.985);transition:opacity 500ms cubic-bezier(.22,1,.36,1),transform 540ms cubic-bezier(.22,1,.36,1),box-shadow 240ms ease,border-color 220ms ease;transition-delay:calc(var(--i,0) * 55ms)}
.sp-app:not(.sp-lite) .sp-reveal.is-visible{opacity:1;transform:translateY(0) scale(1)}
.sp-app:not(.sp-lite) .sp-reveal.is-visible:hover{transition-delay:0ms}
.sp-card{display:flex;flex-direction:column;padding:20px 22px 0;min-width:0;box-shadow:0 1px 3px rgba(28,25,23,.04);transition:transform 240ms cubic-bezier(.22,1,.36,1),box-shadow 240ms cubic-bezier(.22,1,.36,1),border-color 220ms ease}
.sp-panel.sp-card:hover,.sp-app:not(.sp-lite) .sp-panel.sp-card.is-visible:hover,.sp-app:not(.sp-lite) .sp-panel.sp-track.is-visible:hover{border-color:var(--sandy);box-shadow:0 14px 28px -10px rgba(160,82,45,.15);transform:translateY(-4px)}
.sp-panel.sp-card:hover .sp-guide-link svg{transform:translateX(4px)}
.sp-panel.sp-card:hover .sp-benefit{border-color:var(--cream-border);background:var(--cream)}
.sp-card-meta{flex-wrap:wrap;font-size:12px}
.sp-category{display:inline-block;border-radius:6px;padding:3px 9px;font-weight:700;background:var(--burnt-soft);color:var(--burnt-deep);font-size:11.5px;border:1px solid #fbd5cd}
.sp-internship{background:var(--cream);color:var(--sienna-dark);border-color:var(--cream-border)}
.sp-fellowship{background:#fef3c7;color:#92400e;border-color:#fde68a}
.sp-competition{background:#f5f5f4;color:var(--stone-700);border-color:var(--stone-200)}
.sp-deadline,.sp-benefit,.sp-source span,.sp-guide-link,.sp-reasons b{display:inline-flex;align-items:center;gap:5px}
.sp-deadline{color:var(--muted);font-variant-numeric:tabular-nums;font-size:12.5px}
.sp-deadline.sp-closing{color:var(--burnt-deep);font-weight:700}
.sp-card h3,.sp-track h3{margin:12px 0 6px;color:var(--stone-900)}
.sp-source{gap:6px 12px;flex-wrap:wrap;color:var(--muted);font-size:12.5px}
.sp-source a{color:var(--muted);text-decoration:underline;text-underline-offset:3px}
.sp-source a:hover{color:var(--sienna)}
.sp-source a svg{display:inline;vertical-align:middle}
.sp-source span{color:var(--success);font-weight:600}
.sp-benefit{gap:9px;margin-top:14px;padding:10px 13px;border-radius:9px;background:var(--canvas);border:1px solid var(--line);font-weight:600;font-size:15px;color:var(--stone-900);transition:background-color 220ms ease,border-color 220ms ease}
.sp-benefit svg{color:var(--burnt);width:18px;height:18px;flex-shrink:0}
.sp-fine{font-size:13px;color:var(--muted);line-height:1.55;margin-top:10px}
.sp-card>.sp-fine{margin-bottom:14px}
.sp-reasons{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-top:10px;font-size:12px}
.sp-reasons span{font-weight:600;margin-right:3px;color:var(--stone-700)}
.sp-reasons b{padding:3px 8px;background:var(--success-bg);border:1px solid #bbf7d0;border-radius:6px;color:var(--success);font-weight:600;transition:transform 200ms cubic-bezier(.34,1.56,.64,1)}
.sp-highlight b{outline:1px solid var(--burnt);animation:sp-pop-in 360ms cubic-bezier(.34,1.56,.64,1)}
.sp-card-actions{border-top:1px solid var(--line);padding:10px 0;min-height:48px}
.sp-card>.sp-card-actions{margin-top:auto}
.sp-app button.sp-guide-link{color:var(--sienna-dark);font-size:13.5px;font-weight:700;padding-inline:0}
.sp-app button.sp-guide-link:hover:not(:disabled){background:transparent;text-decoration:underline;transform:none}
.sp-app button.sp-save{font-size:13px;padding:6px 12px;min-height:34px}
.sp-app button.sp-save:hover:not(:disabled) svg{transform:scale(1.16) rotate(-6deg)}
.sp-save[aria-pressed=true]{color:var(--sienna-dark);background:var(--cream);border-color:var(--cream-border)}

.sp-footer{background:linear-gradient(125deg,#994c29,#ad5932,#8d4423);border-top:1px solid var(--sienna-dark);padding:20px 0;color:var(--cream);font-size:13px}
.sp-footer-gold{color:var(--sandy-text);font-weight:700;margin-right:8px}
.sp-empty{display:grid;justify-items:center;gap:12px;text-align:center;padding:36px 20px}.sp-empty>svg{color:var(--burnt);width:28px;height:28px}
.sp-notice-layout,.sp-track{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;align-items:start}
.sp-track-list{display:grid;gap:24px}
.sp-track-group{display:grid;gap:14px}
.sp-track-group-title{font-size:1.15rem;color:var(--sienna-dark)}
.sp-track-info{display:grid;gap:6px}
.sp-track-info h3{margin:4px 0 0}
.sp-track-controls{display:grid;gap:12px}
.sp-track-controls .sp-card-actions{padding-bottom:0;min-height:42px}
.sp-pad,.sp-track,.sp-result{padding:24px}
.sp-samples{margin-block:12px}
.sp-notice-upload{margin-bottom:16px;overflow-wrap:anywhere}
.sp-notice-upload-actions{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.sp-app textarea{resize:vertical;line-height:1.65;min-height:180px}
.sp-result+.sp-result,.sp-track+.sp-track{margin-top:14px}
.sp-result{animation:sp-flow-up 420ms cubic-bezier(.22,1,.36,1) both;animation-delay:calc(var(--i,0) * 75ms)}
.sp-result h2,.sp-result h3{font-size:16px;color:var(--sienna-dark)}
.sp-result ul,.sp-dialog ul,.sp-dialog ol{margin:10px 0 0;padding-left:22px;list-style:disc}
.sp-dialog ol{list-style:decimal}
.sp-result li,.sp-dialog li{margin:6px 0;overflow-wrap:anywhere}

.sp-progress{margin:10px 0 14px}.sp-progress>div{display:flex;justify-content:space-between;font-size:13px}
.sp-progress b{color:var(--sienna-dark)}
.sp-progress progress{display:block;width:100%;height:8px;margin-top:6px;border:none;border-radius:999px;overflow:hidden;appearance:none;background:var(--stone-200);color:var(--burnt)}
.sp-progress progress::-webkit-progress-bar{background:var(--stone-200)}
.sp-progress progress::-webkit-progress-value{background:var(--burnt)}
.sp-progress progress::-moz-progress-bar{background:var(--burnt)}

/* Dialogs & Auth Modal */
.sp-dialog{position:fixed;inset:0;max-width:calc(100% - 24px);width:640px;max-height:90vh;max-height:90dvh;margin:auto;padding:0;overflow:auto;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:16px;font:inherit;box-shadow:0 24px 60px rgba(28,25,23,.22)}
.sp-dialog[open]{animation:sp-dialog-in 280ms cubic-bezier(.22,1,.36,1)}
.sp-dialog::backdrop{background:rgba(28,25,23,.55);backdrop-filter:blur(3px);animation:sp-backdrop-in 220ms ease}
.sp-dialog-top{position:sticky;top:0;display:flex;justify-content:space-between;align-items:center;padding:12px 20px;background:var(--surface);border-bottom:1px solid var(--line);z-index:1}
.sp-dialog-body{padding:20px 24px 26px}.sp-dialog-body h2{margin:8px 0;color:var(--stone-900)}.sp-dialog-body>.sp-muted{margin:8px 0}
.sp-dialog-body section{border-top:1px solid var(--line);padding:16px 0}.sp-dialog-body section p{margin-top:6px}
.sp-dialog-body>a.sp-primary{margin-top:16px}
.sp-doc{padding:8px 0}.sp-app .sp-icon{min-height:36px;width:36px;padding:0}
.sp-doc-review summary,.sp-near-matches summary{cursor:pointer;font-weight:700;color:var(--sienna-dark);list-style-position:inside;padding:4px 0}
.sp-doc-review summary:hover,.sp-near-matches summary:hover{color:var(--burnt-deep)}
.sp-doc-review[open]>*:not(summary),.sp-near-matches[open]>*:not(summary),.sp-participation-details[open]>*:not(summary){animation:sp-reveal-down 260ms cubic-bezier(.22,1,.36,1)}
.sp-doc-review-fields{display:grid;gap:10px;margin-top:12px;padding:14px;border-radius:10px;background:var(--canvas);border:1px solid var(--line)}
.sp-doc-review-fields .sp-field-label input[type="date"]{background:var(--surface);border:1px solid var(--stone-300);border-radius:9px;padding:8px 12px;width:100%;max-width:240px;color:var(--ink);font-size:14.5px;min-height:42px;margin-top:6px;display:block}
.sp-doc-review-actions{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:2px}
.sp-near-matches{margin-top:20px}
.sp-near-matches>p.sp-muted{margin:8px 0 10px}
.sp-near-match-row{padding:10px 0;border-top:1px solid var(--line);min-height:44px;flex-wrap:wrap}
.sp-near-match-row .sp-guide-link{white-space:normal;text-align:left;min-height:32px}
.sp-near-match-gap{font-size:13px;color:var(--muted);font-weight:600}
.sp-undo-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:16px;padding:10px 14px;border-radius:10px;background:var(--surface);border:1px solid var(--cream-border);color:var(--ink);font-size:14px;animation:sp-reveal-down 260ms cubic-bezier(.22,1,.36,1)}

.sp-auth-dialog{width:460px;overflow:hidden}
.sp-auth-shell{display:flex;flex-direction:column}
.sp-auth-header{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;padding:22px 24px 18px;background:var(--cream);border-bottom:1px solid var(--line)}
.sp-auth-kicker{display:inline-block;margin-bottom:4px;font-size:11.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--sienna)}
.sp-auth-header h2{font-size:21px;line-height:1.25;margin-bottom:4px}
.sp-auth-header .sp-muted{font-size:13.5px}
.sp-auth-body{padding:22px 24px 24px;display:grid;gap:16px}
.sp-auth-divider{display:flex;align-items:center;gap:12px;color:var(--muted);font-size:12.5px;font-weight:600}
.sp-auth-divider::before,.sp-auth-divider::after{content:"";flex:1;height:1px;background:var(--line)}
.sp-auth-tabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;background:var(--canvas);border:1px solid var(--line);border-radius:10px}
.sp-app button.sp-auth-tab{min-height:36px;border:1px solid transparent;border-radius:7px;background:transparent;color:var(--muted);font-size:13.5px}
.sp-app button.sp-auth-tab.is-active{background:var(--cream);border-color:var(--cream-border);color:var(--sienna-dark);font-weight:700}
.sp-auth-form{display:grid;gap:14px}
.sp-field-group{display:grid;gap:6px}
.sp-field-group .sp-field-label{display:block;font-size:14px;font-weight:600;color:var(--stone-700)}
.sp-label-row{display:flex;align-items:center;justify-content:space-between;gap:8px}
.sp-app button.sp-link-btn{border:0;background:transparent;padding:0;min-height:auto;font-size:12.5px;font-weight:600;color:var(--sienna);text-decoration:underline;text-underline-offset:2px}
.sp-app button.sp-link-btn:hover:not(:disabled){color:var(--sienna-dark);border:0}
.sp-input-wrap{position:relative;display:flex;align-items:center;margin-top:6px}
.sp-input-wrap input{margin-top:0;padding-left:38px;padding-right:38px}
.sp-input-icon{position:absolute;left:12px;color:var(--muted);pointer-events:none}
.sp-app button.sp-eye-btn{position:absolute;right:6px;min-height:30px;width:30px;padding:0;border:0;background:transparent;color:var(--muted);border-radius:6px}
.sp-app button.sp-eye-btn:hover:not(:disabled){background:var(--cream);color:var(--sienna-dark);border:0}
.sp-auth-status{padding:10px 12px;border-radius:9px;font-size:13.5px;font-weight:600;line-height:1.45}
.sp-auth-status.is-error{background:var(--error-bg);border:1px solid #fecaca;color:var(--error)}
.sp-auth-status.is-success{background:var(--success-bg);border:1px solid #bbf7d0;color:var(--success)}
.sp-auth-privacy{display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--muted);padding-top:4px}
.sp-auth-privacy svg{color:var(--sienna);flex-shrink:0}
.sp-google-local-box{display:grid;gap:10px;padding:14px;background:var(--canvas);border:1px solid var(--cream-border);border-radius:10px}
.sp-auth-inline-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:4px}

/* Account & Profile Page */
.sp-account-card{padding:22px 24px;margin-bottom:20px;border-radius:var(--radius-lg);animation:sp-flow-up 420ms cubic-bezier(.22,1,.36,1) both}
.sp-account-guest{display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap}
.sp-account-guest-copy{max-width:640px;display:grid;gap:6px}
.sp-account-badge{display:inline-flex;align-items:center;gap:6px;width:fit-content;padding:3px 10px;border-radius:999px;background:var(--cream);border:1px solid var(--cream-border);color:var(--sienna-dark);font-size:12px;font-weight:700}
.sp-account-guest-actions{display:flex;gap:10px;flex-wrap:wrap}
.sp-account-signedin{display:grid;gap:16px}
.sp-account-user-row{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}
.sp-account-identity{display:flex;align-items:center;gap:14px;min-width:0}
.sp-avatar{display:grid;place-items:center;width:46px;height:46px;border-radius:12px;background:var(--sienna);color:white;font-family:"Lexend",sans-serif;font-size:16px;font-weight:700;flex-shrink:0}
.sp-account-name-line{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.sp-sync-pill{display:inline-flex;align-items:center;gap:5px;padding:2px 9px;border-radius:999px;background:var(--success-bg);border:1px solid #bbf7d0;color:var(--success);font-size:12px;font-weight:600}
.sp-account-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.sp-account-feedback{margin-top:12px;padding:9px 12px;border-radius:8px;background:var(--cream);border:1px solid var(--cream-border);color:var(--sienna-dark);font-size:13.5px;font-weight:600}
.sp-participation-details{border-top:1px solid var(--line);padding-top:12px}
.sp-participation-details summary{cursor:pointer;font-size:13.5px;font-weight:600;color:var(--sienna-dark)}
.sp-participation-body{display:grid;gap:12px;margin-top:12px}
.sp-participation-controls{display:flex;align-items:flex-end;justify-content:space-between;gap:14px;flex-wrap:wrap}
.sp-participation-controls label{min-width:240px;flex:1;max-width:340px}
.sp-participation-btns{display:flex;gap:8px;flex-wrap:wrap}

.sp-profile-layout{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:20px;align-items:start}
.sp-profile-panel{animation:sp-flow-up 460ms cubic-bezier(.22,1,.36,1) both}
.sp-profile-layout>:nth-child(2){animation-delay:90ms}
.sp-profile-panel>h2{display:flex;align-items:center;gap:9px}
.sp-profile-panel>h2>svg{width:20px;height:20px;flex-shrink:0;color:var(--burnt)}
.sp-profile-panel>.sp-muted{margin-top:6px}
.sp-profile-fields{grid-template-columns:repeat(2,minmax(0,1fr));padding:0;margin:18px 0;background:transparent;gap:14px}
.sp-profile-fields label,.sp-matcher-fields label{min-width:0}
.sp-profile-fields input{display:block;width:100%;min-width:0;min-height:44px;margin-top:6px;padding:9px 12px;border:1px solid var(--stone-300);border-radius:9px;background:var(--surface);color:var(--ink);font-size:15px}
.sp-profile-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}
.sp-profile-saved-note{margin-top:12px;padding:9px 12px;border-radius:8px;background:var(--success-bg);border:1px solid #bbf7d0;color:var(--success);font-size:13.5px;font-weight:600;animation:sp-reveal-down 260ms cubic-bezier(.22,1,.36,1)}
.sp-wallet-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 14px}
.sp-wallet-list label{min-height:40px;padding:8px 0;border-top:1px solid var(--line);overflow-wrap:anywhere}
.sp-wallet-badge{display:inline-block;margin-inline-start:7px;padding:2px 7px;border-radius:5px;background:var(--cream);border:1px solid var(--cream-border);color:var(--sienna-dark);font-size:11.5px;font-weight:600;vertical-align:middle}
.sp-doc:has(input:disabled){cursor:default}

.sp-feed-tools{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.sp-sync-btn{font-size:13px;color:var(--sienna-dark);border-color:var(--cream-border);background:var(--cream);min-height:34px;padding:6px 12px}
.sp-sync-btn:hover:not(:disabled){border-color:var(--sienna)}
.sp-live-bar{display:flex;align-items:center;gap:6px;margin-top:8px;font-size:12.5px;color:var(--sienna-dark)}
.sp-live-tag{color:var(--burnt-deep)!important;font-weight:600}
.sp-spin{animation:sp-rotate 1s linear infinite}
@keyframes sp-rotate{to{transform:rotate(360deg)}}

.sp-doc-pill{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;margin-top:10px;padding:3px 10px;border-radius:999px;background:var(--cream);border:1px solid var(--cream-border);color:var(--sienna-dark);font-size:12px;font-weight:600;font-variant-numeric:tabular-nums;animation:sp-pop-in 300ms cubic-bezier(.22,1,.36,1)}
.sp-dialog ol.sp-stepper{list-style:none;padding:0;margin:12px 0 0;display:grid;gap:12px}
.sp-stepper li{position:relative;display:grid;grid-template-columns:26px minmax(0,1fr);gap:12px;align-items:start;margin:0;animation:sp-flow-up 360ms cubic-bezier(.22,1,.36,1) both;animation-delay:calc(var(--i,0) * 65ms)}
.sp-stepper li:not(:last-child)::after{content:"";position:absolute;left:12px;top:28px;bottom:-12px;width:2px;background:var(--line)}
.sp-step-num{display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--canvas);border:1px solid var(--stone-300);color:var(--stone-700);font-size:12px;font-weight:700;font-variant-numeric:tabular-nums;z-index:1}
.sp-stepper li:first-child .sp-step-num{background:var(--burnt);border-color:var(--burnt);color:white}

/* Responsive */
@media(min-width:701px){
  .sp-matcher-fields{grid-template-columns:repeat(3,minmax(0,1fr))}
}
@media(max-width:1020px){
  .sp-discover-hero{grid-template-columns:minmax(0,1fr);align-items:start}
}
@media(max-width:900px){
  .sp-top{align-items:flex-start;padding-block:12px;flex-wrap:wrap}
  .sp-matcher-head{flex-wrap:wrap}
  .sp-voice{max-width:100%;min-width:0;width:100%;align-items:flex-start}
  .sp-voice-buttons{justify-content:flex-start}
  .sp-voice-note{text-align:left}
  .sp-feed{scroll-margin-top:195px}
  .sp-profile-layout{grid-template-columns:minmax(0,1fr)}
}
@media(max-width:700px){
  .sp-wrap{width:calc(100% - 28px)}
  .sp-top{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:10px}
  .sp-top .sp-controls{display:contents}
  .sp-top .sp-controls>.sp-account-controls{grid-column:2;grid-row:1;justify-self:end}
  .sp-top .sp-controls>.sp-languages{grid-column:1;grid-row:2;justify-self:start;max-width:100%;overflow-x:auto;scrollbar-width:none}
  .sp-top .sp-controls>.sp-languages::-webkit-scrollbar{display:none}
  .sp-top .sp-controls>.sp-lite-switch{grid-column:2;grid-row:2;justify-self:end}
  .sp-brand{gap:8px}.sp-brand-symbol{width:36px;height:36px;border-radius:9px}.sp-brand strong{font-size:20px}.sp-brand small{font-size:10.5px}
  .sp-tabs{gap:4px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}
  .sp-tabs::-webkit-scrollbar{display:none}
  .sp-tabs button{font-size:13px;padding:9px 10px}
  .sp-tabs button>svg{display:none}
  .sp-pills button,.sp-source-seg button.sp-source-pill,.sp-languages button,.sp-app button.sp-save,.sp-app button.sp-small{min-height:38px}
  .sp-card-actions{flex-wrap:wrap}
  .sp-dialog-top .sp-languages{min-width:0;max-width:calc(100% - 48px);overflow-x:auto;scrollbar-width:none}
  .sp-dialog-top .sp-languages::-webkit-scrollbar{display:none}
  .sp-main{padding-block:20px 32px}
  .sp-summary-strip,.sp-grid,.sp-notice-layout,.sp-track,.sp-wallet-list,.sp-profile-fields{grid-template-columns:minmax(0,1fr)}
  .sp-fields{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;padding:16px}
  .sp-matcher-head{padding:16px}
  .sp-filter-foot{padding:12px 16px}
  .sp-filter-actions{margin-left:0;width:100%;justify-content:space-between}
  .sp-card{padding:16px 16px 0}
  .sp-pad,.sp-track,.sp-result,.sp-account-card{padding:18px}
  .sp-auth-header,.sp-auth-body{padding:18px}
  .sp-voice-live-text{max-width:calc(100vw - 140px)}
}
@media(max-width:520px){
  .sp-top .sp-controls>.sp-languages{grid-column:1 / -1;grid-row:2;justify-self:start}
  .sp-top .sp-controls>.sp-lite-switch{grid-column:1 / -1;grid-row:3;justify-self:start}
  .sp-app button.sp-account-pill{max-width:138px}
}
@media(max-width:420px){
  .sp-fields{grid-template-columns:minmax(0,1fr)}
}
@media(max-height:540px){.sp-header{position:static}.sp-feed{scroll-margin-top:10px}}

/* Lite Mode (2G) */
.sp-lite,.sp-lite *,.sp-lite *::before,.sp-lite *::after{animation:none!important;transition:none!important;box-shadow:none!important;text-shadow:none!important}
.sp-lite{--ink:#000;--heading:#000;--muted:var(--stone-700);--green:#000;--line:var(--stone-600);background:white}
.sp-lite .sp-wrap{max-width:850px}
.sp-lite :is(.sp-grid,.sp-fields,.sp-notice-layout,.sp-track,.sp-profile-layout,.sp-wallet-list,.sp-summary-strip){display:grid;grid-template-columns:minmax(0,1fr)}
.sp-lite .sp-matcher-head,.sp-lite .sp-footer{display:block;background:white;color:#000;border-color:var(--line)}
.sp-lite .sp-matcher-head h2,.sp-lite .sp-matcher-head .sp-muted,.sp-lite .sp-kicker,.sp-lite .sp-footer-gold{color:#000}
.sp-lite .sp-voice{max-width:none;margin-top:8px}.sp-lite .sp-voice-buttons{justify-content:flex-start}
.sp-lite .sp-brand-symbol,.sp-lite .sp-controls svg,.sp-lite .sp-card svg,.sp-lite .sp-tabs svg{display:none}
.sp-lite .sp-panel,.sp-lite .sp-dialog,.sp-lite .sp-dir-filters,.sp-lite .sp-stat-card,.sp-lite button.sp-stat-btn,.sp-lite .sp-doc-pill,.sp-lite .sp-account-pill,.sp-lite .sp-wallet-badge{border-radius:0;background:white}
.sp-lite .sp-grid{gap:0;border-top:1px solid var(--line)}
.sp-lite .sp-card,.sp-lite .sp-track,.sp-lite .sp-result{border:0;border-bottom:1px solid var(--line);padding:14px 0}
.sp-lite .sp-fields{gap:8px;background:white}.sp-lite .sp-fields select{min-height:34px;padding:4px 8px}
.sp-lite .sp-lite-row{display:block}.sp-lite-row>.sp-lite-reasons{font-weight:600;color:#000}.sp-lite .sp-card-actions{border:0}.sp-lite .sp-category,.sp-lite .sp-reasons b{background:white;color:#000;padding-left:0;border-color:transparent}

@media(prefers-reduced-motion:reduce){html:has(.sp-app){scroll-behavior:auto}.sp-app *,.sp-app *::before,.sp-app *::after{animation:none!important;transition:none!important}.sp-app .sp-reveal{opacity:1!important;transform:none!important}}
.sp-app:not(.sp-lite) .sp-main{background:var(--cream)}
.sp-app:not(.sp-lite) :is(.sp-panel,.sp-stat-card,.sp-dir-filters){background:#ffffff;box-shadow:0 1px 2px rgba(28,25,23,.04);border-color:#ddd4c6;border-radius:var(--radius-lg)}
.sp-app:not(.sp-lite) .sp-panel.sp-matcher{background:#ffffff}
.sp-app:not(.sp-lite) .sp-filter-foot{background:#fbf8f1;border-color:#ddd4c6;border-radius:0 0 var(--radius-lg) var(--radius-lg)}
.sp-app:not(.sp-lite) .sp-feed{padding-top:22px;border-top:1px solid #ddd4c6}
`;

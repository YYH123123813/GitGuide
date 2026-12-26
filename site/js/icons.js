(() => {
const shapes = {
 history:'<path d="M3 12a9 9 0 1 0 2-5.7L3 8.5M3 3.5v5h5"/><path d="M12 7v5l3 2"/>',
 moon:'<path d="M20.8 13.2A8.9 8.9 0 0 1 10.9 3a9.1 9.1 0 1 0 9.9 10.2Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19"/>',
 arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
 back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
 go:'<path d="m9 6 6 6-6 6"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 upRight:'<path d="M6 18 18 6M6 6h12v12"/>',
 help:'<circle cx="12" cy="12" r="9.5"/><path d="M9.4 9a2.7 2.7 0 1 1 4.4 2.1c-1.2.9-1.8 1.1-1.8 2.4M12 17h.01"/>',
 refresh:'<path d="M20 4v5h-5M4 20v-5h5"/><path d="M20 9a8.6 8.6 0 0 0-14.9-2M4 15a8.6 8.6 0 0 0 14.9 2"/>',
 star:'<path d="M12 2.6 15 9l7 1-5 4.8 1.2 6.8L12 18.4l-6.2 3.2L7 14.8 2 10l7-1Z" fill="#ffcf48" stroke="#e6ab25" stroke-width="1.45"/>',
 github:'<path fill="currentColor" stroke="none" d="M12 .7a11.57 11.57 0 0 0-3.66 22.54c.58.11.79-.25.79-.55v-2.15c-3.22.7-3.9-1.38-3.9-1.38-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.17.08 1.78 1.19 1.78 1.19 1.04 1.78 2.72 1.27 3.38.97.11-.75.41-1.27.74-1.56-2.56-.29-5.26-1.28-5.26-5.71 0-1.26.45-2.29 1.19-3.1-.12-.3-.51-1.48.11-3.07 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.77.12 3.07a4.5 4.5 0 0 1 1.18 3.1c0 4.44-2.71 5.41-5.29 5.7.42.36.79 1.07.79 2.16v3.19c0 .3.21.66.8.55A11.57 11.57 0 0 0 12 .7Z"/>',
 book:'<path d="M12 6C9 4 5 4 2 5v14c4-1 7-.7 10 1 3-1.7 6-2 10-1V5c-3-1-7-1-10 1Zm0 0v14"/>',
 stack:'<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
 route:'<circle cx="5" cy="6" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M8 6h10a3 3 0 0 1 0 6H6a3 3 0 0 0 0 6h10"/>',
 terminal:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m6 9 3 3-3 3m6 0h5"/>',
 file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8m-8 4h5"/>',
 folder:'<path d="M2.5 7V5a1 1 0 0 1 1-1H9l2 3h9a1 1 0 0 1 1 1v11H2.5Z"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h1"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
 trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
 bookmark:'<path d="M5 4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17l-7-5-7 5z"/>',
 info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5m0-9v.1"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
 link:'<path d="m9 15 6-6M6 11l-2 2a5 5 0 0 0 7 7l2-2m5-5 2-2a5 5 0 0 0-7-7l-2 2"/>',
};
window.icon=(name,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" aria-hidden="true">${shapes[name]}</svg>`;
const logos={
 vue:'<path d="M1 5h10l13 22L37 5h10L24 45z" fill="#42b883"/><path d="M10 5h8l6 10 6-10h8L24 29z" fill="#35495e"/>',
 next:'<circle fill="#101114" cx="24" cy="24" r="22"/><path fill="#fff" d="M16 34V14h3l19.4 26.7-2.6 2-16.6-22V34zm14-20h3v16l-3-4z"/>',
 react:'<g fill="none" stroke="#20bcea" stroke-width="2"><ellipse cx="24" cy="24" rx="22" ry="8"/><ellipse cx="24" cy="24" rx="22" ry="8" transform="rotate(60 24 24)"/><ellipse cx="24" cy="24" rx="22" ry="8" transform="rotate(120 24 24)"/></g><circle fill="#20bcea" cx="24" cy="24" r="4"/>',
 fastapi:'<circle cx="24" cy="24" r="22" fill="#05998b"/><path d="M26 7 12 27h10l-1 14 15-20H25z" fill="white"/>',
 vite:'<defs><linearGradient id="v" x1="0" y1="0" x2=".6" y2="1"><stop stop-color="#41d6ff"/><stop offset="1" stop-color="#9326fe"/></linearGradient></defs><path fill="url(#v)" d="M2 8l22 38L46 8 24 12z"/><path fill="#ffcf24" d="M21 4 34 1l-4 14 7-1L20 39l3-17-7 2z"/>'
};
window.logo=(key,size=46)=>key==='dify'?`<img src="assets/dify.svg" width="${size}" height="${size}" alt="">`:logos[key]?`<svg aria-hidden="true" viewBox="0 0 48 48" width="${size}" height="${size}">${logos[key]}</svg>`:icon('github',size);
})();

// Small sprites share the same 16 × 16 grid as the cat in the header.
(() => {
const sprites={
 browser:'<path fill="#233349" d="M1 1h14v1h1v12h-1v1H1v-1H0V2h1Z"/><path fill="#7bcfff" d="M1 2h14v12H1z"/><path fill="#edfcff" d="M1 5h14v8H1z"/><path fill="#233349" d="M2 3h1v1H2zm2 0h1v1H4zm2 0h1v1H6zm0 3h2v1h2v1h2v2h-2v1H8v1H6z"/><path fill="#0bd48c" d="M7 7h1v1h2v2H8v1H7z"/>',
 box:'<path fill="#57374a" d="M2 3h4V0h4v3h4v2h1v1h1v9h-1v1H1v-1H0V6h1V5h1z"/><path fill="#ffd77c" d="M3 4h10v2h1v1H2V6h1z"/><path fill="#ef9150" d="M1 8h14v7H1z"/><path fill="#ffe9ac" d="M2 9h1v5H2zm8 3h4v2h-4z"/><path fill="#57374a" d="M4 4h8v2h-1v1h-1v1H9v1H7V8H6V7H5V6H4z"/><path fill="#54eba3" d="M7 1h2v4h2v1h-1v1H9v1H7V7H6V6H5V5h2z"/>',
 heart:'<path fill="currentColor" d="M2 2h4v1h1v1h2V3h1V2h4v1h1v1h1v5h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H7v-1H6v-1H5v-1H4v-1H3v-1H2v-1H1V9H0V4h1V3h1Z"/><path fill="var(--heart-fill,#ff7183)" d="M2 4h1V3h3v1h1v1h2V4h1V3h3v1h1v1h1v3h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H7v-1H6v-1H5v-1H4v-1H3V9H2V8H1V5h1Z"/><path fill="white" d="M3 5h2v1H4v1H3Z"/>',
 star:'<path fill="#a65c24" d="M7 0h2v2h1v2h1v1h5v3h-1v1h-1v1h-1v1h1v5h-3v-1H9v-1H7v1H5v1H2v-5h1v-1H2V9H1V8H0V5h5V4h1V2h1Z"/><path fill="#ffca38" d="M7 3h2v2h1v1h5v1h-1v1h-1v1h-1v2h1v4h-2v-1H9v-1H7v1H5v1H3v-4h1V9H3V8H2V7H1V6h5V5h1Z"/><path fill="#fff5ab" d="M7 5h1v2H7v1H5V7h2Z"/>',
 compass:'<path fill="#1e3543" d="M5 0h6v1h2v1h1v1h1v2h1v6h-1v2h-1v1h-1v1h-2v1H5v-1H3v-1H2v-1H1v-2H0V5h1V3h1V2h1V1h2Z"/><path fill="#63d7ae" d="M5 1h6v1h2v1h1v2h1v6h-1v2h-1v1h-2v1H5v-1H3v-1H2v-2H1V5h1V3h1V2h2Z"/><path fill="#fffde4" d="M5 3h6v1h1v1h1v6h-1v1h-1v1H5v-1H4v-1H3V5h1V4h1Z"/><path fill="#223149" d="M6 7h2v1h1v2H7v1H5v-2h1Z"/><path fill="#ff6b5d" d="M11 5v2h-1v2H8V8H7V6h2V5Z"/>',
 terminal:'<path fill="#223249" d="M1 1h14v1h1v12h-1v1H1v-1H0V2h1Z"/><path fill="#478499" d="M1 2h14v11H1Z"/><path fill="#28465b" d="M2 3h12v9H2Z"/><path fill="#79f8b8" d="M3 5h2v1h1v1h1v1H6v1H5v1H3V9h1V8h1V7H4V6H3Zm5 4h4v1H8Z"/>',
 book:'<path fill="#533446" d="M1 2h5v1h4V2h5v1h1v11H9v1H7v-1H0V3h1Z"/><path fill="#f6924c" d="M1 4h6v9H1Zm8 0h6v9H9Z"/><path fill="#fff3d3" d="M2 3h4v1h1v8H6v-1H2Zm8 0h4v8h-4v1H9V4h1Z"/><path fill="#ffbf6c" d="M3 5h3v1H3Zm7 0h3v1h-3ZM3 8h3v1H3Zm7 0h3v1h-3Z"/>',
 lexicon:'<path fill="#2c3652" d="M3 0h11v2h1v13H3v-1H1V2h1V1h1Z"/><path fill="#8f9aff" d="M3 1h10v10H3V2H2v10H1V3h1V2h1Z"/><path fill="#dbe6ff" d="M3 12h10v2H3Z"/><path fill="#fff" d="M7 3h3v1h1v1h1v5h-2V8H7v2H5V5h1V4h1Zm0 2v2h3V5Z" fill-rule="evenodd"/>'
};
window.pixelIcon=(key,size=18)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 16 16" shape-rendering="crispEdges">${sprites[key]||''}</svg>`;
})();

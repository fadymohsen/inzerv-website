/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS script supports an external Playwright installation via NODE_PATH. */
// Run with the local site running and playwright-core plus Chrome available.
const { chromium } = require("playwright-core");
const fs = require("node:fs");
const copy = require("../src/lib/page-copy.json");
const base = process.env.PREVIEW_ORIGIN || "http://127.0.0.1:3157";
const icons = {
  account: '<circle cx="100" cy="68" r="31"/><path d="M38 163v-12a62 43 0 0 1 124 0v12Z"/>',
  support: '<path d="M29 110V87a71 71 0 0 1 142 0v44q0 40-64 40M29 79h28v57H29zM171 79h-28v57h28"/>',
  shield: '<path d="M100 16 166 42v51q-1 56-66 88-65-32-66-88V42Z M69 95l22 22 42-47"/>',
  document: '<path d="M51 18h69l36 36v126H51Z M119 19v38h36M78 91h51M78 116h51M78 141h24"/>',
  payment: '<rect x="15" y="42" width="170" height="116" rx="16"/><path d="M16 78h168M44 128h40"/>',
};
async function run() {
  const browser = await chromium.launch({ channel: "chrome" });
  const catalog = {};
  try {
    for (const lang of ["ar", "en"]) {
      const p = await browser.newPage({ viewport: { width:1200, height:630 }, reducedMotion:"reduce" });
      await p.goto(base+"/"+lang,{waitUntil:"domcontentloaded"});
      await p.waitForSelector(".choice-art");
      const scenes = await p.locator(".choice-art").evaluateAll(nodes=>nodes.map(n=>n.outerHTML));
      const air = scenes.find(s=>s.includes("choice-plane"));
      const ride = scenes.find(s=>s.includes("car-paint"));
      const papers = scenes.find(s=>s.includes("choice-seal"));
      if(!ride || !papers) throw Error("Missing artwork");
      const docs = await browser.newPage();
      await docs.goto(base+"/"+lang+"/services/government-documents",{waitUntil:"domcontentloaded"});
      const entries = await docs.locator(".doc-cover").evaluateAll(nodes=>nodes.map(n=>[n.pathname.split("/").pop(),n.querySelector("h3").textContent]));
      await docs.close();
      if(!entries.length) throw Error("Missing catalog");
      const titles = Object.entries(copy).map(([key,c])=>[key,c[lang].title]);
      for(const [key,title] of entries) {
        if(!/^[a-z0-9_-]+$/i.test(key)) throw Error(key);
        (catalog[key] ??= {})[lang]=title;
        titles.push(["services/"+key,title]);
      }
      await p.evaluate(async lang=>{
        const family=getComputedStyle(document.body).fontFamily;
        document.body.innerHTML='<main id="poster"><div id="brand"><img src="/logo_icon.jpg">Inzerv</div><div id="headline"></div><div id="art"></div><div id="domain">inzerv.com</div></main>';
        document.body.style.fontFamily=family;
        document.body.dir=lang==="ar"?"rtl":"ltr";
        await document.querySelector("#brand img").decode();
      },lang);
      await p.addStyleTag({content:`
        #poster {width:1200px;height:630px;padding:68px 72px;position:relative;overflow:hidden;color:white;background:radial-gradient(circle at ${lang==="ar"?"21":"79"}% 50%,#0e6575,#062544 53%,#041c36);}
        #brand {width:fit-content;direction:ltr;display:flex;align-items:center;gap:18px;font-size:47px;font-weight:600}
        #brand img {height:76px;width:76px;border-radius:20px}
        #headline {transition:none!important;animation:none!important;position:absolute;top:176px;width:615px;height:274px;display:flex;align-items:center;font-weight:600;line-height:1.28;text-wrap:balance}
        #domain {position:absolute;bottom:62px;font-size:32px;color:#7bf6e4;display:flex;align-items:center;gap:20px;direction:ltr}
        #domain:before{content:"";height:4px;width:66px;background:#54ddd6}
        #art {position:absolute;inset-inline-end:58px;top:117px;width:396px;height:396px;display:grid;place-items:center;border-radius:50%;background:#16afbb28;border:2px solid #57dfdf44;box-shadow:0 0 0 42px #0aaeb00c,0 0 0 44px #60fffa20,0 0 0 92px #0aaeb00c,0 0 0 94px #60fffa12}
        #art svg {position:absolute;width:236px;filter:drop-shadow(0 16px 12px #00182950)}
        #art .choice-art {width:530px;max-width:none;clip-path:inset(0 0 0 round 40px)}
        #art .choice-art:has(.choice-plane){width:462px;background:#0a405f;border:2px solid #4ad5dc77}
      `});
      fs.mkdirSync("public/social/"+lang,{recursive:true});
      for(const [key,title] of titles) {
        const icon=key==="contact"?"support":/payment|checkout|refund/.test(key)?"payment":/password|privacy/.test(key)?"shield":/account|signin|signup/.test(key)?"account":"document";
        const art=key==="airport"?air:key.startsWith("limousine")?ride:/^services|^home|^about|^request/.test(key)?papers:
          '<svg viewBox="0 0 200 200" fill="none" stroke="#91fff2" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">'+icons[icon]+'</svg>';
        await p.evaluate(async ({title,art})=>{
          const el=document.getElementById("headline");
          el.textContent=title;
          document.getElementById("art").innerHTML=art;
          el.style.fontSize="74px";
          await document.fonts.ready;
          for(let size=74;el.scrollHeight>275||el.scrollWidth>616;size-=2){
            if(size<32)throw Error([title,el.scrollWidth,el.scrollHeight,getComputedStyle(el).fontSize].join(" "));
            el.style.fontSize=size+"px";
          }
        },{title,art});
        await p.locator("#poster").screenshot({path:"public/social/"+lang+"/"+key.replaceAll("/","--")+".jpg",quality:91,animations:"disabled"});
      }
      console.log(lang,titles.length);
    }
    fs.writeFileSync("src/lib/social-catalog.json",JSON.stringify(catalog,null,2)+"\n");
  } finally { await browser.close(); }
}
run().catch(e=>{console.error(e);process.exitCode=1});

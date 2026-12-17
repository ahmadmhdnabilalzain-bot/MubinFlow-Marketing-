const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1440,height:900}});
  await p.goto(process.argv[2],{waitUntil:'networkidle'});
  const snap = () => p.evaluate(()=>({iframes:document.querySelectorAll('iframe').length,dialogs:document.querySelectorAll('[role=dialog]').length,videos:[...document.querySelectorAll('video')].map(v=>({p:v.paused,t:+v.currentTime.toFixed(1),src:(v.currentSrc||'').split('/').pop()})),canv:document.querySelectorAll('canvas').length,y:scrollY}));
  console.log('load',JSON.stringify(await snap()));
  const v = p.locator('video').first();
  console.log('video box', JSON.stringify(await v.boundingBox().catch(()=>null)));
  await v.hover().catch(()=>{}); await p.waitForTimeout(800);
  console.log('hover',JSON.stringify(await snap()));
  await v.click({timeout:3000}).catch(e=>console.log('clickerr',e.message.slice(0,60))); await p.waitForTimeout(800);
  console.log('click',JSON.stringify(await snap()));
  await p.screenshot({path:'/tmp/claude-0/s/073108201199/scratchpad/probe2.png'});
  await p.keyboard.press('Escape');
  await p.mouse.wheel(0,1200); await p.waitForTimeout(500);
  console.log('scroll',JSON.stringify(await snap()));
  await b.close();
})();

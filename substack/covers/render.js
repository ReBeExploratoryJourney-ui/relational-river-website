const {chromium}=require('playwright');
(async()=>{const [,,src,out,scale]=process.argv;const b=await chromium.launch();const p=await b.newPage({viewport:{width:1456,height:816},deviceScaleFactor:+scale});
p.on('console',m=>console.log('console:',m.text()));p.on('pageerror',e=>console.log('err:',e.message));
await p.goto('file://'+src);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
await p.locator('#cover').screenshot({path:out});await b.close();})();

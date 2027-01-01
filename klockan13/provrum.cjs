const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'});
 try{
  const p=await browser.newPage(),errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await p.route('**/*',r=>{
    const u=new URL(r.request().url()),path=u.pathname.slice(1);
    if(u.host!=='localhost'||path.includes('..'))return r.abort();
    return r.fulfill({path,...(/\.m?js$/.test(path)?{contentType:'text/javascript'}:{})});
  });
  await p.goto('http://localhost/provrum.html');
  await p.waitForSelector('#flip:enabled');
  assert.match(await p.innerText('#title'),/Dalgrensgatan/);
  await p.click('#flip');await p.click('#flip');
  assert.equal(await p.locator('figure:visible').count(),1);
  await p.fill('#notes','Siktlinje');
  await p.click('#next');await p.click('#prev');
  assert.equal(await p.inputValue('#notes'),'Siktlinje');
  await p.selectOption('#priority','all');
  assert.match(await p.innerText('#count'),/896/);
  await p.click('#start');await p.click('#steps');
  await p.setInputFiles('#file','snd/rakning.wav');
  await p.waitForSelector('#field:enabled');
  await p.click('#field');await p.waitForTimeout(700);
  assert.equal(await p.getAttribute('#field','aria-pressed'),'true');
  await p.click('#synth');await p.click('#start');
  assert.equal(await p.getAttribute('#steps','aria-pressed'),'false');
  await p.setInputFiles('#file','index.html');
  await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('Välj spelbar'));
  assert.deepEqual(errors,[]);
  console.log('OK · bilder, anteckningar, ljudbyte, steg, paus och filfel');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

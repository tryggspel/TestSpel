const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const p=await browser.newPage({viewport:{width:1280,height:590}});
    await p.route('**/*',r=>{
      if(r.request().url()==='http://localhost/winter.mjs')return r.fulfill({path:'winter.mjs',contentType:'text/javascript'});
      if(r.request().url()==='http://localhost/')return r.fulfill({contentType:'text/html',body:'<body style="margin:0;background:#969696"><canvas width="1280" height="590"></canvas>'});
      return r.abort();
    });
    await p.goto('http://localhost/');
    const heights=await p.evaluate(async()=>{
      const {Winter,gloves}=await import('./winter.mjs');
      const gl=document.querySelector('canvas').getContext('webgl2',{preserveDrawingBuffer:true});
      const draw=gloves(gl,(type,src)=>{
        const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);return sh;
      },null);
      const data=new Uint8Array(1280*590*4),results=[];
      for(const [run,side,lamp] of [[0,1,false],[0,-1,false],[1,-1,false],[1,1,false],[0,1,true]]){
        gl.clear(gl.COLOR_BUFFER_BIT);
        const w=new Winter();w.on=lamp;
        for(let i=0;i<60;i++)w.update(1/60,i/60,true,{amp:1,ph:side*.5,run},[0,0],1);
        draw(w,1280/590,false,0,.2);
        gl.readPixels(0,0,1280,590,gl.RGBA,gl.UNSIGNED_BYTE,data);
        let y=590;
        while(y&&data[4*1280*y-1]===0){
          if(data.subarray((y-1)*5120,y*5120).some(v=>v))break;
          y--;
        }
        results.push(y);
      }
      if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL');
      return results;
    });
    console.log('Synlig höjd i pixlar vid maximal pendling',heights);
    assert.deepEqual(heights.slice(0,2),[0,0]);
    assert.ok(heights[2]>0&&heights[2]<50&&heights[2]===heights[3]);
    assert.ok(heights[4]>heights[3]);
  }finally{await browser.close()}
})();

// Makes the small copies the game loads: web/art and web/audio, from the originals in art/ and assets/audio/.
// Usage: node tools/shrink.cjs [--all]   Run it whenever a picture or sound is added or changed. It skips what is up to date.
// Paintings become AVIF, sprites become lossless WebP, sounds become small MP3s. Needs ffmpeg and Playwright.
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process')
process.chdir(path.join(__dirname,'..'))
const all=process.argv.includes('--all')
const folders=['rooms','cellar','workshop','stairs','bathroom','bedroom','parlor','kitchen','attic','rooftop','ending','intro','ui']
const unused=['cellar/fall','cellar/exit','cellar/map']
const art=['skyline','bedroom','pole','workshop','parlor','moonlit','flight','wordmark','boot-moonlit','boot-wordmark','concepts/house','concepts/roof','concepts/net',
 ...folders.flatMap(d=>fs.readdirSync('art/'+d).filter(f=>f.endsWith('.png')).map(f=>d+'/'+f.slice(0,-4)))].filter(n=>!unused.includes(n))
const fresh=(from,to)=>!all&&fs.existsSync(to)&&fs.statSync(to).mtimeMs>=fs.statSync(from).mtimeMs
const run=args=>execFileSync('ffmpeg',['-v','error','-y',...args],{stdio:['ignore','inherit','pipe'],env:{...process.env,SVT_LOG:'1'}})
// Byte 25 of a PNG is its colour type: 2 is plain RGB, so a painting. Palettes and anything see-through stay lossless.
const painting=n=>{const b=fs.readFileSync('art/'+n+'.png').subarray(0,26);return b[25]===2&&b.readUInt32BE(16)>=600&&b.readUInt32BE(20)>=300}
;(async()=>{
 const avif=art.filter(painting),keep=new Set(),jobs=[]
 for(const n of art){
  const from='art/'+n+'.png',to='web/art/'+n+(avif.includes(n)?'.avif':'.webp');keep.add(to)
  if(!fresh(from,to))jobs.push([n,from,to])
 }
 for(const [n,from,to] of jobs.filter(j=>j[2].endsWith('.avif'))){
  fs.mkdirSync(path.dirname(to),{recursive:true})
  run(['-i',from,'-frames:v','1','-vf','scale=in_range=full:out_range=full:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p','-c:v','libsvtav1','-preset','3','-crf','32','-color_range','pc','-colorspace','bt709','-color_primaries','bt709','-color_trc','iec61966-2-1',to])
 }
 const sprites=jobs.filter(j=>j[2].endsWith('.webp'))
 if(sprites.length){
  const browser=await require('playwright').chromium.launch(),page=await browser.newPage()
  for(const [n,from,to] of sprites){
   const url='data:image/png;base64,'+fs.readFileSync(from).toString('base64')
   // The title lettering and the sleigh are big, soft pictures, so they can be lossy. Quality 1 is lossless.
   const out=await page.evaluate(async([url,q])=>{
    const im=new Image();im.src=url;await im.decode();const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;c.getContext('2d').drawImage(im,0,0)
    const u=new Uint8Array(await (await new Promise(r=>c.toBlob(r,'image/webp',q))).arrayBuffer());let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)
   },[url,n.startsWith('intro/')?.93:['flight','wordmark'].includes(n)?.85:1])
   fs.mkdirSync(path.dirname(to),{recursive:true});fs.writeFileSync(to,Buffer.from(out,'base64'))
  }
  await browser.close()
 }
 fs.writeFileSync('src/paintings.js','// Written by tools/shrink.cjs. These are AVIF files in web/art. Every other picture there is WebP.\nexport const paintings=new Set('+JSON.stringify(avif).replace(/"/g,"'")+')\n')
 // Sounds.
 const A='assets/audio/',list=f=>fs.readdirSync(A+f).filter(n=>/^(capture\d+|elf-\d\d|dental|cave-\d+|\d+)\.mp3$/.test(n)).map(n=>f+n)
 const voices=['','pip/','squeaks/','barry/','holly/','ivy/','noel/','kevin/','santa/'].flatMap(list)
 const lines=fs.existsSync(A+'lines')?fs.readdirSync(A+'lines').flatMap(d=>fs.readdirSync(A+'lines/'+d).map(f=>'lines/'+d+'/'+f)):[]
 const effects=['delivery.wav','blaster.wav','snow.mp3','dash.wav','cookie.wav','level.wav','theft.wav','paper.mp3','boing.wav','clank.wav','thud.wav','coin.wav'].map(n=>'holiday/'+n)
 const music=['holiday/midnight-loop.wav','holiday/rally-loop.wav']
 for(const [files,opts] of [[[...voices,...lines],['-ac','1','-b:a','64k']],[effects,['-ac','1','-b:a','96k']],[music,['-b:a','128k']]])for(const f of files){
  const to='web/audio/'+f.replace(/\.\w+$/,'.mp3');keep.add(to)
  if(fresh(A+f,to))continue
  fs.mkdirSync(path.dirname(to),{recursive:true});run(['-i',A+f,'-map','0:a','-map_metadata','-1','-c:a','libmp3lame',...opts,to])
 }
 const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name]),files=walk('web')
 for(const f of files)if(!keep.has(f)&&!f.startsWith('web/fonts/'))console.log('Not used any more:',f)
 const size=re=>(files.filter(f=>re.test(f)).reduce((n,f)=>n+fs.statSync(f).size,0)/1e6).toFixed(1)
 console.log('paintings',size(/avif$/),'MB, sprites',size(/webp$/),'MB, sounds',size(/mp3$/),'MB')
})()

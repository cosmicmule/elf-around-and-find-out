// The title sky moves: the northern lights ripple in a WebGL shader and the sleigh crosses the moon.
// art/sky.png, art/aurora.png and art/sleigh.png come from art/valley.png through tools/sky-layers.mjs.
const load=src=>{const i=new Image();i.src=src;return i}
const clear=load('art/sky.png'),lights=load('art/aurora.png'),sleigh=load('art/sleigh.png')
// Source pixels of art/valley.png, which is drawn 640 wide.
const K=640/1672,BAND=290*K,SLEIGH={x:656*K,y:66*K,w:406*K,h:160*K}
const vertex=`attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;uv.y=1.-uv.y;gl_Position=vec4(p,0,1);}`
// Curtains sway more at their tops, fine rays drift along them and the upper edge blushes pink now and then.
const fragment=`precision mediump float;varying vec2 uv;uniform sampler2D tex;uniform float t;
void main(){
 float top=1.-uv.y;
 vec2 q=uv;
 q.x+=(sin(uv.y*9.+t*.55+uv.x*5.)*.006+sin(uv.x*17.-t*.8)*.004)*(.4+top);
 q.y+=sin(uv.x*11.+t*.45)*.018+sin(uv.x*29.-t*.9)*.006;
 vec3 c=texture2D(tex,q).rgb;
 float rays=.72+.42*sin(uv.x*150.+t*1.6+3.*sin(uv.x*13.-t*.35));
 float breathe=.78+.3*sin(t*.4+uv.x*4.)*sin(t*.23+uv.x*2.3);
 float pink=smoothstep(.15,.95,top)*(.5+.5*sin(t*.31+uv.x*6.));
 c=c*rays*breathe+vec3(.55,-.12,.38)*c.g*pink*.55;
 gl_FragColor=vec4(max(c,0.),1);
}`
let gl,glCanvas,timeAt,failed=false
function setUp(){
 glCanvas=document.createElement('canvas');glCanvas.width=1672;glCanvas.height=290
 gl=glCanvas.getContext('webgl',{premultipliedAlpha:false,preserveDrawingBuffer:true})
 if(!gl){failed=true;return}
 const shader=(kind,code)=>{const s=gl.createShader(kind);gl.shaderSource(s,code);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s}
 const prog=gl.createProgram()
 gl.attachShader(prog,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(prog);gl.useProgram(prog)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW)
 const p=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0)
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,lights)
 for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v)
 timeAt=gl.getUniformLocation(prog,'t')
 gl.viewport(0,0,1672,290)
}
function aurora(c,t){
 if(!gl&&!failed)try{setUp()}catch(e){failed=true;console.warn('Northern lights shader off:',e.message)}
 c.globalCompositeOperation='lighter'
 if(failed){c.globalAlpha=.75+.25*Math.sin(t*.8);c.drawImage(lights,0,0,640,BAND);c.globalAlpha=1}
 else{gl.uniform1f(timeAt,t);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);c.drawImage(glCanvas,0,0,640,BAND)}
 c.globalCompositeOperation='source-over'
}
// One crossing every 17 seconds, low over the valley at the ends and across the moon in the middle.
function flight(c,t){
 const u=(t%17)/11
 if(u>1)return
 const x=-SLEIGH.w-10+(640+SLEIGH.w+20)*u,lift=Math.sin(Math.PI*u)
 const y=SLEIGH.y+34*(1-lift)+1.5*Math.sin(t*4.2),tilt=-Math.cos(Math.PI*u)*.13
 c.save()
 c.translate(x+SLEIGH.w/2,y+SLEIGH.h/2);c.rotate(tilt)
 c.filter='drop-shadow(0 0 1.6px #a9c8ffcc)'
 c.drawImage(sleigh,-SLEIGH.w/2,-SLEIGH.h/2,SLEIGH.w,SLEIGH.h)
 c.restore()
 // Sparkles fall from the runners.
 c.save();c.globalCompositeOperation='lighter'
 for(let i=0;i<14;i++){
  const f=(i/14+t*1.3)%1,sx=x+SLEIGH.w*.12-f*70,sy=y+SLEIGH.h*.7+f*f*22+Math.sin(i*7)*3
  c.globalAlpha=(1-f)*.9;c.fillStyle=i%3?'#ffe9a0':'#fff'
  c.fillRect(sx,sy,1.4-f,1.4-f)
 }
 c.restore()
}
export function sky(c,t){
 if(!clear.naturalWidth||!lights.naturalWidth||!sleigh.naturalWidth)return
 c.drawImage(clear,0,0,640,BAND)
 aurora(c,t)
 flight(c,t)
}

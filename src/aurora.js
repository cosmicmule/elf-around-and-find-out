// Only shade the sky strip. Add its light to the night scene.
function renderer(){
 const sky=document.createElement('canvas')
 sky.width=960;sky.height=165
 const gl=sky.getContext('webgl',{alpha:false,antialias:false})
 if(!gl)return
 const program=gl.createProgram()
 function attach(type,src){
  const shader=gl.createShader(type)
  gl.shaderSource(shader,src);gl.compileShader(shader)
  gl.attachShader(program,shader)
 }
 attach(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')
 attach(gl.FRAGMENT_SHADER,`precision mediump float;
 uniform float t;
 vec3 curtain(float x,float y,float phase){
  float u=x*.041+phase;
  float fold=u+.65*sin(u*1.7-t*.46)+t*.52;
  float edge=57.+18.*sin(fold)+9.*sin(u*2.1-t*.68)+4.*sin(fold*4.)-phase*6.;
  float h=edge-y;
  float rays=.73+.15*sin(fold*14.)+.12*sin(2.3*x+sin(u)*5.+t);
  float veil=exp(-abs(h)*.037)*smoothstep(-6.,4.,h)*rays;
  float core=exp(-abs(h)*.4);
  vec3 hue=mix(vec3(.04,.95,.53),vec3(.13,.28,.96),smoothstep(3.,42.,h));
  return hue*veil+vec3(.24,.55,.46)*core+vec3(.01,.15,.25)*exp(-abs(h)*.06);
 }
 void main(){
  vec2 q=gl_FragCoord.xy/1.5;
  float x=q.x,y=110.-q.y;
  float mask=smoothstep(75.,138.,min(x,640.-x))*smoothstep(43.,85.,distance(vec2(x,y),vec2(325.,56.)));
  vec3 light=curtain(x,y,0.)+.44*curtain(x,y,4.);
  gl_FragColor=vec4(light*mask*smoothstep(0.,18.,q.y),1.);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return
 gl.useProgram(program)
 const p=gl.getAttribLocation(program,'p'),time=gl.getUniformLocation(program,'t')
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
 gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0)
 return (c,t)=>{
  if(gl.isContextLost())return false
  gl.uniform1f(time,t%600);gl.drawArrays(gl.TRIANGLES,0,3)
  c.drawImage(sky,0,0,640,110)
  return true
 }
}
const shader=renderer()
export function aurora(c,t){
 if(shader?.(c,t))return
 const g=c.createLinearGradient(0,-58,0,4)
 g.addColorStop(0,'#2266ff00');g.addColorStop(.85,'#00efac88')
 g.addColorStop(.94,'#48ffcce0');g.addColorStop(1,'#15afff00')
 c.fillStyle=g
 for(let x=90;x<555;x+=2){
  const y=55+18*Math.sin(x*.045+t)+8*Math.sin(x*.1-t*.7)
  c.globalAlpha=Math.max(0,Math.min(1,(Math.abs(x-325)-42)/38,(x-90)/40,(555-x)/40))*(.8+.2*Math.sin(x*4+t))
  c.save();c.translate(x,y);c.fillRect(0,-58,2,62);c.restore()
 }
 c.globalAlpha=1
}

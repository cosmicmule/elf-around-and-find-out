// Every recorded line: its file is there, its length fits its words, and the level that needs it can find it.
import fs from 'node:fs'
import {jobs} from './voice-script.mjs'
import {voiced} from '../src/voiced.js'
import {spoken} from '../src/speech.js'
import {levelLines} from '../src/level-lines.js'
let bad=0,silent={}
const say=m=>{bad++;console.log(m)}
for(const [id,who,text,seconds,girls] of voiced){
 for(const f of [id,...Object.values(girls||{}).map(n=>id.split('/')[0]+'/'+n)])if(!fs.existsSync('web/audio/lines/'+f+'.mp3'))say('no web copy '+f)
 const words=text.replace(/\[.*?\]/g,'').replace(/[^A-Za-z]/g,'').length,pace=words/seconds
 if(pace>26||pace<4&&!/\.\.\./.test(text)||seconds>9)say(`odd length ${id} ${seconds}s for "${text}"`)
}
for(const level of ['intro','yells',...Object.keys(levelLines)])for(const j of jobs(level)){
 const kind=level==='intro'?'':j.id.split('/')[1].replace(/\d+$/,''),l=spoken(j.text,kind,level)
 if(!l)(silent[level]??=[]).push(j.who)
 else if(l.id.split('/')[0]!==level)say(`${j.id} is found as ${l.id}, which ${level} does not load`)
}
for(const l in silent)console.log('still silent in',l+':',silent[l].length,[...new Set(silent[l])].join(', '))
console.log(voiced.length,'lines,',bad,'problems');process.exitCode=bad?1:0

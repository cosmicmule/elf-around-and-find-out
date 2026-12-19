// Finds the recording for any written line. tools/record-lines.py keeps the list in src/voiced.js.
import {voiced} from './voiced.js'
import {ELF_TEMPO} from './tempo.js'
const plain=s=>s.replace(/\[.*?\]\s*/g,'').replace(/^\+/,'')
const key=s=>plain(s).toUpperCase().replace(/’/g,"'")
// The small voices talk fast. Kevin slows down a little to tell the story.
const tempo=(id,who)=>['kevin','elf','pip','squeaks','barry','holly','ivy','noel'].includes(who)?id.startsWith('intro/')&&who==='kevin'?1.12:ELF_TEMPO:1
const list=voiced.map(([id,who,text,seconds,girls])=>({id,who,girls,text:plain(text),tempo:tempo(id,who),seconds:seconds/tempo(id,who)/(who==='solo'?.93:1)}))
const byText=new Map(),byId=new Map(list.map(l=>[l.id,l]))
for(const l of list){const k=key(l.text);byText.has(k)?byText.get(k).push(l):byText.set(k,[l])}
// The same words can belong to the intro, a boss and the crew. This room's take wins, then the right speaker's.
// `kind` is how the file name starts: boss, elf, santa, kevin or crew.
let here=null
export const settle=part=>{here=part}
export function spoken(text,kind='',part=here){
 const score=l=>{const [room,name]=l.id.split('/');return (room===part?2:0)+(kind&&name.startsWith(kind)?1:0)}
 return byText.get(key(text))?.reduce((a,b)=>score(b)>score(a)?b:a)
}
export const line=id=>byId.get(id)
export const linesOf=part=>list.filter(l=>l.id.startsWith(part+'/'))
// How far the shared actor's takes are shifted for each boy, in pitch: Pip, Squeaks and Barry.
export const pitches={0:1,1:2**(2/12),2:2**(4/12),6:2**(-2/12)}
// Whether this elf has a voice for a chant answer. Anybody may mime one that is not recorded.
export const canSay=(text,voice)=>{const l=spoken(text,'crew');return !l||voice in pitches||!!l.girls?.[voice]}

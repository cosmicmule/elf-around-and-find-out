// Finds the recording for any written line. tools/record-lines.py keeps the list in src/voiced.js.
import {voiced} from './voiced.js'
import {ELF_TEMPO} from './tempo.js'
const plain=s=>s.replace(/\[.*?\]\s*/g,'').replace(/^\+/,'')
const key=s=>plain(s).toUpperCase().replace(/’/g,"'")
// The small voices talk fast. Kevin slows down a little to tell the story.
const tempo=(id,who)=>['santa','crew','solo','cole'].includes(who)?1:id.startsWith('intro/')&&who==='kevin'?1.12:ELF_TEMPO
const list=voiced.map(([id,who,text,seconds,girls])=>({id,who,girls,text:plain(text),tempo:tempo(id,who),seconds:seconds/tempo(id,who)/(who==='solo'?.93:1)}))
const byText=new Map(list.map(l=>[key(l.text),l])),byId=new Map(list.map(l=>[l.id,l]))
export const spoken=text=>byText.get(key(text))
export const line=id=>byId.get(id)
export const linesOf=part=>list.filter(l=>l.id.startsWith(part+'/'))
// How far the shared actor's takes are shifted for each boy, in pitch: Pip, Squeaks and Barry.
export const pitches={0:1,1:2**(2/12),2:2**(4/12),6:2**(-2/12)}
// Whether this elf has a voice for a chant answer. Anybody may mime one that is not recorded.
export const canSay=(text,voice)=>{const l=spoken(text);return !l||voice in pitches||!!l.girls?.[voice]}

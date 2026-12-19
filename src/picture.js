// Where the game finds a picture. The small copies in web/art are made from the originals in art/ by tools/shrink.cjs.
import {paintings} from './paintings.js'
export const picture=name=>'./web/art/'+name+(paintings.has(name)?'.avif':'.webp')

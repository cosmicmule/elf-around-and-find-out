"""Record Kevin's dialogue and Santa's caving-in lines. Costs credits, so finished takes are never requested again.
The words come from src/elf-lines.js and src/stages.js."""
from pathlib import Path
from subprocess import run, check_output
import json, urllib.request
root = Path(__file__).resolve().parents[1]
words = json.loads(check_output(['node', '--input-type=module', '-e', '''
import {kevinLines} from './src/elf-lines.js'
import {stages,caveIn} from './src/stages.js'
console.log(JSON.stringify({kevin:kevinLines,santa:[caveIn,...stages.map(s=>s.cave)]}))'''], cwd=root))
END = 'loudnorm=I=-17:TP=-2:LRA=7,aresample=44100'
JOBS = [
    ('kevin', '', 'N2lVS1w4EtoT3dr4eOWO', 'aresample=44100,asetrate=66075,aresample=44100,atempo=0.76,' + END),
    ('santa', 'cave-', 'nPczCjzI2devNBz1zQrb', 'aresample=44100,asetrate=39290,aresample=44100,atempo=42000/39290,highpass=f=65,'
     'equalizer=f=145:t=q:w=0.85:g=3,equalizer=f=3000:t=q:w=1:g=1.5,' + END),
]
spent = 0
for folder, prefix, voice, filters in JOBS:
    raw, out = root / 'art/auditions' / folder, root / 'assets/audio' / folder
    raw.mkdir(parents=True, exist_ok=True)
    out.mkdir(parents=True, exist_ok=True)
    for i, text in enumerate(words[folder]):
        take = raw / f'{prefix}{i}.mp3'
        if not take.exists():
            key = (Path.home() / '.config/seasons-beatings/elevenlabs.key').read_text().strip()
            req = urllib.request.Request(
                f'https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_128',
                data=json.dumps({'text': text, 'model_id': 'eleven_v3', 'voice_settings': {'stability': .5}}).encode(),
                headers={'xi-api-key': key, 'Content-Type': 'application/json'})
            with urllib.request.urlopen(req, timeout=90) as res:
                take.write_bytes(res.read())
                spent += int(res.headers.get('character-cost') or 0)
        run(['ffmpeg', '-v', 'error', '-y', '-i', take, '-af', filters, '-b:a', '192k', out / f'{prefix}{i}.mp3'], check=True)
print('credits spent', spent)

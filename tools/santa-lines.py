"""Record Santa's lines with Brian on Eleven v3. Costs credits, so finished takes are never requested again."""
from pathlib import Path
from subprocess import run
import json, urllib.request
root = Path(__file__).resolve().parents[1]
raw, out = root / 'art/auditions/santa', root / 'assets/audio/santa'
# [Notes] tell Eleven v3 how to say it. The last delivery and winning lines stay cheerful and keep their first takes.
LINES = [
    "[exasperated] I got you, you little bad, bad elf!",
    "[angry] Into the sack, you naughty little pickle!",
    "[angry] Nighty night, jingle britches!",
    "[exasperated] Tell the North Pole jail I said hello!",
    "[shouting] Hey! Get back here with that present!",
    "[shouting] Ow! Right in the cookies!",
    "[exasperated] Oh, candy canes. Here they all come!",
    "Special delivery! Merry Christmas!",
    "[angry] All right, you little troublemakers. Santa's home!",
    "Ho ho ho! Christmas is saved!",
]
FILTER = ('aresample=44100,asetrate=39290,aresample=44100,atempo=42000/39290,highpass=f=65,'
          'equalizer=f=145:t=q:w=0.85:g=3,equalizer=f=3000:t=q:w=1:g=1.5,loudnorm=I=-17:TP=-2:LRA=7,aresample=44100')
raw.mkdir(parents=True, exist_ok=True)
out.mkdir(parents=True, exist_ok=True)
for i, text in enumerate(LINES):
    take = raw / f'{i}.mp3'
    if not take.exists():
        key = (Path.home() / '.config/seasons-beatings/elevenlabs.key').read_text().strip()
        req = urllib.request.Request(
            'https://api.elevenlabs.io/v1/text-to-speech/nPczCjzI2devNBz1zQrb?output_format=mp3_44100_128',
            data=json.dumps({'text': text, 'model_id': 'eleven_v3', 'voice_settings': {'stability': 0}}).encode(),
            headers={'xi-api-key': key, 'Content-Type': 'application/json'})
        with urllib.request.urlopen(req, timeout=90) as res:
            take.write_bytes(res.read())
            print(i, 'credits', res.headers.get('character-cost'))
    run(['ffmpeg', '-v', 'error', '-y', '-i', take, '-af', FILTER, '-b:a', '192k', out / f'{i}.mp3'], check=True)

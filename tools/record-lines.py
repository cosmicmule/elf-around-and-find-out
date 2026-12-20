"""Record parts of tools/voice-script.mjs with Eleven v3: python3 tools/record-lines.py intro cellar
Costs credits (one a letter, four for a crowd line in the intro), so ask Manny first. Finished takes in art/auditions/lines are never requested again.
Processed clips go to assets/audio/lines. src/voiced.js, which the game reads, is rewritten from every finished clip."""
from pathlib import Path
from subprocess import run, check_output
import json, sys, urllib.request
root = Path(__file__).resolve().parents[1]
# `--without santa` leaves one speaker out, `--only crew,santa` leaves everybody else out, and `--dry` only says what it would cost.
parts = sys.argv[1:]
dry = '--dry' in parts
only = parts.pop(parts.index('--only')+1).split(',') if '--only' in parts else None
skip = parts.pop(parts.index('--without')+1) if '--without' in parts else None
parts = [p for p in parts if p not in ('--without', '--only', '--dry', '--quips')]
asked = json.loads(check_output(['node', '--input-type=module', '-e',
    f"import {{jobs}} from './tools/voice-script.mjs';console.log(JSON.stringify(jobs(...{json.dumps(parts)})))"], cwd=root))
CALLUM, BRIAN = 'N2lVS1w4EtoT3dr4eOWO', 'nPczCjzI2devNBz1zQrb'
END = 'loudnorm=I=-17:TP=-2:LRA=7,aresample=44100'
# Cuts the silence at both ends, so chants and scenes can be timed to the words.
TRIM = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
def voice(pitch, speed, extra=''):
    return f'aresample=44100,{TRIM},asetrate={round(44100*pitch)},aresample=44100,atempo={speed/pitch:.5f},{extra}{END}'
elf = lambda semis: voice(1.4983*2**(semis/12), 1.1387)
# Who speaks with which ElevenLabs voice, and how it is processed. The four boys share one actor.
CAST = {
    'kevin': (CALLUM, elf(0)), 'elf': (CALLUM, elf(0)), 'pip': (CALLUM, elf(2)), 'squeaks': (CALLUM, elf(4)), 'barry': (CALLUM, elf(-2)),
    'crew': (CALLUM, None),
    'holly': ('FGY2WhTYpPnrIDTdsKH5', voice(1.35, 1.1)), 'ivy': ('pFZP5JQG7iQjIQuC4Bku', voice(1.5, 1.1)), 'noel': ('cgSgspJ2msm6clMCkdW9', voice(1.4, 1.1)),
    'santa': (BRIAN, voice(39290/44100, 42000/44100, 'highpass=f=65,equalizer=f=145:t=q:w=0.85:g=3,equalizer=f=3000:t=q:w=1:g=1.5,')),
    'cole': ('SOYHLrjzK2X1ezoPC6cr', voice(.86, 1.0, 'equalizer=f=120:t=q:w=1:g=4,')),
    # Every other boss has an actor of their own, so no two sound alike. All are ElevenLabs stock voices.
    'bear': ('iP95p4xoKVk53GoZ742B', voice(1.3, 1.08)), 'ned': ('onwK4e9ZLuTAKqWW03F9', voice(.94, 1.04)),
    'crumble': ('pNInz6obpgDQGcFmaJgB', voice(.95, 1.08)), 'twins': ('TX3LPaxmHKxFdv7VOQHJ', voice(1.36, 1.1)),
    'bubbles': ('IKne3meq5aSn9XLyUdCD', voice(1.1, 1.08)), 'king': ('pqHfZKP75CvOlQylNhV4', voice(.9, 1.02)),
    'granny': ('Xb7hH8MSUJpSbSDYk0k2', voice(.88, 1.04, 'tremolo=f=7:d=0.18,')), 'sooty': ('CwhRBWXzGAHq8TQ4Fs17', voice(.84, 1.04, 'equalizer=f=130:t=q:w=1:g=3,')),
}
# A crowd is four different actors saying the line (folder, voice, tape speed, start in ms, loudness).
# Speed and pitch rise together, like a tape played fast. Stretching, big pitch shifts and echo sounded digital to Manny.
CROWD = [('', CALLUM, 1.42, 0, 1), ('-laura', 'FGY2WhTYpPnrIDTdsKH5', 1.2, 45, .9), ('-jessica', 'cgSgspJ2msm6clMCkdW9', 1.28, 20, .9), ('-liam', 'TX3LPaxmHKxFdv7VOQHJ', 1.36, 70, .85)]
def seconds(path):
    return float(check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path]))
def crowd(takes, dest):
    clean = []
    for i, take in enumerate(takes):
        clean.append(dest.with_suffix(f'.{i}.wav'))
        run(['ffmpeg', '-v', 'error', '-y', '-i', take, '-af', f'aresample=44100,{TRIM},loudnorm=I=-18:TP=-2:LRA=7,aresample=44100', '-ac', '1', clean[-1]], check=True)
    lengths = [seconds(c)/who[2] for c, who in zip(clean, CROWD)]
    middle = sorted(lengths)[len(lengths)//2]
    graph, inputs = '', []
    for i, (_, _, speed, late, loud) in enumerate(CROWD):
        # Slow talkers hurry a little and quick ones wait, so the words land together.
        speed *= min(1.1, max(.92, lengths[i]/middle))
        inputs += ['-i', clean[i]]
        graph += f'[{i}]asetrate={round(44100*speed)},aresample=44100,adelay={late}:all=1,volume={loud}[v{i}];'
    graph += ''.join(f'[v{i}]' for i in range(len(CROWD))) + f'amix=inputs={len(CROWD)}:normalize=0,{END}'
    run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', graph, '-ac', '1', '-b:a', '192k', dest], check=True)
    for c in clean: c.unlink()
# Answers to Kevin in the rooms: one elf at a time (Manny). The boys share a take, pitched in the game. A girl answers only where her take exists.
SOLO = {'': ('', 1.42), '-holly': ('-laura', 1.2), '-ivy': ('-laura', 1.32), '-noel': ('-jessica', 1.28)}
GIRLS = {'holly': '-laura', 'ivy': '-lily', 'noel': '-jessica'}
VOICE = {'-holly': 3, '-ivy': 4, '-noel': 5}
def tape(take, dest, speed):
    run(['ffmpeg', '-v', 'error', '-y', '-i', take, '-af', f'aresample=44100,{TRIM},asetrate={round(44100*speed)},aresample=44100,{END}', '-ac', '1', '-b:a', '192k', dest], check=True)
def strike(takes, dest):
    """Three elves shout STRIKE! one after another: a clean word from each of three takes (start and end in seconds)."""
    graph = ''
    for i, (n, start, end) in enumerate([(0, 0, .62), (3, .87, 1.34), (1, 0, .53)]):
        long = (end-start)/CROWD[n][2]
        graph += f'[{n}]aresample=44100,atrim={start}:{end},asetpts=PTS-STARTPTS,loudnorm=I=-18:TP=-2:LRA=7,aresample=44100,asetrate={round(44100*CROWD[n][2])},aresample=44100,afade=t=out:st={long-.02:.3f}:d=0.02,apad=pad_dur=0.07[v{i}];'
    run(['ffmpeg', '-v', 'error', '-y', *[x for t in takes for x in ('-i', t)], '-filter_complex', graph+f'[v0][v1][v2]concat=n=3:v=0:a=1,{END}', '-ac', '1', '-b:a', '192k', dest], check=True)
def record(take, actor, text, stability=.5):
    """One paid take, unless it is here already. Returns the credits it cost."""
    if take.exists(): return 0
    if dry: return len(text)
    key = (Path.home()/'.config/seasons-beatings/elevenlabs.key').read_text().strip()
    req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{actor}?output_format=mp3_44100_128',
        data=json.dumps({'text': text, 'model_id': 'eleven_v3', 'voice_settings': {'stability': stability}}).encode(),
        headers={'xi-api-key': key, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=120) as res:
            take.write_bytes(res.read()); return int(res.headers.get('character-cost') or 0)
    except urllib.error.HTTPError as err:
        sys.exit(f"stopped at {take.name}: HTTP {err.code} {err.read()[:300].decode('utf8', 'replace')}; credits spent before this {spent}")
spent = 0
for job in asked:
    if '/quip' in job['id'] and '--quips' not in sys.argv: continue # Not approved yet.
    if job['who'] == skip or only and job['who'] not in only: continue
    take, out = root/f"art/auditions/lines/{job['id']}.mp3", root/f"assets/audio/lines/{job['id']}.mp3"
    take.parent.mkdir(parents=True, exist_ok=True); out.parent.mkdir(parents=True, exist_ok=True)
    actor, filters = CAST[job['who']]
    if job['who'] == 'crew' and '/crew' in job['id']:
        spent += record(take, CALLUM, job['text'])
        if job['id'].startswith('yells/'): # Panic yells have all four actors, Ivy's own included.
            for who in ('holly', 'ivy', 'noel'): spent += record(take.with_name(take.stem+GIRLS[who]+'.mp3'), CAST[who][0], job['text'])
        else: # The girls answer Kevin too: Laura speaks for Holly and Ivy, Jessica for Noel.
            for who in ('holly', 'noel'): spent += record(take.with_name(take.stem+GIRLS[who]+'.mp3'), CAST[who][0], job['text'])
        if dry: continue
        for elf_name, (member, speed) in SOLO.items():
            source = take.with_name(take.stem+member+'.mp3')
            own = take.with_name(take.stem+'-lily.mp3')
            if elf_name == '-ivy' and own.exists(): source, speed = own, 1.3
            if source.exists(): tape(source, out.with_name(out.stem+elf_name+'.mp3'), speed)
        continue
    if job['who'] == 'crew':
        takes = [take.with_name(take.stem+who+'.mp3') for who, *_ in CROWD]
        for file, (_, member, *_) in zip(takes, CROWD): spent += record(file, member, job['text'])
        (strike if job['text'].startswith('STRIKE') else crowd)(takes, out); continue
    # The loosest setting follows the acting notes best. Santa's room lines use it (Manny wanted him angrier).
    spent += record(take, actor, job['text'], 0 if '/santa' in job['id'] else .5)
    if dry: continue
    run(['ffmpeg', '-v', 'error', '-y', '-i', take, '-af', filters, '-ac', '1', '-b:a', '192k', out], check=True)
print('would cost' if dry else 'credits spent', spent)
if dry: sys.exit()
# Everything recorded so far, for the game: words -> file, who and length in seconds.
every = json.loads(check_output(['node', '--input-type=module', '-e',
    "import {jobs} from './tools/voice-script.mjs';import {levelLines} from './src/level-lines.js';console.log(JSON.stringify(jobs('intro','yells','gloats',...Object.keys(levelLines))))"], cwd=root))
rows = []
for job in every:
    clip = root/f"assets/audio/lines/{job['id']}.mp3"
    if clip.exists():
        row = [job['id'], job['who'], job['text'], round(seconds(clip), 2)]
        if job['who'] == 'crew' and '/crew' in job['id']:
            girls = {v: clip.with_name(clip.stem+name+'.mp3') for name, v in VOICE.items()}
            row = [job['id'], 'solo', job['text'], max(row[3], *[round(seconds(g), 2) for g in girls.values() if g.exists()], 0), {v: g.stem for v, g in girls.items() if g.exists()}]
        rows.append(row)
(root/'src/voiced.js').write_text('// Written by tools/record-lines.py: every recorded line as [file, who, words, seconds, girls who have their own take].\nexport const voiced=[\n' + ''.join(' '+json.dumps(r, ensure_ascii=False)+',\n' for r in rows) + ']\n')
print(len(rows), 'lines ready')

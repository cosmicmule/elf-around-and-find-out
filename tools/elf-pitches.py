"""Render Pip, Squeaks and Barry with Kevin's original line timings."""
import sys
from pathlib import Path
from subprocess import run
from concurrent.futures import ThreadPoolExecutor
root = Path(__file__).resolve().parents[1] / 'assets/audio'
clips = [f'capture{i}.mp3' for i in range(10)] + ['dental.mp3'] + [f'elf-{i:02}.mp3' for i in range(20)]
def render(job):
    name, shift, file = job
    ratio = 2**(shift/12)
    dest = root/name/file
    dest.parent.mkdir(exist_ok=True)
    filters = f'aresample=44100,asetrate={round(44100*ratio)},aresample=44100,atempo={1/ratio},loudnorm=I=-17:TP=-2:LRA=7'
    run(['ffmpeg','-v','error','-y','-i',str(root/file),'-af',filters,'-ar','44100','-ac','1','-b:a','160k',str(dest)],check=True)
if __name__=='__main__':
    names = sys.argv[1:] or ['pip','squeaks','barry']
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(render,[(name,shift,file) for name,shift in [(name,shift) for name,shift in [('pip',2),('squeaks',4),('barry',-2)] if name in names] for file in clips]))

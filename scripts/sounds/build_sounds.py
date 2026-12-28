#!/usr/bin/env python3
"""Arma los paquetes de "Sonido realista" de OBI (www/audio/*.ogg + sounds.json).

Fuente: FluidR3_GM renderizado por gleitz/midi-js-soundfonts (Creative Commons Atribución 3.0;
FluidR3 de Frank Wen, MIT). Se toma una nota cada 2 semitonos, en mono a 32 kHz, recortada a 2 s,
y se unen en un solo archivo por instrumento con espacios fijos de 2,2 s (el sampler de OBI salta al espacio
de la nota más cercana y la afina con playbackRate, a lo más ±1 semitono).

Uso: python3 scripts/sounds/build_sounds.py <carpeta con los *-ogg.js descargados>
"""
import array, base64, json, os, re, subprocess, sys, tempfile

SRC = sys.argv[1] if len(sys.argv) > 1 else '/tmp/sf'
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'www', 'audio')
SR = 32000; SLOT = 2.2; NOTE_LEN = 2.0; FADE = 0.3
INSTR = {
    # id: (archivo de gleitz, primera nota MIDI, última nota MIDI)
    'nylon': ('acoustic_guitar_nylon', 40, 88),   # Mi2 a Mi6 (las graves de 7 y 8 cuerdas usan 'clean')
    'clean': ('electric_guitar_clean', 28, 88),   # Mi1 a Mi6: cubre el Fa♯1 de la 8.ª cuerda
    'bass':  ('electric_bass_finger', 22, 76),    # Si♭0 a Mi5: cubre el Si0 del bajo de 6 cuerdas
}
NAMES = {'C': 0, 'Db': 1, 'D': 2, 'Eb': 3, 'E': 4, 'F': 5, 'Gb': 6, 'G': 7, 'Ab': 8, 'A': 9, 'Bb': 10, 'B': 11}

def note_midi(n):
    m = re.match(r'([A-G]b?)(-?\d)$', n)
    return 12 * (int(m.group(2)) + 1) + NAMES[m.group(1)]

def run(*a):
    subprocess.run(a, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

os.makedirs(OUT, exist_ok=True)
meta = {'slot': SLOT, 'sr': SR, 'source': 'FluidR3_GM (Frank Wen, MIT) vía gleitz/midi-js-soundfonts (CC BY 3.0)', 'inst': {}}
for inst, (fname, lo, hi) in INSTR.items():
    js = open(os.path.join(SRC, f'{fname}-ogg.js')).read()
    notes = {note_midi(k): v for k, v in re.findall(r'"([A-G]b?-?\d)":\s*"data:audio/ogg;base64,([^"]+)"', js)}
    picks = list(range(lo, hi + 1, 2))
    with tempfile.TemporaryDirectory() as tmp:
        parts = []
        for i, m in enumerate(picks):
            src = os.path.join(tmp, f'{m}.ogg'); open(src, 'wb').write(base64.b64decode(notes[m]))
            wav = os.path.join(tmp, f'{i:03d}.wav')
            # 2.4.6: la nota empieza en su ataque (se quita el silencio inicial, hasta 55 ms en algunas notas)
            raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', src, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
            pcm = array.array('f'); pcm.frombytes(raw)
            peak = max((abs(x) for x in pcm), default=0) or 1
            onset = next((k for k, x in enumerate(pcm) if abs(x) > peak * 0.1), 0)
            start = max(0.0, onset / SR - 0.003)
            # mono, recorte, fundido de salida y relleno hasta completar el espacio fijo
            run('ffmpeg', '-y', '-i', src, '-ac', '1', '-ar', str(SR), '-af',
                f'atrim={start:.4f}:{start + NOTE_LEN:.4f},asetpts=PTS-STARTPTS,afade=t=out:st={NOTE_LEN - FADE}:d={FADE},apad=whole_dur={SLOT}', '-t', str(SLOT), wav)
            parts.append(wav)
        lst = os.path.join(tmp, 'list.txt'); open(lst, 'w').write(''.join(f"file '{p}'\n" for p in parts))
        joined = os.path.join(tmp, 'all.wav')
        run('ffmpeg', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', joined)
        out = os.path.join(OUT, f'{inst}.ogg')
        # volumen parejo entre instrumentos y Vorbis de buena calidad (≈ 70 kbit/s en mono)
        run('ffmpeg', '-y', '-i', joined, '-af', 'loudnorm=I=-18:TP=-1.5:LRA=11', '-ar', str(SR), '-ac', '1', '-c:a', 'libvorbis', '-q:a', '4', out)
    meta['inst'][inst] = {'file': f'audio/{inst}.ogg', 'notes': picks, 'bytes': os.path.getsize(out)}
    print(f'{inst}: {len(picks)} notas ({picks[0]}–{picks[-1]}), {os.path.getsize(out) / 1024:.0f} KB')
json.dump(meta, open(os.path.join(OUT, 'sounds.json'), 'w'), ensure_ascii=False, indent=1)
print('listo:', OUT)

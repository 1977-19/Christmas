"""Synthesizes all app audio from scratch: public-domain carol melodies played
by a small music-box synth, plus a fireplace loop. No samples are used."""
import subprocess, wave, os, tempfile
import numpy as np

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), "..", "www", "audio")
rng = np.random.default_rng(1224)

N = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def midi(name):
    s = N[name[0]]; i = 1
    while name[i] in "#b":
        s += 1 if name[i] == "#" else -1; i += 1
    return 12 * (int(name[i:]) + 1) + s
def hz(m): return 440.0 * 2 ** ((m - 69) / 12)

def seq(text):
    """'E5:1 r:0.5' -> [(midi|None, beats)]"""
    out = []
    for t in text.split():
        n, d = t.split(":")
        out.append((None if n == "r" else midi(n), float(d)))
    return out

CHORDS = {"C":[48,52,55],"G":[43,47,50],"G7":[43,47,53],"F":[41,45,48],"D":[50,54,57],"D7":[50,54,60],
          "Am":[45,48,52],"Em":[40,43,47],"A7":[45,49,55],"Dm":[50,53,57],"E7":[40,44,50],"C7":[48,52,58],"Bb":[46,50,53]}

SONGS = {
 # Silent Night (Gruber, 1818) 3/4
 "silent_night": dict(bpm=88, bar=3, pickup=0, mel="""
  G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3
  A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3
  D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1.5 G4:.5 E4:1 G4:1.5 F4:.5 D4:1 C4:6""",
  ch="C C C C G G C C F F C C F F C C G G C Am C G7 C C"),
 # Jingle Bells (Pierpont, 1857) 4/4
 "jingle_bells": dict(bpm=132, bar=4, pickup=0, mel="""
  E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4
  F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2
  E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4
  F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 G5:1 G5:1 F5:1 D5:1 C5:4""",
  ch="C C C C F C D G C C C C F C G C"),
 # We Wish You a Merry Christmas (trad.) 3/4
 "we_wish": dict(bpm=126, bar=3, pickup=1, mel="""
  D4:1 G4:1 G4:.5 A4:.5 G4:.5 F#4:.5 E4:1 E4:1 E4:1 A4:1 A4:.5 B4:.5 A4:.5 G4:.5 F#4:1 D4:1 D4:1
  B4:1 B4:.5 C5:.5 B4:.5 A4:.5 G4:1 E4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:2 D4:1
  G4:1 G4:1 G4:1 F#4:2 F#4:1 G4:1 F#4:1 E4:1 D4:2 A4:1
  B4:1 A4:1 G4:1 D5:1 D4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:3""",
  ch="G C A7 D Em C D G G D C D G D D G"),
 # Deck the Halls (Welsh trad.) 4/4
 "deck_the_halls": dict(bpm=112, bar=4, pickup=0, mel="""
  G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5:1 B4:1 C5:2
  G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5:1 B4:1 C5:2
  D5:1.5 E5:.5 F5:1 D5:1 E5:1.5 F5:.5 G5:1 D5:1 E5:.5 F#5:.5 G5:1 A5:.5 B5:.5 C6:1 B5:1 A5:1 G5:2
  G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 A5:.5 A5:.5 A5:.5 A5:.5 G5:1.5 F5:.5 E5:1 D5:1 C5:2""",
  ch="C C G C C C G C G C D G C C F C"),
 # O Christmas Tree (German trad.) 3/4
 "o_tannenbaum": dict(bpm=96, bar=3, pickup=1, mel="""
  G4:1 C5:.75 C5:.25 C5:1 D5:1 E5:.75 E5:.25 E5:1.5 E5:.5 D5:.5 E5:.5 F5:1 B4:1 D5:1 C5:1 G5:.5 G5:.5
  E5:1 A5:1.5 G5:.5 G5:.75 F5:.25 F5:1 F5:.5 F5:.5 D5:1 G5:1.5 F5:.5 F5:.75 E5:.25 E5:1 G4:1
  C5:.75 C5:.25 C5:1 D5:1 E5:.75 E5:.25 E5:1.5 E5:.5 D5:.5 E5:.5 F5:1 B4:1 D5:1 C5:1 r:1""",
  ch="C C G C C F G C C C G C"),
 # Joy to the World (1839 arr.) 2/4 counted in 4
 "joy_to_the_world": dict(bpm=100, bar=4, pickup=0, mel="""
  C5:1 B4:.75 A4:.25 G4:1.5 F4:.5 E4:1 D4:1 C4:1.5 G4:.5 A4:1.5 A4:.5 B4:1.5 B4:.5 C5:3 C5:.5 C5:.5
  B4:.5 A4:.5 G4:.5 G4:.75 F4:.25 E4:.5 C5:.5 C5:.5 B4:.5 A4:.5 G4:.5 G4:.75 F4:.25 E4:.5 E4:.5 E4:.5
  E4:.5 E4:.5 E4:.25 F4:.25 G4:2 F4:.25 E4:.25 D4:.5 D4:.5 D4:.25 E4:.25 F4:2 E4:.25 D4:.25
  C4:.5 C5:1 A4:.5 G4:.75 F4:.25 E4:.5 F4:.5 E4:1 D4:1 C4:2""",
  ch="C C F C C C C G C C"),
}

def bell(f, dur, vel=1.0):
    """Music-box tine: a few decaying partials, slightly inharmonic."""
    n = int(SR * (min(dur, 1.6) + 1.4)); t = np.arange(n) / SR
    y = np.zeros(n)
    for ratio, amp, dec in ((1,1,2.0),(2.0,.32,3.4),(3.01,.14,5.0),(5.4,.05,9.0)):
        y += amp * np.sin(2*np.pi*f*ratio*t) * np.exp(-t*dec)
    a = int(SR*.004); y[:a] *= np.linspace(0,1,a)
    r = int(SR*.2); y[-r:] *= np.linspace(1,0,r)
    return y * vel

def pad(f, dur):
    n = int(SR*(dur+.6)); t = np.arange(n)/SR
    y = np.sin(2*np.pi*f*t) + .5*np.sin(2*np.pi*f*1.003*t) + .15*np.sin(4*np.pi*f*t)
    env = np.minimum(1, t/.35) * np.minimum(1, np.maximum(0, (dur+.6-t)/.6))
    return y*env

def add(buf, y, at, gain):
    i = int(at*SR); j = min(len(buf), i+len(y))
    if j > i: buf[i:j] += y[:j-i]*gain

def reverb(x):
    n = int(SR*2.2); t = np.arange(n)/SR
    out = []
    for _ in range(2):
        ir = rng.standard_normal(n)*np.exp(-t*3.2)
        ir = np.convolve(ir, np.ones(12)/12, "same"); ir[:int(.02*SR)] = 0
        ir /= np.sqrt(np.sum(ir**2))
        size = 1 << int(np.ceil(np.log2(len(x)+n)))
        wet = np.fft.irfft(np.fft.rfft(x, size)*np.fft.rfft(ir, size), size)[:len(x)]
        out.append(x + wet*.32)
    return np.stack(out, 1)

def write_mp3(name, stereo, br="112k"):
    stereo = stereo / np.max(np.abs(stereo)) * .85
    with tempfile.NamedTemporaryFile(suffix=".wav") as tf:
        with wave.open(tf.name, "wb") as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes((stereo*32767).astype("<i2").tobytes())
        subprocess.run(["ffmpeg","-y","-loglevel","error","-i",tf.name,"-b:a",br,os.path.join(OUT,name+".mp3")], check=True)

def render(name, s):
    notes = seq(s["mel"]); beat = 60/s["bpm"]; bar = s["bar"]; pick = s["pickup"]
    total = sum(d for _, d in notes)
    bars = round((total - pick)/bar)
    chords = s["ch"].split()
    print(f"{name:18s} beats={total:6.2f} bars={(total-pick)/bar:5.2f} chords={len(chords)}")
    assert abs((total - pick)/bar - len(chords)) < 0.01, f"{name}: melody/chord length mismatch"
    loops = 2
    intro = 2*bar
    length = (intro + total*loops + bar*loops)*beat + 4
    buf = np.zeros(int(length*SR))
    def accompany(start, ch, soft):
        notes_ = CHORDS[ch]
        add(buf, pad(hz(notes_[0]), bar*beat*.95), start, .05*soft)
        pattern = [notes_[0]+12, notes_[1]+12, notes_[2]+12, notes_[1]+12]
        for k in range(bar):
            add(buf, bell(hz(pattern[k % 4] if bar == 4 else pattern[k]), beat), start+k*beat, .13*soft)
    for k, c in enumerate((chords[0], chords[0])):
        accompany(k*bar*beat, c, 1.0)
    pos = intro*beat
    for loop in range(loops):
        t = pos
        for m, d in notes:
            if m:
                jitter = rng.uniform(-.006, .006)
                add(buf, bell(hz(m), d*beat), t+jitter, .42)
                if loop == 1:   # second pass: sparkle an octave up
                    add(buf, bell(hz(m+12), d*beat), t+.02, .11)
            t += d*beat
        for i, c in enumerate(chords):
            accompany(pos + (pick + i*bar)*beat, c, 1.0)
        pos += (total + (bar-pick if pick else 0) + (0 if pick else 0))*beat
    end = int((pos+3.5)*SR)
    buf = buf[:end]
    r = int(SR*2); buf[-r:] *= np.linspace(1,0,r)
    write_mp3(name, reverb(buf))

def fire():
    dur = 40; n = SR*dur
    def noise(): return rng.standard_normal(n)
    freq = np.fft.rfftfreq(n, 1/SR)
    def shaped(f): return np.fft.irfft(np.fft.rfft(noise())*f(freq), n)
    rumble = shaped(lambda f: 1/(1+(f/130)**2))
    hiss = shaped(lambda f: (f/(f+1500))/(1+(f/4500)**2))
    t = np.arange(n)/SR
    y = rumble/np.std(rumble)*.10*(1+.25*np.sin(2*np.pi*t*3/dur)) + hiss/np.std(hiss)*.012
    out = np.stack([y, np.roll(y, SR*3)], 1)
    for _ in range(dur*9):
        big = rng.random() < .07
        L = int(SR*(rng.uniform(.012,.05) if big else rng.uniform(.002,.009)))
        c = rng.standard_normal(L)*np.exp(-np.arange(L)/(L/5))
        c = np.diff(c, prepend=0)
        g = rng.uniform(.25,.6) if big else rng.uniform(.04,.2)
        i = rng.integers(0, n-L); pan = rng.uniform(.2,.8)
        out[i:i+L,0] += c*g*(1-pan); out[i:i+L,1] += c*g*pan
    write_mp3("fireplace", np.clip(out, -1.2, 1.2), "96k")

def chime():
    buf = np.zeros(int(SR*3))
    for k, m in enumerate((84,88,91,96)):
        add(buf, bell(hz(m), 1), k*.09, .3)
    write_mp3("chime", reverb(buf), "96k")

os.makedirs(OUT, exist_ok=True)
for name, s in SONGS.items():
    render(name, s)
fire(); chime()

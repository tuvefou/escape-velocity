"""Skybreak • Original arcade score. Rebuild with Python 3.10+, numpy, imageio-ffmpeg.

Everything from the drum membranes to the concert hall response is synthesized.
Positions in the score are sixteenths. Numbers on pitched events are held lengths
in sixteenths. 120 BPM, 4/4, 48 kHz. No samples, MIDI files or soundfonts needed.
"""
import argparse
from functools import lru_cache
import math
import os
from pathlib import Path
import subprocess
import sys
import time
import wave
import zlib

here = Path(__file__).resolve().parent
import numpy as np
from numpy import pi, sin, exp, tanh

SR = 48000
STEP = SR // 8
TAU = pi * 2
OUT = here / 'work' / 'audio'
MP3 = here.parent / 'music'
OUT.mkdir(parents=True, exist_ok=True)
MP3.mkdir(parents=True, exist_ok=True)


def hz(m):
    return 440 * 2**((m - 69) / 12)


def note(s):
    if type(s) is not str:
        return s
    letters = {'C':0, 'D':2, 'E':4, 'F':5, 'G':7, 'A':9, 'B':11}
    return 12*(1 + int(s[-1])) + letters[s[0]] + s.count('#') - s.count('b')


def random_for(*parts):
    return np.random.default_rng(zlib.crc32(str(parts).encode()))


def clock(seconds):
    return np.arange(round(SR * seconds)) / SR


def pair(l, r=None):
    return np.column_stack((l, l if r is None else r)).astype('f')


def amp(x, env):
    return x * env[:, None]


def clip(x):
    return np.maximum(0, np.minimum(1, x))


def edges(t, attack=.002, release=.018):
    return clip(t / attack) * clip((t[-1] - t) / release)


def contour(t, *points):
    return np.interp(t, points[::2], points[1::2])


def eq(x, *curve):
    """Short offline equalizer; constant phase, log-spaced control points."""
    n = len(x)
    pad = min(4096, n // 8)
    size = 1 << (n + pad - 1).bit_length()
    freq = np.fft.rfftfreq(size, 1/SR)
    gain = 10**(np.interp(np.log2(freq+.5), np.log2(np.array(curve[::2])+.5), curve[1::2])/20)
    data = np.fft.rfft(x, size, axis=0)
    data *= gain if x.ndim == 1 else gain[:,None]
    return np.fft.irfft(data, size, axis=0)[:n].copy()


def noise(rng, t, *curve):
    x = eq(rng.standard_normal(len(t)), *curve)
    return x / (np.std(x) + 1e-9)


@lru_cache(None)
def table(kind, count):
    k = np.arange(1, count+1)
    harmonics = np.zeros(2049, complex)
    # Harmonic envelopes quoted relative to a sine fundamental.
    c = 1/k
    if kind == 'reedy':
        c *= (.87 + .42 * (-1)**(k+1)) * (1 + .42*np.exp(-((k-4)/2)**2))
    elif kind == 'bell':
        c *= np.cos((k-1)*.67)*np.exp(-k*.17)
    elif kind == 'pulse':
        c *= np.sin(k*1.17) * 1.2
    elif kind == 'wire':
        c = np.sin(k*.72)*np.cos(k*.255) / k**.72
    harmonics[k] = -2048j * c * clip((count-k+1)/(count*.2))
    return np.fft.irfft(harmonics)


def osc(phase, freq, kind='saw', ceiling=9500):
    buf = table(kind, max(2, int(ceiling/freq)))
    p = phase * 4096
    i = p.astype('i')
    return buf[i & 4095] + (p-i)*(buf[(i+1) & 4095] - buf[i & 4095])


@lru_cache(None)
def kit(name, variant=0):
    rng = random_for(name, variant)
    if name == 'kick':
        t = clock(.39)
        p = 47.3*t + 1.27*(1-exp(-t/.033)) + .85*(1-exp(-t/.004))
        skin = sin(TAU*p) + .19*sin(2*TAU*p + .5)*exp(-t/.078)
        tick = noise(rng,t,100,-40,1500,2,4300,1,8800,-20,15000,-40)
        x = tanh(1.81*skin*exp(-t/.105) + .69*tick*exp(-t/.0043))
        x *= edges(t,.00038,.15)
        return pair(x)
    if name in ('snare','clap'):
        t = clock(.48)
        p = TAU*((183+variant*3)*t + .74*(1-exp(-t/.009)))
        stick = .4*sin(2.57*p)*exp(-t/.017) + .13*sin(1.55*p)*exp(-t/.073)
        body = (1.4*sin(p) + .46*sin(p*1.84 + .5))*exp(-t/.068)
        hiss = noise(rng,t,240,-40,740,-10,1530,1,5600,-1,12500,-9,19500,-30)
        hiss *= .52 * exp(-t/.089) * clip((.255-t)/.061)
        if name == 'snare':
            return pair(tanh((body + stick + hiss)*1.36)*edges(t,.0004))
        claps = sum(exp(-np.abs(t-d)/.003) for d in [.002,.011,.017,.025])
        x = []
        for _ in range(2):
            air = noise(rng,t,380,-35,1050,-2,1800,2,4200,-10,10000,-33)
            x.append(tanh(air*(claps*.55 + .30*exp(-t/.093)))*edges(t,.0004))
        return pair(*x)
    if name in ('hat','open','ride','crash','splash'):
        decay = {'hat':.031,'open':.141,'ride':.33,'crash':.61,'splash':.27}[name]
        t = clock(decay*4.6)
        cym = name in ('crash','splash')
        p = 1 + variant*.015
        s = 0
        for freq in (1913,2783,3920,5321,6614,8652,10521,11840):
            w = 2*pi*freq*t*p
            s += sin(w + .48*sin(2*pi*freq*.609*t) + .4)*(.14 if freq>3000 else .07)
        def side():
            h = noise(rng,t,800,-45,2600,-18,5900,-4,9200,0,16400,-3,20000,-16)
            a = noise(rng,t,250,-48,1100,-17,2500,-3,4500,-1,10000,-17,17000,-36)
            tail = exp(-t / decay)
            metal = s*(.59 if name=='ride' else .41)*exp(-t/(decay*.53))
            x = metal + (h*.35 + a*(.28 if cym else .087))*tail
            return tanh(x*(1+.61*exp(-t/.008))) * edges(t,.00075,decay*.98)
        return pair(side(),side() if cym else None)
    if name == 'tom':
        t = clock(.55)
        f = [82.41,110,138.59,164.81][variant]
        p = TAU*(t*f + 1.24*(1-exp(-t/.022)))
        skin = sin(p)+.36*sin(1.56*p+.17)*exp(-t/.081)
        snap = noise(rng,t,190,-38,690,-5,2150,0,5600,-10,16000,-37)
        return pair(tanh(1.5*skin*exp(-t/.13)+.44*snap*exp(-t/.012))*edges(t,.0004,.11))
    if name == 'drop':
        t = clock(1.44)
        p = TAU * (28*t + 11*(1-exp(-t/.22)))
        x = (sin(p)+.21*sin(2*p))*exp(-t/.54)*edges(t,.019,.38)
        return pair(x)
    if name in ('up','down'):
        n = variant or 16
        t = clock(n/8)
        z = t / t[-1]
        if name == 'down':
            z = 1-z
        def side():
            swirl = 1 + .082*sin(2*pi*t*8)
            high = noise(rng,t,520,-50,3100,-10,9980,0,18000,-10)
            low = noise(rng,t,70,-32,340,0,1200,-3,6800,-23,16000,-48)
            return (high*.33*z**3 + low*.32*z**1.27) * swirl * edges(t,.015,.015)
        return pair(side(),side())


@lru_cache(1700)
def voice(name, midi, steps, slide=0):
    rng = random_for(name, midi, steps, slide)
    f = hz(midi)
    dur = steps/8
    if name == 'bass':
        t = clock(dur+.034)
        p = f*(t+.00057*(1-exp(-t/.007)))
        root = sin(TAU*p)
        pluck = exp(-t/.077)
        grit = osc(p+.172,f,'pulse',4400)
        top = osc(p*2+.007,2*f,'saw',2800)
        y = tanh(1.64*(grit*.56 + top*(.24+.25*pluck)+.18*sin(TAU*p)))
        v = .86*root + .47*eq(y,60,-40,130,-6,520,0,1040,-4,3500,-14,9200,-39)
        return pair(v*(.83+.17*pluck)*edges(t,.002,.036))
    if name in ('lead','high','answer','solo','anthem'):
        t = clock(dur+.085)
        vib = .0039*sin(2*pi*(5.7*t+.061)+.1)*clip((t-.08)/.16)
        bend = 2**(slide/12)-1 if slide else -.039
        p = np.cumsum(f*(1+vib+bend*exp(-t/(.024 if slide else .006))))/SR
        core = sin(TAU*p) + .14*sin(2*TAU*p + .53)
        edge = .49*osc(p+.014,f,'reedy',7400) + .28*osc(p*1.999+1.12,2*f,'bell',8400)
        if name in ('high','anthem'):
            edge = .51*osc(p+.014,f,'pulse',9200) + .25*osc(p*2+.1,2*f,'saw',9000)
        if name == 'solo':
            core = osc(p+.15,f,'wire',5400) + .21*sin(2.003*TAU*p)
            edge = .46*osc(2*p+1.56,2*f,'saw',8000) + .42*osc(p+.04,f,'pulse',7900)
        if name == 'answer':
            edge = .47*osc(p+.014,f,'bell',6200)
        x = []
        swell = edges(t,.008,.088)*(.90 + .25*exp(-t/.095) + .065*sin(2*pi*t*4.1))
        for sign in (-1,1):
            wide = osc(p*(1+sign*.0041)+.067*sign+.15,f,'saw',7180)
            sheen = osc(p*(1-sign*.006)+1.63,f,'saw',6600)
            y = .41*core + .69*edge + .28*wide + .21*sheen
            if name == 'solo':
                y = .74*tanh(3.8*y)+.21*y
            if name == 'anthem':
                y = .87*y + .31*osc(p*.5+.053,f*.5,'reedy',6600)
            x.append(swell*tanh(1.25*y))
        return eq(pair(*x),100,-25,390,0,1350,-1,3500,-3.4,6900,-4,11400,-23)
    if name=='roar':
        # A metallic, moving spectrum in the bass register for the wingbeats.
        t = clock(dur+.09)
        p = f*t+.51*(1-exp(-t/.029))
        x = []
        for sign in (-1,1):
            phase = TAU*p * (1+sign*.0031)
            y = sin(phase + 2.4*sin(phase*2.001 + .4*sin(TAU*t*4))
                    *(.67+.34*sin(TAU*t*2.0)))
            y += .47*osc(p*1.998+1,2*f,'wire',5800)
            y = eq(tanh(y*2.4),100,-27,270,-4,440,0,950,-4,1600,0,4200,-4,8300,-24)
            x.append(y*edges(t,.007,.092))
        return pair(*x)
    if name in ('pad','stab'):
        t = clock(dur+(.26 if name=='pad' else .109))
        p = f*t
        x = []
        for sign in [-1,1]:
            y = 0
            for detune in [-.0064,.0021,.0102]:
                m = p*(1+detune*sign) + rng.random() + .031*sin(2*pi*(1+rng.random())*t)
                y += .4*osc(m,f,'saw',6600)
            y += .27*sin(TAU*p)
            if name == 'pad':
                env = edges(t,.093,.26)*(.95+.05*sin(TAU*.5*t))
            else:
                env = edges(t,.005,.111)*(.49+.52*exp(-t/.104))
            x.append(tanh(y*.95)*env)
        return eq(pair(*x),90,-28,260,0,850,-1,2200,-5,5400,-9,10000,-34)
    if name in ('pluck','chip','keys'):
        t = clock(dur+(.34 if name=='keys' else .112))
        p = f*t
        if name == 'pluck':
            x = .53*sin(TAU*p + 1.1*sin(2.001*TAU*p)*exp(-t/.05))
            x += .51*osc(p+.076,f,'bell',7900) + .21*sin(2.997*TAU*p)*exp(-t/.069)
        elif name == 'chip':
            x = .77*osc(p+.053,f,'pulse',9100) + .22*sin(2*TAU*p)
        else:
            x = sin(TAU*p + .53*exp(-t/.31)*sin(TAU*2.001*p))*.73
            x += .34*sin(2*TAU*p + .21) + .13*sin(TAU*4.008*p)*exp(-t/.15)
            x += .088*sin(TAU*6.91*p)*exp(-t/.071)
            return pair(x*(.62+.38*exp(-t/.16))*edges(t,.004,.34))
        return pair(x*(.37+.63*exp(-t/.093))*edges(t,.0025,.116))
    if name in ('power','chug'):
        muted = name == 'chug'
        t = clock(dur+(.052 if muted else .105))
        x = []
        for sign in (-1,1):
            y = 0
            for j,semi in enumerate([0,7,12]):
                tt = np.maximum(0, t - .005*j - rng.random()*.005)
                ff = f * 2**(semi/12) * (1 + .0017*sign + rng.normal(0,.0013))
                p = ff*(tt+.00082*(1-exp(-tt/.027))) + .016*sin(3*TAU*tt)
                y += (1-.18*j)*osc(p+.004,ff,'wire',4700)*clip(tt/.0013)
            pick = noise(rng,t,480,-41,1390,0,4800,-5,9600,-30)
            y = y * exp(-t/(.135 if muted else .95)) + pick*.31*exp(-t/.012)
            y = eq(y,50,-25,150,-5,700,0,1500,2,4200,-6,8900,-24)
            y = tanh(4.8*y)
            y = eq(y,50,-37,123,0,300,-3,620,-5,1100,0,2700,-2,4050,-6,5600,-21,8000,-50)
            x.append(y*edges(t,.002,.054 if muted else .108))
        return pair(*x)
    raise KeyError(name)


# Open voicings keep thirds above the bass and make room for passing ninths.
HARMONY = {
    'A': 'A1 A3 C#4 E4 G#4 B4',
    'AS': 'A1 A3 C#4 E4 A4 B4',
    'B': 'B1 F#3 B3 D#4 F#4 C#5',
    'Bs': 'B1 F#3 B3 E4 F#4 C#5',
    'G#m': 'G#1 G#3 B3 D#4 F#4 B4',
    'G#': 'G#1 G#3 B#3 D#4 F#4 G#4',
    'G#s': 'G#1 G#3 C#4 D#4 F#4 G#4',
    'C#m': 'C#2 G#3 C#4 E4 G#4 B4',
    'F#m': 'F#1 A3 C#4 E4 F#4 G#4',
    'E': 'E1 G#3 B3 E4 F#4 B4',
    'Es': 'E1 A3 B3 E4 F#4 B4',
    'E7': 'E1 G#3 B3 D4 E4 B4',
    'D': 'D2 A3 D4 F#4 A4 C#5',
    'F#': 'F#1 A#3 C#4 F#4 G#4 C#5',
    'G': 'G1 G3 B3 D4 G4 A4',
}
HARMONY = {k:tuple(map(note,v.split())) for k,v in HARMONY.items()}

# A motif that starts on the fifth and keeps reaching up to a higher sky.
# On reprises the same pickup goes further each time.
MENU = [
    '~E5:6 C#5:2 A4:3 B4:1 C#5:4',
    'F#5:6 D#5:2 B4:3 D#5:1 F#5:4',
    'G#5:4 F#5:2 D#5:2 B4:4 G#4:2 B4:2',
    'C#5:5 D#5:1 E5:2 G#5:4 -:1 G#4:1 B4:1 C#5:1',
]

SKY = [
    'E5:3 B4:2 C#5:1 E5:2 F#5:3 E5:1 C#5:4',
    '-:2 B4:2 D#5:2 F#5:1 G#5:1 F#5:3 D#5:3 B4:2',
    'B4:2 G#4:1 B4:1 D#5:4 -:1 B4:1 D#5:2 F#5:2 G#5:2',
    '~E5:6 D#5:2 C#5:4 -:2 G#4:1 B4:1',
    'C#5:3 A4:2 B4:1 C#5:2 E5:3 C#5:1 F#5:4',
    '-:2 G#5:2 F#5:3 D#5:1 B4:2 C#5:2 D#5:2 F#5:2',
    '~E5:5 B4:1 C#5:2 E5:4 F#5:2 E5:2',
    'D5:4 B4:2 G#4:3 -:3 B4:1 C#5:1 D5:2',
    'E5:3 B4:2 C#5:1 E5:2 F#5:3 E5:1 A5:4',
    '-:2 G#5:2 F#5:2 D#5:1 E5:1 F#5:3 D#5:3 B4:2',
    'B#4:2 G#4:1 B#4:1 D#5:4 -:1 F#5:1 E5:2 D#5:2 B#4:2',
    'C#5:4 D#5:2 E5:2 ~G#5:5 E5:1 D#5:2',
    'C#5:2 A4:2 E5:2 F#5:3 E5:1 C#5:2 A4:2 C#5:2',
    'B4:3 D#5:2 F#5:1 G#5:3 F#5:1 D#5:2 B4:2 G#4:2',
    'A4:2 B4:2 C#5:2 E5:2 F#5:2 G#5:2 A5:4',
    'G#5:4 F#5:2 D#5:2 B#4:3 -:5',
]

FIRE = [
    'C#5:2 -:1 G#4:2 C#5:1 E5:2 -:1 D#5:1 C#5:2 G#4:2 B4:2',
    'C#5:3 -:2 E5:1 F#5:2 E5:2 C#5:1 B4:1 A4:3 -:1',
    'B4:2 -:1 G#4:2 B4:1 E5:2 -:1 F#5:1 E5:2 B4:2 E5:2',
    'D#5:5 C#5:1 B4:2 F#4:3 -:2 G#4:1 A4:1 B4:1',
    'C#5:2 -:1 G#4:2 C#5:1 E5:2 -:1 G#5:1 F#5:2 E5:2 D#5:2',
    'E5:4 C#5:2 A4:3 B4:1 C#5:2 E5:2 C#5:2',
    'F#5:3 E5:1 C#5:2 E5:2 A5:4 G#5:2 F#5:2',
    '~G#5:6 F#5:2 D#5:3 -:3 B#4:2',
    'C#5:3 D#5:1 E5:2 G#5:2 E5:3 C#5:1 G#4:2 C#5:2',
    'D#5:3 E5:1 F#5:2 B5:2 F#5:3 D#5:1 B4:2 D#5:2',
    'E5:3 F#5:1 G#5:2 A5:2 G#5:1 F#5:1 E5:1 C#5:1 B4:2 C#5:2',
    'D#5:4 B#4:2 G#4:2 D#5:3 E5:1 F#5:3 -:1',
    'A5:4 F#5:2 E5:2 D5:4 E5:2 F#5:2',
    '~E5:5 C#5:1 A4:2 E5:2 F#5:2 G#5:2 A5:2',
    'B5:4 A5:2 G#5:2 F#5:2 E5:2 D#5:2 F#5:2',
    'G#5:7 -:9',
]

BOSS = [
    'C#5:6 -:2 G#4:2 C#5:2 D5:2 C#5:2',
    'A4:5 -:1 E5:2 D#5:3 C#5:3 B4:2',
    'A4:2 D5:2 F#5:5 E5:1 D5:2 C#5:2 A4:2',
    'G#4:4 B#4:2 D#5:2 ~G#5:7 -:1',
    'C#5:3 E5:3 G#5:2 E5:2 D#5:2 C#5:2 G#4:2',
    'A4:3 C#5:3 E5:2 A5:2 G#5:2 E5:2 C#5:2',
    'D5:2 F#5:2 A5:2 F#5:2 E5:2 F#5:2 G#5:2 A5:2',
    'B5:3 A5:1 G#5:2 F#5:2 -:6 B4:1 D#5:1',
]

LAST = SKY[:3] + [
    '~E5:4 G#5:2 B5:2 G#5:3 E5:1 C#5:2 B4:2',
    'A4:3 C#5:2 E5:1 F#5:2 A5:3 G#5:1 F#5:4',
    'D#5:4 F#5:2 G#5:2 B5:3 G#5:1 F#5:2 D#5:2',
    '~E5:5 B4:1 C#5:2 E5:2 F#5:2 G#5:4',
    'D5:4 E5:2 G#5:2 B5:5 -:3',
]

HARMONIES = [
    'C#5:3 G#4:2 A4:1 C#5:2 D#5:3 C#5:1 A4:4',
    '-:2 F#4:2 B4:2 D#5:1 E5:1 D#5:3 B4:3 F#4:2',
    'G#4:2 E4:1 G#4:1 B4:4 -:1 G#4:1 B4:2 D#5:2 E5:2',
    'C#5:4 E5:2 G#5:2 E5:3 C#5:1 A4:2 G#4:2',
    'F#4:3 A4:2 C#5:1 D#5:2 F#5:3 E5:1 D#5:4',
    'B4:4 D#5:2 E5:2 G#5:3 E5:1 D#5:2 B4:2',
    'C#5:5 G#4:1 A4:2 C#5:2 D#5:2 E5:4',
    'B4:4 B4:2 E5:2 G#5:5 -:3',
]

WIN = [
    'A5:3 G#5:1 F#5:2 E5:2 F#5:4 B4:2 D#5:2',
    'E5:3 G#5:1 B5:4 A5:3 G#5:1 F#5:2 D#5:2',
    '~E5:11 -:5',
    '-:16',
]


class Mixer:
    def __init__(self, part):
        self.part = part
        self.nbars = 48 if part == 'run' else 4
        self.n = self.nbars*16*STEP
        self.rng = random_for('mix',part)
        self.buses = {k: np.zeros((self.n,2),dtype='f')
                      for k in ('kick','kit','metal','bass','rhythm','lead','arp','fx')}
        self.duck = np.ones(self.n, dtype='f')
        self.loop = part=='menu'
        self.bar = 0
        self.transpose = 0
        self.lastnote = {}

    def put(self, channel, pos, sound, vol, pan=0, offset=0):
        i = round(pos*STEP + offset*SR/1000)
        bus = self.buses[channel]
        gain = np.sqrt(np.array([[1-pan,1+pan]],dtype='f')) * vol
        if self.loop:
            i %= len(bus)
        if i<0:
            sound = sound[-i:]
            i=0
        if i>=len(bus):
            return
        n = min(len(bus)-i, len(sound))
        bus[i:i+n] += sound[:n]*gain
        if self.loop and n<len(sound):
            bus[:len(sound)-n] += sound[n:]*gain

    def drum(self, name, step, vol, variation=0, pan=0, offset=0):
        pos = step+self.bar*16
        if name=='kick':
            t = clock(.228)
            i = round(pos*STEP)
            d = self.duck[i:i+len(t)]
            d[:] = np.minimum(d, (1-.62*exp(-(t/.113)**2))[:len(d)])
            dest = 'kick'
        elif name in ('snare','clap','tom'):
            dest = 'kit'
        elif name in ('up','down','drop'):
            dest = 'fx'
        else:
            dest = 'metal'
        self.put(dest,pos,kit(name,variation),vol,pan,offset)

    def play(self, sound, step, midi, length, volume, pan=0, slide=0, offset=0):
        if sound in ('lead','answer','high','solo','anthem'):
            dest = 'lead'
        elif sound in ('chip','pluck'):
            dest = 'arp'
        elif sound=='bass':
            dest = 'bass'
        else:
            dest = 'rhythm'
        self.put(dest,self.bar*16+step,voice(sound,note(midi)+self.transpose,
                 length,slide),volume,pan,offset)

    def tune(self, phrase, volume, sound='lead', shift=0, pan=0, gate=1.0):
        step = 0
        for event in phrase.split():
            n, length = event.split(':')
            length = int(length)
            if n!='-':
                midi = note(n.lstrip('~'))+shift
                slide = self.lastnote.get(sound,midi-2)-midi if n.startswith('~') else 0
                self.lastnote[sound] = midi
                vel = (1 if length>1 else .84)*self.rng.uniform(.96,1.04)
                self.play(sound,step,midi,round(length*gate,2),volume*vel,pan,
                          max(-3,min(3,slide)),self.rng.uniform(-2.2,2.2))
            step += length
        if step!=16:
            raise ValueError((step,phrase))

    def chord(self, notes, start, length, sound, volume, spread=.66):
        for j,midi in enumerate(notes):
            pan = ((j*2.39/len(notes))%2-1)*spread
            delay = j * (5.4 if sound=='keys' else 2.15) + self.rng.random()*4.5
            self.play(sound,start,midi,length,volume*self.rng.uniform(.90,1.1),
                      pan=pan,offset=delay)

    def rhythm(self, chord, phase, end=16):
        bass,*notes = HARMONY[chord]
        boss = phase=='boss'
        steel = phase in ('fire','final','boss','build')
        if not steel or phase!='fire' or self.bar>=24:
            self.chord(notes,0,end-.5,'pad',.088 if not steel else .077)
        if phase in ('sky','intro','final'):
            for j,length in ([(0,2),(3,2),(6,3),(10,2),(14,1.5)] if self.bar%2==0
                           else [(0,3),(6,2),(9,3),(14,1.5)]):
                if j<end:
                    self.chord(notes[1:],j,min(end-j,length),'keys' if phase=='sky' else 'stab',.107)
        if steel:
            part = self.bar%4
            if phase=='fire':
                pat = [[(0,2),(3,1),(4,1),(6,3),(9,1),(10,1),(12,2),(15,1)],
                       [(0,4),(5,1),(6,1),(8,3),(11,1),(14,2)],
                       [(0,2),(3,1),(4,1),(6,3),(9,1),(10,1),(12,2),(14,2)],
                       [(0,5),(6,2),(8,2),(10,2),(12,3)]][part]
            elif boss:
                pat = [(0,3),(4,1),(5,1),(6,2),(9,1),(10,1),(11,1),(14,2)]
            elif phase=='build':
                pat = [(0,2),(3,2),(6,2),(8,2),(10,2),(12,2),(14,2)]
            else:
                pat = [(0,5),(6,2),(8,5),(14,2)]
            for j,l in pat:
                if j<end:
                    self.play('chug' if l==1 else 'power',j,bass if bass>=32 else bass+12,
                              min(l,end-j), .275 if phase!='final' else .209,offset=2)
                    if boss:
                        self.play('roar',j,bass+12,l,.249)
        if boss:
            pattern = [(0,3,0),(4,1,0),(5,1,0),(6,2,0),(9,1,12),(10,1,12),
                       (11,1,0),(14,2,0)]
        elif phase=='fire':
            pattern = [(0,3,0),(3,1,0),(4,2,0),(6,2,12),(8,1,0),(9,1,0),
                       (10,2,0),(12,2,7),(14,1,0),(15,1,12)]
        else:
            pattern = [(0,2,0),(2,2,0),(4,2,0),(6,1,12),(7,1,0),(8,2,0),
                       (10,2,12),(12,2,0),(14,2,7 if self.bar%2==0 else 12)]
        for j,l,up in pattern:
            if j<end:
                self.play('bass',j,bass+up,min(l,end-j)-.09,.394 if not up else .31,offset=.7)
        if phase=='fire' and self.bar<24:
            return
        seq = [0,2,4,2,1,3,4,3,2,0,3,2,1,2,4,1]
        for j,k in enumerate(seq):
            if j>=end or (boss and j%2==1):
                continue
            up = 12 if boss or self.bar%4 in (1,3) else 0
            if k<2 and up==0:
                up=12
            vel = [.90,.69,1,.76][j%4]
            p = .54*sin(j*pi/4)
            self.play('chip' if steel else 'pluck',j,notes[k]+up,.76,
                      vel*(.107 if boss else .093),pan=p,offset=2)

    def beat(self, phase, end=16):
        b = self.bar
        boss = phase=='boss'
        heavy = phase in ('fire','final','boss')
        fill = b%4==3
        if phase in ('sky','intro','final'):
            kicks = [[0,4,6,8,12],[0,4,8,10,12,15],[0,3,6,8,12],[0,4,8,10]][b%4]
        elif boss:
            kicks = [0,4,5,6,9,10,14] if b%2==0 else [0,3,6,10,11,14]
        elif phase=='build':
            kicks = [0,4,8,12]
        else:
            kicks = [[0,3,6,8,10,15],[0,5,6,8,11,14],[0,3,6,8,10,14],[0,3,6,8]][b%4]
        for j in kicks:
            if j<end:
                self.drum('kick',j,.684 if j%4==0 else .57)
        if phase=='build':
            every = [4,2,2,1][b%4]
            for j in range(0,end,every):
                strength = .37+.091*(b%4)+.061*(j%4==0)
                self.drum('snare',j,strength,j%3,pan=.18*sin(j))
                if b==39:
                    self.drum('snare',j+.5,.30,j%2,pan=.22)
        else:
            for j in ([8] if boss else [4,12]):
                if j<end:
                    self.drum('snare',j,.59 if heavy else .545,b%2,offset=3)
                    self.drum('clap',j,.326 if heavy else .26,offset=7)
            if b%2==0 and not boss and end==16:
                self.drum('snare',11,.155,1,.25,offset=3)
        if fill:
            if end==16:
                for i,j in enumerate([11,13,14,15]):
                    self.drum('tom',j,[.44,.58,.67,.70][i],3-i,.5-i*.33)
            elif b!=39:
                self.drum('tom',end-2,.57,2,.35)
                self.drum('tom',end-1,.63,0,-.44)
        for j in range(end):
            if j%2:
                if boss or fill or j not in (3,7,9,15):
                    continue
                self.drum('hat',j,.087,j%3,-.32,offset=6)
            elif j%4==2:
                self.drum('open',j,.215 if heavy else .19,b%3,-.31,offset=5)
            else:
                self.drum('hat',j,.139,j%3,-.31)
            if heavy and (b%2==1 or phase=='final') and j%4==0:
                self.drum('ride',j,.158,j%2,.49)
        if b%4==0:
            self.drum('crash',0,.29,b%3,pan=(.36 if b%8==0 else -.36))
        elif b%4==2 and heavy:
            self.drum('splash',0,.224,0,pan=-.4)

    def score(self):
        if self.part=='menu':
            for i,chord in enumerate(['A','B','G#m','C#m']):
                self.bar = i
                self.beat('intro',14 if i==3 else 16)
                self.rhythm(chord,'intro',14 if i==3 else 16)
                self.tune(MENU[i],.302,'anthem')
                if i<2:
                    self.tune('C#5:6 A4:2 E4:3 G#4:1 A4:4' if i==0 else
                              'D#5:6 B4:2 F#4:3 B4:1 D#5:4',.133,'answer',pan=.21)
                if i==3:
                    self.drum('up',0,.27,15)
                    self.drum('splash',11,.14)
            return
        if self.part=='win':
            self.transpose = 2
            for i,chord in enumerate(['A','C#m','E','E']):
                self.bar = i
                self.tune(WIN[i],.319,'anthem')
                if i<2:
                    for j,h in enumerate((chord,'B')):
                        bass,*notes = HARMONY[h]
                        self.chord(notes,j*8,7.9,'pad',.11)
                        self.chord(notes,j*8,7.9,'keys',.14)
                        self.play('bass',j*8,bass,7.75,.40)
                        self.play('power',j*8,bass,7.8,.20)
                        for k in range(8):
                            self.play('pluck',j*8+k,notes[k%5]+12,.8,.116,.45*sin(k))
                        self.drum('kick',8*j,.82)
                        self.drum('snare',8*j+4,.71)
                        self.drum('splash',8*j,.21)
                    if i==1:
                        for k in range(4):
                            self.drum('tom',12+k,.62,3-k,.49-k*.31)
                elif i==2:
                    self.drum('kick',0,.93)
                    self.drum('crash',0,.39)
                    self.drum('drop',0,.44)
                    self.drum('down',0,.29,18)
                    self.play('bass',0,'E1',11,.38)
                    self.play('power',0,'E2',11,.20)
                    notes = HARMONY['E'][1:]
                    self.chord(notes,0,13,'pad',.12)
                    self.chord(notes,0,14,'keys',.18)
                    for k,n in enumerate(['E4','G#4','B4','E5','G#5','B5','E6','G#6','B6','E7']):
                        self.play('pluck',1+k*.75,n,4,.15-.005*k,.55*sin(k*1.42))
            return

        chords = ('A B G#m C#m F#m B E E7 A B G# C#m F#m G#m AS G# '
                  'C#m AS E B C#m A F#m G# C#m B A G# D A B G# '
                  'C#m AS D G# C#m AS D B A B G#m C#m F#m B E E7').split()
        assert len(chords)==48
        for i,(chord,phrase) in enumerate(zip(chords, SKY+FIRE+BOSS+LAST)):
            self.bar = i
            if i%8==0:
                print('bar',i+1,flush=True)
            self.transpose = 2 if i>=40 else 0
            phase = ('sky' if i<16 else 'fire' if i<32 else 'boss' if i<36 else
                     'build' if i<40 else 'final')
            end = {15:12,31:8,39:8,47:14}.get(i,16)
            self.rhythm(chord,phase,end)
            self.beat(phase,end)
            if phase=='boss':
                self.tune(phrase,.32,'answer',-12)
                self.tune(phrase,.126,'chip',0,.16,.68)
            elif phase=='final':
                self.tune(phrase,.289,'anthem')
                self.tune(HARMONIES[i-40],.151,'answer',pan=.36)
            elif phase=='fire':
                self.tune(phrase,.285,'solo')
            else:
                self.tune(phrase,.284,'lead')
            if i in (8,9,11,24,25,26,27):
                self.tune(phrase,.122,'answer',-12,-.14)
            if i in (0,16,32,40):
                self.drum('down',0,.243,16)
                if i:
                    self.drum('drop',0,.34)
            if i in (7,15,23,31,39):
                count = {7:16,15:28,23:16,31:24,39:48}[i]
                self.drum('up',end-count,.308,count)
            if i==15:
                self.play('chip',14,'G#4',.73,.13,-.33)
                self.play('chip',15,'B#4',.73,.14,.33)
            if i==31:
                self.drum('down',8,.20,8)
            if i==39:
                self.drum('up',11,.34,5)
            if i==47:
                self.drum('up',0,.22,16)

    def mix(self):
        n = self.n
        buses = self.buses
        side = self.duck[:,None]
        bass = buses['bass'] * side
        music = buses['rhythm'] * (.59+.41*side)
        lead = buses['lead'] * (.873+.127*side)
        arp = buses['arp'] * (.81+.19*side)
        kit = buses['kit']
        direct = (buses['kick'] + kit + buses['metal'] + music + lead + arp + bass + buses['fx'])
        send = (.20*music + .23*lead + .22*arp + .21*kit + .078*buses['metal'])
        # Dotted-eighth and quarter-note ping-pong, then a dark stereo room.
        for direction,delay in ((0,3),(1,4)):
            for j in range(1,4):
                d = delay*j*STEP
                source = (lead[:,1-direction]+.63*arp[:,1-direction])*(.196*.45**(j-1))
                y = np.roll(source,d)
                if not self.loop:
                    y[:d] = 0
                direct[:,direction] += y
                send[:,direction] += y*.22
        for j in range(2):
            rng = random_for('hall',j)
            t = clock(1.28)
            ir = noise(rng,t,70,-34,300,0,1400,0,4200,-5,11500,-21,17000,-42)
            ir *= exp(-t/.248)*clip((t-.029)/.012)
            ir *= .76 / np.sqrt(np.sum(ir**2))
            for k in (47,64,81,107):
                ir[round(SR*(k+rng.uniform(-4,4))/1000)] += .18
            block = 65536
            filt = np.fft.rfft(ir,2*block)
            tmp = np.zeros(n+2*block,dtype='f')
            for i in range(0,n,block):
                data = np.fft.rfft(send[i:i+block,j],2*block)
                tmp[i:i+2*block] += np.fft.irfft(data*filt,2*block)
            if self.loop:
                tmp[:block] += tmp[n:n+block]
            direct[:,j] += tmp[:n]
        for k,x in buses.items():
            print('%7s   rms %.3f   peak %.3f'%(k,np.mean(x*x)**.5,np.max(np.abs(x))))
        print('premaster rms %.3f'%(np.mean(direct**2)**.5))
        # Soft compression with a slow envelope for musical phrase dynamics.
        # Then a quick, smooth look-ahead limiter with release on ghost notes.
        levels = np.sqrt(np.mean(direct.reshape(-1,1200,2)**2,axis=(1,2)))
        levels = np.convolve(np.pad(levels,(9,3),mode='wrap' if self.loop else 'edge'),
                             np.ones(13)/13,'valid')
        gain = .55*(.35/np.maximum(.30,levels))**.54
        def smooth(g,step):
            return np.interp(np.arange(n,dtype='f'),
                    (np.arange(len(g))+.5)*step,g).astype('f')[:,None]
        direct *= smooth(gain,1200)
        peaks = np.max(np.abs(direct.reshape(-1,120,2)),axis=(1,2))
        pad = np.pad(peaks,(32,6),mode='wrap' if self.loop else 'edge')
        hold = np.maximum.reduce([pad[j:j+len(peaks)+4]*(1-.018*max(0,30-j))
                                  for j in range(35)])
        limiter = np.minimum(1,.935/np.maximum(.001,hold))
        gain = np.convolve(limiter,np.ones(5)*.2,'valid')
        direct *= smooth(gain,120)
        direct = .99*tanh(direct*1.14)
        if self.part=='win':
            direct[-2*SR:] *= np.linspace(1,0,2*SR,dtype='f')[:,None]**1.84
        if not self.loop:
            direct[:96] *= np.linspace(0,1,96,dtype='f')[:,None]
            direct[-192:] *= np.linspace(1,0,192,dtype='f')[:,None]
        return direct


def demake():
    """The same hook through a tiny four-voice imaginary handheld console."""
    # Mono pulse lead, pulse accompaniment, triangle, and clocked noise.
    song = np.zeros(18*SR)
    rng = random_for('handheld')

    def put(step,x):
        pos = round(step*STEP)
        song[pos:pos+len(x)] += x

    def pulse(step,n,length,vol,width=.25,drop=0):
        t = clock(length/8)
        trem = 1+.004*sin(2*pi*6*t)*clip((t-.07)/.09)
        fq = hz(note(n))*2**(-drop*t/t[-1]/12)
        p = np.cumsum(fq*trem)/SR
        wave = np.where(p%1<width,1,-1) - 2*width+1
        env = (.66+.34*exp(-t/.11))*edges(t,.0007,.004)
        put(step,vol*wave*np.round(15*env)/15)

    def bass(step,n,length,drop=0):
        t = clock(length/8)
        p = np.cumsum(hz(note(n))*2**(-drop*t/t[-1]/12))/SR
        x = 4*np.abs((p+.25)%1-.5)-1
        put(step,.33*np.round(7.5*x)/7.5*edges(t,.00065,.008))

    def dust(step,vol,divider,decay):
        t = clock(.103)
        bits = rng.choice([-1.,1.],len(t)//divider+1)
        put(step,vol*bits[np.arange(len(t))//divider]
            *np.round(15*exp(-t/decay))/15)

    for i, (line,chord) in enumerate(zip(SKY,'A B G#m C#m F#m B E E7'.split())):
        start = i*16
        j = 0
        for event in line.split():
            n,l = event.strip('~').split(':')
            l = int(l)
            if n!='-':
                pulse(start+j,n,l*.86,.198 if l>1 else .161,.25 if i<4 else .50)
            j += l
        root,*notes = HARMONY[chord]
        for j,off in enumerate([0,12,7,0,0,12,7,12]):
            bass(start+j*2,root+12+off,1.68)
        for j in range(16):
            if j in (4,12):
                dust(start+j,.227,8,.035)
            elif j in (0,8):
                dust(start+j,.183,17,.024)
            elif j%2==0:
                dust(start+j,.116,2,.013)
            elif i%2==1 and j>12:
                dust(start+j,.091,5,.011)
            if j%4==0:
                continue
            index = [0,1,3,2,0,1,3,1,0,2,3,2,0,1,3,4][j]
            n = notes[index]+(12 if i%2==1 and j>=13 else 0)
            pulse(start+j,n,.68,.095 if j%2==0 else .079,.125)
    # Contact at 16s. Fall down three octaves. Two tritone-separated bleeps.
    dust(128,.41,9,.087)
    pulse(128,'E6',.46,.21)
    pulse(128.5,'B5',.46,.21)
    pulse(129,'G5',3.85,.209,.5,33)
    for i,key in enumerate(('E4','C4','A3')):
        pulse(134+1.5*i,key,1.12,.19)
        bass(134+1.5*i,note(key)-12,1.13)
    pulse(139,'D#3',3.58,.163,.50,6)
    bass(139,'D#2',3.52,6)
    x = eq(song,40,-45,100,-8,160,0,660,0,1700,-1,4800,-5,7300,-24,13500,-48)
    x = tanh(x*.84)
    x *= edges(clock(18),.001,.013)
    return pair(x)


def build(piece):
    start = time.monotonic()
    print('Synthesizing',piece,flush=True)
    if piece=='old':
        x = demake()
    else:
        mixer = Mixer(piece)
        mixer.score()
        x = mixer.mix()
    print('master rms %.3f peak %.3f'%(np.mean(x*x)**.5,np.max(np.abs(x))))
    print('elapsed %.2fs'%(time.monotonic()-start),flush=True)
    with wave.open(str(OUT/(piece+'.wav')),'wb') as out:
        out.setparams((2,2,SR,len(x),'NONE',''))
        out.writeframes(np.rint(x*32767).astype('<i2').tobytes())


def encode(piece):
    import imageio_ffmpeg
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    dest = MP3/(piece+'.mp3')
    subprocess.run([ffmpeg,'-hide_banner','-loglevel','error','-y','-i',
                    str(OUT/(piece+'.wav')),'-codec:a','libmp3lame','-b:a','192k',
                    '-metadata','title=Skybreak / '+piece,str(dest)],check=True)
    print('Exported',dest)


if __name__=='__main__':
    cli = argparse.ArgumentParser()
    cli.add_argument('parts',nargs='*')
    cli.add_argument('--wav-only',action='store_true')
    cli.add_argument('--mp3-only',action='store_true')
    args = cli.parse_args()
    for part in args.parts or ['menu','run','win','old']:
        if not args.mp3_only:
            build(part)
        if not args.wav_only and part!='old':
            encode(part)

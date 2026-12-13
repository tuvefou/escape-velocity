"""Escape Velocity • Synthesized game sounds. Requires Python and NumPy only.

Run this script to regenerate sfx. All sources are oscillators, filtered
noise and short modal resonators. Levels target BGM gain 0.60 and SFX gain 1.
"""
from pathlib import Path
import wave
import zlib
import numpy as np

SR = 48000
TAU = 2*np.pi
OUT = Path(__file__).resolve().parent.parent / 'sfx'


def clip(x):
    return np.clip(x,0,1)


def curve(t,points):
    return np.interp(t,points[::2],points[1::2])


def edge(t,a=.001,r=.007):
    return clip(t/a)*clip((t[-1]-t)/r)


def phase(hz):
    return TAU*np.cumsum(hz)/SR


def freq(midi):
    return 440*2**((midi-69)/12)


class Cue:
    def __init__(self,name,length):
        self.name = name
        self.t = np.arange(round(length*SR))/SR
        self.y = np.zeros_like(self.t)
        self.rng = np.random.default_rng(zlib.crc32(name.encode()))

    def layer(self,x,delay=0):
        pos = round(delay*SR)
        n = min(len(x),len(self.y)-pos)
        if n>0:
            self.y[pos:pos+n] += x[:n]

    def tone(self,at,duration,vol,hz,env,index=0,ratio=2,attack=.001):
        """Small FM oscillator with piecewise pitch and amplitude trajectories."""
        t = self.t[:round(duration*SR)]
        p = phase(curve(t,hz) if type(hz)==tuple else np.full_like(t,hz))
        mod = index*np.sin(p*ratio)*np.exp(-t/(.22*duration))
        self.layer(vol*curve(t,env)*edge(t,attack)*np.sin(p+mod),at)

    def air(self,at,vol,lo,hi,env,grit=0):
        """Band-limited turbulence with an optional granular envelope."""
        t = self.t[:round(SR*env[-2])]
        f = np.fft.rfftfreq(len(t),1/SR)
        shape = 1/np.sqrt((1+(lo/(f+.1))**8)*(1+(f/hi)**10))
        x = np.fft.irfft(np.fft.rfft(self.rng.standard_normal(len(t)))*shape,n=len(t))
        if grit:
            dt = max(2,round(SR/grit))
            ix = np.arange(0,len(x)+dt,dt)
            x *= np.interp(np.arange(len(x)),ix,self.rng.uniform(.04,1.8,len(ix))**1.5)
        self.layer(vol*curve(t,env)*edge(t,.0005)*x/np.std(x),at)

    def ring(self,at,vol,hz,decay,partials):
        """Simulate short struck glass and metal modes."""
        for i,ratio in enumerate(partials):
            life = decay*self.rng.uniform(.84,1.24)/(1+.31*i)
            t = self.t[:round(SR*life*5)]
            x = np.sin(TAU*hz*ratio*t + self.rng.uniform(0,.24))
            self.layer(x*np.exp(-t/life)*edge(t,.0008)*vol/(1+.47*i),at)

    def pop(self,at,vol,freq=82):
        self.tone(at,.19,vol,(0,freq*4,.016,freq*1.4,.070,freq,.19,freq*.66),
                  (0,1,.035,.76,.11,.11,.19,0),.71,1.68)
        self.air(at,.28*vol,370,5900,(0,1,.012,.30,.042,0))

    def sparks(self,start,end,count,vol,hz=900):
        for at in sorted(self.rng.uniform(start,end,count)):
            energy = 1-.77*(at-start)/(end-start)
            f = hz*self.rng.uniform(.8,2.52)
            self.ring(at,energy*vol,f,self.rng.uniform(.014,.060),(1,1.436,2.718,3.88))
            self.air(at,energy*vol*.56,2400,9600,(0,1,.018,0))

    def tail(self,delays):
        dry = self.y.copy()
        for ms,gain in delays:
            self.layer(dry*gain,ms/1000)

    def finish(self,rms,maxpeak=.57):
        # Normalize the loudest 60 ms, preserving space between transients.
        width = SR*60//1000
        p = np.cumsum(np.r_[0,self.y**2])
        scale = rms/np.sqrt(np.max(p[width:]-p[:-width])/width)
        self.y = np.tanh(self.y*scale/maxpeak)*edge(self.t,.00075,.009)*maxpeak
        return self

    def save(self):
        with wave.open(str(OUT/(self.name+'.wav')),'wb') as fp:
            fp.setparams((1,2,SR,len(self.y),'NONE',''))
            fp.writeframes(np.round(self.y*32767).astype('<i2').tobytes())


def gems():
    # B6 chord. Each note is native to both keys of the score.
    for i,m in enumerate((71,75,78,80,83)):
        q = Cue('gem'+str(i),.245)
        f = freq(m)
        q.tone(0,.17,.78,(0,f*.87,.009,f,.17,f),(0,1,.025,.8,.092,.24,.17,0),.57,2.002)
        q.ring(.004,.52,f*2,.043,(1,1.501,2.002))
        q.tone(.028,.154,.34,f*2,(0,.92,.041,.80,.154,0),.34,3)
        q.air(0,.11,2800,9300,(0,1,.016,0))
        q.tail([(69,.13)])
        yield q.finish(.098-.0039*i,.31)


def movement():
    q = Cue('jump',.277)
    q.pop(0,.58,116)
    q.air(.003,.28,410,6800,(0,.3,.026,.96,.085,.45,.228,0),340)
    q.tone(0,.206,.89,(0,187,.019,322,.081,595,.151,731,.206,720),
           (0,.7,.043,1,.11,.67,.206,0),1.34,2.01)
    q.tone(.025,.143,.31,(0,608,.093,1350,.143,1450),(0,.54,.031,1,.143,0))
    q.tail([(53,.16)])
    yield q.finish(.152)

    q = Cue('jet',.493)
    q.pop(0,1.0,87)
    q.air(.005,.38,85,1420,(0,.72,.018,1,.145,.73,.44,0),290)
    q.air(0,.25,2200,9100,(0,1,.02,.41,.105,.81,.34,0),182)
    q.tone(.008,.27,.76,(0,212,.026,680,.079,897,.186,1220,.27,1340),
           (0,1,.06,.84,.159,.34,.27,0),1.26,2.49)
    q.tone(.015,.31,.66,(0,469,.031,135,.09,96,.31,58),(0,1,.116,.56,.31,0),1.2,1.5)
    q.tail([(31,.17),(78,.084)])
    yield q.finish(.202)

    q = Cue('slide',.474)
    q.pop(0,.31,125)
    q.tone(0,.19,.42,(0,584,.039,309,.115,157,.19,115),
           (0,.21,.027,1,.19,0),.79,1.49)
    q.air(0,.36,1050,7440,(0,.14,.036,.91,.11,.83,.235,.35,.441,0),328)
    q.air(0,.211,2300,8200,(0,.21,.028,.81,.169,.67,.398,0))
    q.air(.026,.28,180,1210,(0,.44,.071,.97,.21,.41,.42,0),195)
    q.sparks(.015,.271,6,.086,1220)
    yield q.finish(.112,.406)

    q = Cue('land',.166)
    q.pop(0,.87,101)
    q.air(.006,.4,207,2250,(0,.72,.029,.51,.094,0),430)
    q.pop(.042,.34,186)
    yield q.finish(.080,.311)

    q = Cue('dash',.486)
    q.pop(.003,.89,73)
    q.tone(0,.224,.63,(0,298,.032,1080,.059,1640,.101,811,.224,369),
           (0,.35,.037,.99,.074,.94,.186,.12,.224,0),.93,2.002)
    q.tone(0,.283,.55,(0,118,.042,536,.061,749,.151,91,.283,52),
           (0,1,.056,.91,.16,.58,.283,0),2.2,1.503)
    q.air(.005,.33,225,2010,(0,.51,.042,1.1,.114,.84,.302,.28,.47,0),440)
    q.air(.007,.22,2200,8900,(0,.31,.051,1.2,.098,.71,.234,.23,.359,0))
    q.tail([(29,.19),(70,.104)])
    yield q.finish(.207)


def combats():
    q = Cue('smash',.536)
    q.pop(0,1.28,60)
    q.air(.002,.67,307,4120,(0,1,.01,.82,.043,.24,.24,0),431)
    q.air(.021,.49,150,830,(0,.72,.053,.55,.14,.29,.411,0),106)
    q.ring(0,.38,604,.033,(1,1.37,2.29,3.02,4.39))
    q.sparks(.006,.287,21,.35)
    q.pop(.091,.42,98)
    q.tail([(39,.151),(88,.083)])
    yield q.finish(.279,.68)

    q = Cue('return',1.071)
    q.pop(0,.78,84)
    q.ring(0,.62,1220,.119,(1,1.499,2.01,3.05))
    q.air(0,.4,309,7200,(0,1,.022,.63,.11,0))
    q.tone(.012,.611,.45,(0,340,.078,780,.47,1262,.586,570,.611,242),
           (0,1,.147,.53,.34,.19,.57,.75,.611,0),1.18,1.98)
    q.air(.013,.35,178,2140,(0,.94,.085,.4,.43,.22,.585,1.1,.605,.30),279)
    q.pop(.620,1.29,69)
    q.ring(.620,.795,493,.099,(1,1.483,2.41,3.18,4.47,6.31,8.6))
    q.ring(.625,.68,191,.065,(1,2.381,4.12,5.39,9.13))
    q.air(.62,.54,430,7600,(0,1,.032,.49,.284,0),390)
    q.sparks(.623,.828,14,.31,2010)
    q.tail([(43,.115),(78,.08)])
    yield q.finish(.31,.66)

    q = Cue('beam',.279)
    q.pop(0,.62,108)
    q.tone(0,.231,.77,(0,1842,.02,978,.064,452,.214,96,.231,80),
           (0,1,.025,1,.118,.74,.231,0),2.9,1.23)
    q.tone(0,.208,.41,(0,2462,.017,1520,.068,770,.208,311),
           (0,.4,.02,.86,.095,.74,.208,0),1.27,1.501)
    q.air(0,.274,811,5400,(0,1,.043,.66,.21,0),370)
    q.tail([(21,.29),(39,.17)])
    yield q.finish(.177)

    q = Cue('warn',.375)
    for at in (0,.156):
        q.tone(at,.094,.71,(0,851,.012,979,.086,979,.094,853),
               (0,.9,.01,1,.078,.78,.094,0),.45,2.01)
        q.tone(at,.085,.267,489.4,(0,1,.079,.78,.085,0),.99,3)
    q.tail([(46,.124),(81,.065)])
    yield q.finish(.119,.37)

    q = Cue('blast',1.40)
    q.pop(.005,1.38,67)
    q.air(0,.59,52,5800,(0,1,.048,.54,.239,.13,.39,0),417)
    q.tone(0,1.23,.82,(0,226,.05,88,.156,63,.442,47,1.23,32),
           (0,.87,.145,1,.27,.7,.74,.46,1.23,0),1.54,1.73)
    q.tone(.087,.678,.31,(0,860,.09,1360,.19,619,.532,117,.678,65),
           (0,.67,.091,1,.422,.44,.678,0),3.76,1.41)
    q.air(0,.77,38,460,(0,.44,.05,1,.31,.87,.55,.51,.76,.43,1.38,0),170)
    q.air(.008,.48,258,2210,(0,.87,.09,.86,.17,.53,.32,.73,.62,.27,1.26,0),318)
    for at,vol in ((.18,.89),(.311,.78),(.55,.68),(.711,.53)):
        q.pop(at,vol,74)
        q.air(at,.48*vol,230,4990,(0,1,.03,.52,.146,0),375)
    q.sparks(.03,1.14,47,.37)
    q.tail([(59,.22),(99,.15),(139,.13),(216,.119)])
    yield q.finish(.312,.711)


def system():
    q = Cue('crash',1.242)
    q.pop(0,1,72)
    q.air(0,.56,179,4080,(0,1,.055,.41,.24,0),187)
    q.sparks(.01,.39,17,.27)
    q.tone(.023,.42,.645,(0,976,.047,1571,.13,821,.36,127,.42,73),
           (0,.47,.048,.81,.199,.71,.34,.38,.42,0),1.18,2.005)
    for j,n in enumerate([64,60,57,51]):
        at = .445+j*.119
        length = .105 if j<3 else .316
        q.tone(at,length,.52,(0,freq(n),length,freq(n if j<3 else 45)),
               (0,1,length*.68,.81,length,0),1.74,2)
    q.tail([(51,.15),(99,.099)])
    yield q.finish(.258,.629)

    q = Cue('enter',.94)
    q.pop(0,.89,68)
    q.air(0,.31,180,930,(0,.84,.14,.64,.265,.96,.51,.32,.92,0),118)
    q.air(.021,.28,1200,8800,(0,.16,.192,.38,.26,.93,.38,.47,.74,0))
    for j,n in enumerate((59,66,71,78,83)):
        f = freq(n)
        q.tone(.055*j,.4,.47-.038*j,(0,.84*f,.045,f,.40,f),
               (0,1,.11,.56,.4,0),1.32,1.999)
    q.tail([(76,.234),(141,.177),(274,.07)])
    yield q.finish(.184,.565)

    q = Cue('select',.164)
    q.pop(0,.33,208)
    q.tone(0,.056,.61,659.25,(0,1,.035,.56,.056,0),.87,2.01)
    q.tone(.043,.121,.59,987.77,(0,1,.02,.69,.121,0),.45,1.999)
    yield q.finish(.117,.389)

    q = Cue('start',.76)
    q.pop(0,.93,91)
    for i,m in enumerate([64,68,71,76,83,88]):
        q.ring(.048*i,.59-.03*i,freq(m),.097,(1,2,3.003))
    q.air(0,.188,318,4231,(0,.73,.12,.37,.22,.85,.62,0))
    q.tail([(112,.14),(169,.081)])
    yield q.finish(.19)


def all_cues():
    yield from gems()
    yield from movement()
    yield from combats()
    yield from system()


if __name__=='__main__':
    OUT.mkdir(parents=True,exist_ok=True)
    for sound in all_cues():
        print('%-9s %6.3fs   %6.2f dBFS peak' %
              (sound.name,len(sound.y)/SR,20*np.log10(np.max(np.abs(sound.y)))))
        sound.save()

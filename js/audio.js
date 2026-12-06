export class Sfx{
constructor(){this.c=null}
init(){if(this.c)return;const c=this.c=new(window.AudioContext||window.webkitAudioContext)();
const n=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.nb=n;
this.wind=this.noise(500,.0);this.eng=c.createOscillator();this.eng.type='sawtooth';this.eg=c.createGain();this.eg.gain.value=0;this.eng.connect(this.eg).connect(c.destination);this.eng.start()}
noise(f,g){const c=this.c,s=c.createBufferSource();s.buffer=this.nb;s.loop=true;const b=c.createBiquadFilter();b.type='bandpass';b.frequency.value=f;const gn=c.createGain();gn.gain.value=g;s.connect(b).connect(gn).connect(c.destination);s.start();return{b,gn}}
update(v,vm,on){if(!this.c)return;const t=this.c.currentTime,f=v/vm;this.wind.gn.gain.setTargetAtTime(on?.05+f*.25:.04,t,.2);this.wind.b.frequency.setTargetAtTime(400+f*1500,t,.2);
this.eng.frequency.setTargetAtTime(50+f*220,t,.1);this.eg.gain.setTargetAtTime(on?.04:0,t,.2)}
burst(f,d,g){if(!this.c)return;const c=this.c,s=c.createBufferSource();s.buffer=this.nb;const b=c.createBiquadFilter();b.frequency.value=f;const gn=c.createGain();gn.gain.setValueAtTime(g,c.currentTime);gn.gain.exponentialRampToValueAtTime(.001,c.currentTime+d);s.connect(b).connect(gn).connect(c.destination);s.start();s.stop(c.currentTime+d)}
crash(){this.burst(300,.5,.8)}pass(){this.burst(900,.35,.15)}
blip(f=660){if(!this.c)return;const c=this.c,o=c.createOscillator(),g=c.createGain();o.frequency.value=f;g.gain.setValueAtTime(.1,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.12);o.connect(g).connect(c.destination);o.start();o.stop(c.currentTime+.12)}}

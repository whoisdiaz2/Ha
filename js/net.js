// Cliente Socket.IO: carrega o script do próprio servidor e reconecta sozinho.
export class Net{
constructor(h){this.h=h;this.s=null;this.want=false}
load(base){return window.io?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=base+'/socket.io/socket.io.js';s.onload=ok;s.onerror=no;document.head.append(s)})}
async connect(url,hello){this.want=true;this.h.status('connecting');
try{await this.load(url)}catch{this.h.status('offline');if(this.want)setTimeout(()=>this.want&&this.connect(url,hello),2000);return}
if(!this.want||this.s)return;const s=this.s=window.io(url,{transports:['websocket','polling'],reconnection:true});
s.on('connect',()=>{this.h.status('online');s.emit('join',hello)});
s.on('disconnect',()=>this.h.status('offline'));s.on('connect_error',()=>this.h.status('offline'));
s.on('welcome',id=>this.h.msg({t:'welcome',id}));s.on('players',list=>this.h.msg({t:'players',list}));s.on('pos',p=>this.h.msg({t:'pos',p}))}
send(o){if(this.s&&this.s.connected)this.s.volatile.emit('s',o)}
close(){this.want=false;if(this.s){this.s.disconnect();this.s=null}}}


const c=document.querySelector('canvas'),g=c.getContext('2d'),msg=document.querySelector('main'),R=Math.random,{sin,cos,pow,min,max}=Math,arr=(n,f)=>Array.from({length:n},(_,i)=>f(i)),noise=()=>R()+R()+R()-1.5
function ease(x){x=max(0,min(1,x));return x*x*(3-2*x)}
let W,H,D,P,start
function resize(){W=innerWidth;H=innerHeight;D=min(devicePixelRatio,1.65);P=W/H<.9;c.width=W*D;c.height=H*D;c.style.width=W+'px';c.style.height=H+'px'}
onresize=resize;resize()
function texture(rgb,star){
let b=document.createElement('canvas');b.width=b.height=64;let h=b.getContext('2d'),f=h.createRadialGradient(32,32,0,32,32,32)
for(let [r,a] of [[0,1],[.12,.9],[.3,.35],[.6,.09],[1,0]])f.addColorStop(r,'rgba('+rgb+','+a+')')
h.fillStyle=f;h.fillRect(0,0,64,64)
if(star){h.fillStyle='#fff6eb';h.translate(32,32);for(let i=0;i<4;i++){h.rotate(Math.PI/2);h.beginPath();h.moveTo(-2,0);h.lineTo(0,32);h.lineTo(2,0);h.fill()}}
return b}
let pink=texture('255,110,165'),white=texture('255,237,221'),blue=texture('168,193,255'),spark=texture('255,190,205',1)
function dot(x,y,s,a,b=white,h=s){if(a<=0||s<=0)return;g.globalAlpha=min(1,a);g.drawImage(b,x-s/2,y-h/2,s,h)}
let sky=arr(850,i=>[R(),R(),R()*6,i%32?1+R()**4*5:9+R()*15]),floorDust=arr(2200,i=>[R()*6.28,i%3?R()**1.5*660:240+noise()*22,R()*5,R()])
let tree=[]
for(let k=0;k<9;k++){
let d=(k+1)/9
for(let j=0;j<32;j++){
let a=j*.19635+R()*.16,l=(.87+R()*.16)*d*332,v=noise()*26
for(let i=0;i<20+105*d;i++){
let u=R()**.62,r=l*u
tree.push([a+noise()*.21,r, d*676-(1-u)**2*(90+110*d)-u**7*22+noise()*28+v*u,R()**4*5+1.6,R(),0])
}}}
for(let i=0;i<6600;i++){let d=R()**.72;tree.push([d*30+noise()*.055,350*d+noise()*19,d*676+noise()*15,2+R()**3*7,R(),1])}
let hearts=arr(1150,()=>{let a=R()*6.283,r=(R()<.65?1:R()**.5)*3.3+noise()*.25;return [16*sin(a)**3*r,-r*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)),R()]})
const strokes=[
'M13 167 C28 231 99 45 204 8 Q156 17 134 107 L104 179 C170 132 206 2 296 10 C229 1 231 182 139 178 Q221 187 260 119 C308 69 350 118 252 139 C230 201 301 191 358 97 L308 178 Q355 114 394 96 C365 139 408 148 439 97 L388 178 Q429 120 474 96 C442 145 500 145 521 97 L480 158 C457 203 522 177 572 97 C505 202 479 262 414 250 C382 242 392 204 416 202 M516 180 Q570 174 609 118',
'M101 43 C94 89 169 68 164 26 C162 -35 9 58 14 140 C20 221 145 154 110 104 Q106 96 89 96 M230 11 L125 176 C185 83 252 71 211 124 L188 157 Q175 214 284 94 L232 176 Q273 118 317 94 C286 142 343 141 365 94 L326 155 Q303 216 405 108 M387 56 l1 2 M438 119 C460 85 393 85 406 121 C452 204 341 177 378 146 M380 145 Q344 184 408 176 Q469 165 514 67 L457 156 Q450 219 562 94 L512 176 C581 68 632 78 596 125 L567 176 C623 83 692 69 648 127 L627 166 Q622 205 696 124 C751 63 780 102 741 145 C683 207 655 168 722 102 Q763 80 757 122 L778 94 L739 153 Q719 215 818 111 M848 119 C872 88 802 83 819 124 C862 201 751 184 791 145 M791 145 Q755 189 828 174 Q866 163 893 115 M475 95 L534 95']
function makeInk(svg,n){
let w=n?900:616,h=n?187:260,b=document.createElement('canvas'),mask=document.createElement('canvas')
b.width=mask.width=w;b.height=mask.height=h
let pen=document.createElementNS('http://www.w3.org/2000/svg','path')
pen.setAttribute('d',strokes[n])
let len=pen.getTotalLength(),points=arr(Math.ceil(len),i=>pen.getPointAtLength(i))
let ctx=mask.getContext('2d'),path=new Path2D(svg.querySelector('path').getAttribute('d'))
ctx.scale(2,2);ctx.translate(3,3);ctx.fillStyle='#ffcd98';ctx.strokeStyle='#ffe4cb';ctx.lineWidth=1.45;ctx.fill(path);ctx.stroke(path)
let data=ctx.getImageData(0,0,w,h).data,buf=b.getContext('2d'),bins=points.map(()=>[]),glints=[]
let at=new Uint16Array(w*h),cost=new Float32Array(w*h).fill(1e6)
points.forEach(({x,y},i)=>{
for(let Y=max(0,Math.floor(y-17));Y<min(h,y+17);Y++)for(let X=max(0,Math.floor(x-17));X<min(w,x+17);X++){
let k=Y*w+X,d=(x-X)**2+(y-Y)**2
if(d<cost[k]){cost[k]=d;at[k]=i}
}})
for(let k=0;k<w*h;k++)if(data[k*4+3]>90){
let x=k%w,y=Math.floor(k/w),i=at[k]
if(cost[k]>500){let best=1e9;points.forEach((p,j)=>{let d=(p.x-x)**2+(p.y-y)**2;if(d<best){best=d;i=j}})}
bins[i].push([x,y,R()])
if(R()<.002)glints.push([x,y,i])
}
return function(v,t){
if(drawn===undefined)drawn=0;let count=Math.floor(points.length*v),rect=svg.getBoundingClientRect()
if(count<drawn){buf.clearRect(0,0,w,h);drawn=0}
while(drawn<count){
for(let [x,y,r] of bins[drawn++]){
buf.fillStyle=r<.22?'#dc916dd9':r<.48?'#ffd4a7':'#fff9e7'
buf.fillRect(x,y,1.12,1.12)
if(r>.95)buf.drawImage(white,x-4,y-4,8,8)
if(r<.039)buf.drawImage(pink,x+noise()*10-2,y+noise()*10-2,4,4)
}}
if(!count)return
g.save();g.setTransform(D,0,0,D,0,0);g.translate(rect.left,rect.top);g.scale(rect.width/w,rect.height/h);g.globalCompositeOperation='lighter';g.globalAlpha=1
g.drawImage(b,0,0)
for(let [x,y,i] of glints)if(i<count)dot(x,y,16+10*sin(i),(.5+.5*sin(i+t*3))**5,spark)
if(v<1){
let p=points[count],f=min(1,(1-v)*35)
dot(p.x,p.y,104,f*.73,pink);dot(p.x,p.y,39,f,spark)
for(let j=0;j<90;j++){
let a=points[max(0,count-1-j)],r=j*.23
dot(a.x+r*sin(j*25+t*3),a.y+r*cos(j*7+t*4)-r*.6,5,(1-j/90)*f,j%3?white:pink)
}}
g.restore()
}
var drawn
}
const writing=[...msg.querySelectorAll('svg')].map(makeInk)
function story(s){
const keys=[[0,0,.42],[1.85,1.26,1],[2.45,1.86,.73],[5.6,2.86,.32],[7.1,3.8,.65],[13.4,7.65,.47],[16.8,9,.43],[21,12.1,1]]
for(let j=1;j<keys.length;j++){
let [x,a,v]=keys[j-1],[y,b,w]=keys[j]
if(s<=y){let d=y-x,u=(s-x)/d;return a+(b-a)*ease(u)+d*u*(1-u)*(v*(1-u)-w*u)}
}
return s-8.9
}
function wishes(s){
if(s<2.3||s>6.85)return
let strength=ease((s-2.3)/.95)*(1-ease((s-5.75)/1.1))
for(let j=0;j<3;j++)for(let i=0;i<65;i++){
let v=(s-2.3-i*.006)/4.3,a=v*11+j*2.094,r=119-96*ease(v)
let x=r*cos(a),y=381-94*ease(v)+sin(a)*r*.24+sin(a*2)*7
let f=strength*(1-i/65)**2*(.64+.36*sin(a))
if(i===0){dot(x,y,32,f,pink);dot(x,y,13,f,spark)}
dot(x,y,3.8,f,j===1?pink:white)
}}
function gift(t){
if(t>=4.65)return
let flight=min(1,t/1.26),bounce=t-1.26
let lift=flight<1?330*(1-flight*flight):bounce<.39?22*4*(bounce/.39)*(1-bounce/.39):bounce<.57?4*sin((bounce-.39)*17.453):0
let magic=ease((t-1.6)/1.46),open=ease((t-2.87)/.88),fade=1-ease((t-3.41)/1.14)
let yaw=.09+1.27*ease((t-.4)/2.87)-.28*open,tilt=.43-.32*ease(t/1.82)+.23*ease((t-1.9)/1.1)-.16*open
g.save();g.translate(0,390)
dot(0,0,440,.43*fade,blue,95)
dot(0,0,310,fade*(.25+.7*magic),pink,65)
for(let j=0;j<2;j++){
let v=(bounce-j*.24)/1.25
if(v>=0&&v<1){g.globalAlpha=.74*(1-v)**2;g.strokeStyle='#ffe1bd';g.lineWidth=.9;g.beginPath();g.ellipse(0,0,48+v*190,10+v*38,0,0,Math.PI*2);g.stroke()}
}
g.globalCompositeOperation='source-over'
let shadow=g.createRadialGradient(0,0,0,0,0,88);shadow.addColorStop(0,'#020212');shadow.addColorStop(1,'#02021200')
g.save();g.scale(1,.29);g.globalAlpha=fade*Math.exp(-lift/95);g.fillStyle=shadow;g.fillRect(-90,-90,180,180);g.restore()
g.translate(0,-lift);g.rotate((1-flight)*-.25+.055*Math.exp(-max(0,bounce)*6)*sin(max(0,bounce)*16))
function project([x,y,z]){
let X=x*cos(yaw)+z*sin(yaw),Z=z*cos(yaw)-x*sin(yaw),p=525/(525-Z+y*tilt)
return [X*p,(y*cos(tilt)+Z*sin(tilt))*p]
}
function face(points,paint){
let xy=points.map(project)
g.beginPath();for(let [x,y] of xy)g.lineTo(x,y);g.closePath()
if(Array.isArray(paint)){
let [x,y]=xy[0],[u,v]=xy[1],f=g.createLinearGradient(x,y,u,v)
paint.forEach((color,i)=>f.addColorStop(i/(paint.length-1),color));g.fillStyle=f
}else g.fillStyle=paint
g.fill();g.strokeStyle='#fff1db88';g.lineWidth=.32;g.stroke()
}
let silk=['#781333','#d53859','#ffaf9a','#cb244d','#801134']
function box(w,a,b,lid){
for(let side of [-1,1]){
let wall=(x,y)=>side<0?[-w,y,x]:[x,y,w]
for(let [r,color] of [[w,side<0?['#71415c','#cb899a','#e8b7ae']:['#fff4de','#ffdacc','#cf8a92']],[7,silk]])
face([wall(-r,a),wall(r,a),wall(r,b),wall(-r,b)],color)
}
face([[-w,a,-w],[w,a,-w],[w,a,w],[-w,a,w]],lid?'#fff0d6':'#ffcf96')
if(lid)for(let s of [0,1])face([[-7,-w],[7,-w],[7,w],[-7,w]].map(([x,z])=>s?[z,a,x]:[x,a,z]),silk)
}
g.globalAlpha=fade;box(43,-57,0,false)
g.save();g.translate(62*open,-93*open);g.rotate(open*.68);g.globalAlpha=fade*(1-ease((t-3.23)/.65));box(46,-72,-53,true)
for(let side of [-1,1]){
let edge=(v,r)=>[side*(4+28*sin(v)**.79),-73-14*sin(v)-6*sin(2*v),r+5*cos(v)]
for(let j=0;j<36;j++){
let a=j*Math.PI/36,b=(j+1)*Math.PI/36
face([edge(a,-6),edge(a,6),edge(b,6),edge(b,-6)],silk)
}}
g.restore();g.globalCompositeOperation='lighter'
dot(0,-53,220,magic*fade*.79,pink,65)
dot(0,-57,126,magic*fade,white,6+open*88)
for(let i=0;i<320;i++){
let u=(i*.618+t*.56)%1,a=i*2.4+t*3+u*4,r=64*(1-u)+18*open
dot(r*cos(a),-53-u*(77+100*open)+r*.21*sin(a),i%15?3:11,magic*fade*sin(u*Math.PI),i%15?white:spark)
}
g.restore()
}
let flakes=arr(640,i=>[R(),R(),R(),R()*6.28])
function snowfall(t){
g.setTransform(D,0,0,D,0,0);g.globalCompositeOperation='source-over'
for(let [x,y,v,a] of flakes){
let size=.48+v**5*3.4,Y=(y*(H+30)+t*(16+v*v*65))%(H+30)-15,X=(x*(W+100)+t*(6+v*12)+sin(t*.78+a)*25)%(W+100)-50
if(v>.95)dot(X,Y,size*5,.57,blue)
else{g.globalAlpha=.26+v*.46;g.fillStyle='#eff7ff';g.beginPath();g.arc(X,Y,size*.73,0,6.29);g.fill()}
}}

const silk=arr(84,i=>[R(),R(),R()*6.28,.4+.6*R(),i%4])
function ribbons(t){
g.save();g.setTransform(D,0,0,D,0,0);g.globalCompositeOperation='source-over'
let n=min(84,Math.ceil(W/23))
for(let j=0;j<n;j++){
let [x,y,p,s,color]=silk[j],a=t*(1.3+s)+p
let Y=(y*(H+130)+t*(40+s*64))%(H+130)-65
let X=x*W+28*sin(a*.55)+15*sin(t*.62+p)
g.save();g.translate(X,Y);g.rotate(.49*sin(a)+.26*cos(p+t));g.scale(s,s)
let len=j%3===0?42:19
for(let k=0;k<len;k+=2){
let phase=a*1.8+k*.18
g.strokeStyle=cos(phase)>0?['#ffd899','#f69cae','#abcbff','#e3baff'][color]:['#b47b45','#ae506c','#718db9','#9968b1'][color]
g.globalAlpha=.38+.41*s
g.lineWidth=.55+3.3*Math.abs(cos(phase));g.beginPath()
g.moveTo(4*sin(phase),k);g.lineTo(4*sin(phase+.36),k+2.2);g.stroke()
}
g.restore()
}
g.restore()
}
const foreground=new Float32Array(6*tree.length)
const burst=arr(82,i=>[i*2.4,.52+R()*.48,R()*6.28,R()])
function fireworks(t){
if(t<2)return
g.save()
for(let j=0;j<3;j++){
let time=t-2-j*2.85;if(time<0)continue
let u=time%8.55;if(u>4.7)continue
let turn=Math.floor(time/8.55)*3+j,x=W*([.81,.14,.69,.24,.91,.1][turn%6]),y=H*(.16+.15*(.5+.5*sin(turn*8.11))),r=min(W,H)*(.105+.045*(1+cos(turn*7)))
let hue=[pink,blue,white][turn%3]
if(u<.72){
for(let i=0;i<18;i++){let v=1-u/.72+i*.016;dot(x-v*27,y+v*v*H*.5,7-i*.3,.77-i*.04,hue)}
continue}
let a=u-.72,fade=1-ease((a-.45)/1.9)
if(fade>0){
dot(x,y,r*2.3,.46*Math.exp(-a*4),hue)
for(let [angle,s,b,p] of burst){
let A=angle+turn
for(let i=0;i<7;i++){
let v=max(0,a-.027*i),l=r*s*(1-Math.exp(-v*2.55))
dot(x+l*cos(A),y+l*sin(A)+r*.1*v*v,(i?3:6)*(.6+p),fade*(.8+.2*sin(b+a*9))*(1-i/7),i?hue:p>.78?white:hue)
}}}
}
g.restore()
}
const veil=arr(2,(_,i)=>{
let b=document.createElement('canvas');b.width=b.height=1440
let h=b.getContext('2d');h.scale(2,2);h.translate(360,350);h.globalCompositeOperation='lighter'
for(let j=0;j<38000;j++){
let edge=j<14500,d=edge?Math.ceil(9*R()**.64)/9:R()**.61,r=(edge?.62+.38*R():Math.sqrt(R()))*d*315,a=6.283*R()
let x=r*cos(a)+noise()*8,y=d*676-350+r*sin(a)*.12+(edge?-(315*d-r)*.53:0)+noise()*20
let size=1.5+R()**3*5.6
h.globalAlpha=.19+R()*.55;h.drawImage(R()<.62?white:pink,x-size/2,y-size/2,size,size)
}
return b})
function dust(t,grow){
if(spread>=.99)return
g.save();g.beginPath();g.rect(-380,355-grow*735,760,750);g.clip()
veil.forEach((b,i)=>{let w=720+10*sin(t*.9+3*i);g.globalAlpha=(.78+.19*sin(t*1.6+3*i))*(1-spread)**4;g.drawImage(b,-w/2,-350,w,720)})
g.restore()
}
function jewel(k){
let b=document.createElement('canvas');b.width=b.height=180
let h=b.getContext('2d');h.scale(3,3);h.translate(30,30)
function shade(x,w,colors){let f=h.createLinearGradient(x,0,w,0);colors.forEach((v,i)=>f.addColorStop(i/(colors.length-1),v));return f}
let gold=shade(-18,18,['#79421b','#f7be57','#fffbd0','#e6ac47','#8c4216','#d49032','#fff2a0'])
function path(d,color){h.fillStyle=color;h.fill(new Path2D(d))}
function oval(x,y,w,r,col){h.fillStyle=col;h.beginPath();h.ellipse(x,y,w,r,0,0,7);h.fill()}
h.strokeStyle='#ffe4a7';h.lineWidth=1.5;h.beginPath();h.arc(0,-18,4,0,7);h.stroke()
if(k===0){
path('M-20 13 C-9 2 -17 -16 0 -16 C17 -16 9 2 20 13 Q0 21 -20 13',gold)
oval(0,13,20,4.5,gold);oval(0,14,18,3,'#542308');oval(0,16,4,4,gold)
path('M-15 6 Q0 10 15 6 L16 8 Q0 12 -16 8Z','#874611');path('M-14 5 Q0 8 14 5 Q0 10 -14 5','#fff3bb')
}else if(k===1){
path('M-18 -11H18V18H-18Z',shade(-18,18,['#891637','#e9495a','#a41c36','#540923']))
path('M-20 -13H20V-5H-20Z','#bf2843');path('M-20 -6H20V-4H-20Z M-4 -13H4V18H-4Z',gold)
path('M7 -5 L18 -8 V18 L7 18Z','#390c265e');path('M9 -13 H20 V-5 H9Z','#5b0a2870');path('M0 -12 C-28 -40 -24 -8 0 -12 C24 -8 28 -40 0 -12',gold)
}else{
let f=h.createRadialGradient(-7,-7,1,-2,0,20)
;[ ['#fff6f1','#ff7384','#b30937','#4a0624','#fd6880'],['#edffff','#72e5d6','#167e84','#062b42','#a4e4db'],['#fff','#fff7de','#d59b79','#7d4251','#ffe7ad'] ][k-2].forEach((v,i)=>f.addColorStop([0,.17,.56,.84,1][i],v))
oval(0,2,18,18,f);path('M-5 -18H5V-13H-5Z',gold)
path('M-15 5 Q-4 21 13 10 Q-2 25 -15 5','#ffe7d05c')
}
h.globalCompositeOperation='source-atop'
let wash=h.createLinearGradient(0,-20,0,20)
wash.addColorStop(0,'#fff6e884');wash.addColorStop(.5,'#f697ad22');wash.addColorStop(1,'#ffacc78a')
h.fillStyle=wash;h.fillRect(-26,-25,52,52)
for(let i=0;i<850;i++){let r=.16+R()**4*.86;oval(R()*44-22,R()*44-22,r,r,R()>.3?'#fff6e9a6':'#ffb1c8bd')}
oval(-7,-7,2,3,'#ffffffbf');return b
}
const gems=[0,1,2,3,4].map(jewel)
function garland(t){
for(let [x,y,k,s] of [[-27,-246,2,30],[46,-183,0,45],[-78,-126,3,38],[11,-99,4,35],[114,-64,2,39],[-146,-7,0,48],[171,23,3,39],[-198,113,2,45],[199,133,0,49],[-240,236,1,54],[243,238,2,42],[-123,285,4,46],[7,234,1,50],[126,309,3,40],[-64,155,0,46],[76,119,4,38]]){
let d=(y+350)/676,r=302*d,angle=Math.acos(max(-.98,min(.98,x/r)))+.26*(t-10)-.87*cameraFocus+(y%3===0?3.14:0)
let depth=sin(angle),f=ease((depth+.1)/.8)*ease((t-6.45)/1.55)*(1-spread)**3
if(!f)continue
let X=r*cos(angle),Y=y+depth*r*.107
s*=.68+.24*depth
g.save();g.translate(X,Y-22);g.rotate(.062*sin(t*1.55+x))
dot(0,22,s*1.8,.36*f,pink)
g.globalCompositeOperation='source-over';g.globalAlpha=.87*f
g.fillStyle='#ffe7beaa';g.fillRect(-.36,0,.72,16)
g.drawImage(gems[k],-s/2,22-s/2,s,s)
g.globalCompositeOperation='lighter'
dot(-s*.13,22-s*.12,s*.73,f*(.59+.31*sin(t*2.6+x)),spark)
dot(0,22+s*.22,s*.85,.44*f,pink)
g.restore()
}}
const el=id=>document.getElementById(id),full=el('full'),cam=el('cam'),hint=el('hint'),video=document.querySelector('video')
let show=false,lastFrame=0,stream,epoch=0,loader,lastScan=0
document.querySelector('nav').onclick=e=>e.stopPropagation()
const editor=el('editor'),note=el('note'),original=JSON.parse(el('dedication').textContent)
let lettering,layoutKey='',letter=original
const christmasWishes=[
  "愿圣诞树下最先被你拆开的那份礼物，恰好是你悄悄许过的愿。",
  "平安夜的第一声钟响，替我向你道一声平安。",
  "我在圣诞花环里藏了一小枝冬青，愿你开门就遇见欢喜。",
  "圣诞夜，愿你的窗上落满雪花，屋里坐满想见的人。",
  "愿圣诞老人轻一点敲门，别惊醒你正在做的美梦。",
  "把最甜的一块姜饼留给你，祝你的圣诞节从第一口就甜起来。",
  "愿你圣诞清晨醒来，枕边有惊喜，窗外有初雪。",
  "圣诞快乐！愿这棵小树的每一盏灯，都照亮你心里一个小小的愿望。",
  "平安夜，送你一颗系着红丝带的苹果，愿你一口咬下满满的平安。",
  "圣诞的雪花落在哪里，愿那里的你就被温柔抱住。",
  "愿你在圣诞集市转过街角，就听见最喜欢的那首歌。",
  "圣诞夜的壁炉噼啪作响，愿你和喜欢的人围坐到很晚。",
  "圣诞钟声越过山海，愿它到你身边时，正好赶上你微笑。",
  "平安夜，愿你把忙碌挂在门外，安心享用一顿烛光晚餐。",
  "愿你收到的圣诞卡上，写满那些平时不好意思说出口的偏爱。",
  "圣诞快乐！愿你还能像小时候那样，睡前偷偷看一眼床头的袜子。",
  "愿圣诞树顶那颗星，为你照亮回家过节的最后一段路。",
  "圣诞节到了，愿烤栗子的香气和朋友的笑声一起挤满小屋。",
  "我在圣诞邮局寄出一封信，邮票是雪花，落款是想你。",
  "愿你的圣诞礼物堆里，也有一份留给自己的小小奖励。",
  "圣诞夜，祝你有好听的唱片、暖和的毛毯和聊不完的天。",
  "愿圣诞彩灯亮起来的时候，你正站在想念已久的人身旁。",
  "平安夜，愿远方的牵挂都化成一句及时抵达的“我到家啦”。",
  "愿你圣诞节拍下的每一张照片，回看时都能听见笑声。",
  "圣诞快乐！这份祝福不用拆，点亮星星就能看见。",
  "把圣诞树上的金铃摇三下，第一声祝平安，第二声祝喜乐，第三声送你一个拥抱。",
  "愿你圣诞夜捧着的热可可，永远比窗外的雪多一层棉花糖。",
  "今年圣诞，愿你在熟悉的老街上遇到久别的朋友。",
  "平安夜的星光绕过云层，替我在你窗前点一盏小灯。",
  "愿你圣诞节醒来听见的第一句话，是心心念念的那个人说的“圣诞快乐”。",
  "圣诞快乐！隔着屏幕也要和你碰一碰装满苹果汁的杯子。",
  "愿我们老了以后，还能一起争论圣诞树上的星星有没有挂歪。",
  "这棵圣诞树上有个小秘密，每颗星星都代表一次想和你见面。",
  "今年圣诞，最想收到的礼物是一张和你一起笑到模糊的合照。",
  "愿你平安夜的归途，有一串串一闪一闪的彩灯陪你走。",
  "圣诞快乐！愿家里的长桌永远坐得下每一个赶回来过节的人。",
  "把圣诞晚餐最香的那一盘端到你面前，今天换你被好好照顾。",
  "圣诞夜，愿厨房飘出熟悉的香味，门口响起熟悉的脚步声。",
  "愿这一晚的圣诞歌唱得慢一点，让我们再多坐一会儿。",
  "平安夜想和你一起把灯关小，只留下圣诞树在角落里发光。",
  "愿圣诞花环上的每一枚松果，都替家里珍藏一段团聚的时光。",
  "圣诞快乐！愿你今年听到最多的铃声，是家人回来时按响的门铃。",
  "祝你圣诞节有一整天的闲暇，慢慢拆礼物，慢慢读卡片。",
  "圣诞夜的餐桌上，愿你喜欢的菜永远摆在伸手就够得到的地方。",
  "愿你圣诞节收到一条足够长的围巾，长到能把两个人一起裹住。",
  "如果圣诞老人问我想去哪儿，我会把雪橇的终点写成你身边。",
  "今年的圣诞树是我亲手点亮的，最亮的那盏灯写着你的名字。",
  "平安夜，愿我这句迟来的想念，赶得上零点的钟声。",
  "愿圣诞集市里那条挂满星灯的小路，够我们牵着手走很久。",
  "圣诞夜，想和你一人戴一只耳机，把同一首歌听到下雪。",
  "这次圣诞许愿，我偷偷多写了一行，愿你许的愿也成真。",
  "圣诞快乐！如果你抬头看见月亮，就当我们在同一盏灯下过节。",
  "我把拥抱装进圣诞礼盒，丝带一松，就会扑进你怀里。",
  "愿今年的圣诞初雪，落在我们并肩走过的那条街上。",
  "圣诞夜，愿你在万千灯火里，一眼就认出那个等你的人。",
  "圣诞快乐！我的愿望藏在槲寄生下，等你走近再轻声告诉你。",
  "想和你在圣诞树旁跳一支舞，踩到我的脚也没关系。",
  "愿每个圣诞节，我们都能给同一棵树添一件新的小挂饰。",
  "圣诞夜最动听的声音，是你隔着电话，跟着铃儿响叮当小声哼唱。",
  "圣诞快乐！这座城市的灯都亮了，我也想为你单独点亮一颗星。",
  "愿你平安夜做的梦里，有漫天飘雪，也有一双牵着你的手。",
  "圣诞老人若是迷了路，就让这片星光先替他把祝福送到。",
  "愿你的圣诞袜里，除了糖果，还藏着一张通往童话世界的车票。",
  "圣诞节，祝你抽到交换礼物里最想要的那一盒。",
  "据驯鹿可靠消息，你已入选圣诞快乐名单，排名和礼物数量一样靠前。",
  "圣诞快乐！今晚饼干归你，牛奶归我，给圣诞老人留个大大的笑脸。",
  "愿你的圣诞树足够结实，挂得住我送来的这么多好运。",
  "圣诞老人说烟囱太窄了，所以我把整片星空打包发给你。",
  "祝你圣诞节搭的姜饼屋不塌，堆的雪人笑起来像你。",
  "平安夜，祝你唱圣诞歌忘词时，身边刚好有人接得上。",
  "圣诞惊喜预告，今天每拆开一颗糖，都有理由再开心一次。",
  "圣诞快乐！请收下这份来自北极的特别许可，今晚可以多吃一块蛋糕。",
  "愿你圣诞节的毛衣口袋里，永远能摸到一颗拐杖糖。",
  "圣诞老人把快乐分成了好多小份，愿你从早到晚都能发现一份。",
  "今天是圣诞节，祝你一出门就遇到一只愿意合照的雪人。",
  "愿你的圣诞礼盒像俄罗斯套娃，拆完一个惊喜还有下一个。",
  "圣诞快乐！我托驯鹿给你加急送来的好心情，现在应该到了吧。",
  "平安夜，愿挂在门口的小铃铛，替你把所有坏心情都摇走。",
  "圣诞树旁给你留了一个位置，还有一杯刚好不烫嘴的热红茶。",
  "愿你圣诞夜剪下的第一朵纸雪花，展开来恰好是一颗心。",
  "圣诞快乐！愿你在教堂钟声停下之后，依然听得见心里的欢喜。",
  "把圣诞烛光分你一半，愿今晚的故事有个温柔的结尾。",
  "圣诞节的最后一分钟，也要郑重地再祝你一次，圣诞快乐！",
  "圣诞快乐！把今年最亮的一颗星，留给正在读信的你。",
  "给你寄一棵不会枯萎的圣诞树，想看星星时就打开它。",
  "如果圣诞有颜色，我猜是你笑起来时，眼睛里的那点光。",
  "平安夜，祝你心里惦记的人，也正惦记着你。",
  "祝你圣诞快乐，也祝你在没有节日的日子里一样快乐。",
  "圣诞快乐，老朋友。隔着再远的路，我也一直给你留着座位。",
  "平安夜最朴素的愿望，是家里每个人都好好的。",
  "圣诞快乐！记得给自己也留一份最喜欢的点心。",
  "今年的圣诞愿望很简单，家人平安，灯火常伴，笑声常在。",
  "圣诞树上有那么多盏灯，我只许了一个关于你的愿望。",
  "愿下一个圣诞，我们能在同一扇窗前看雪。",
  "想和你把每年的圣诞合照，慢慢攒成一本厚厚的相册。",
  "想念有了声音，大概就是平安夜里这一串轻轻的铃声。",
  "圣诞快乐。今天也有很多细小的瞬间，让我想起你。",
  "圣诞老人让我转告你，快乐已经发货，请注意查收！",
  "今年的圣诞袜记得选大号，好运可能有点装不下。",
  "圣诞树已点亮，烦恼请排队退场，快乐可以直接入座。"
]
const wordsField=el('words'),undoWish=el('undoWish')
let wishBag=[],savedDraft=null
function resetDraft(){
 savedDraft=null
 undoWish.hidden=true
}
wordsField.addEventListener('input',resetDraft)
undoWish.onclick=()=>{
 if(savedDraft!==null)wordsField.value=savedDraft
 resetDraft()
 wordsField.focus()
}
el('randomWish').onclick=()=>{
 if(savedDraft===null)savedDraft=wordsField.value
 undoWish.hidden=!savedDraft
 if(!wishBag.length){
  wishBag=christmasWishes.slice()
  for(let i=wishBag.length-1;i>0;i--){
   let j=Math.floor(R()*(i+1))
   ;[wishBag[i],wishBag[j]]=[wishBag[j],wishBag[i]]
  }
 }
 const last=wishBag.length-1
 if(last>0&&wishBag[last]===wordsField.value){
  ;[wishBag[0],wishBag[last]]=[wishBag[last],wishBag[0]]
 }
 wordsField.value=wishBag.pop()
 wordsField.scrollTop=0
}
editor.onclick=e=>e.stopPropagation()
el('closeLetter').onclick=()=>editor.close()
el('save').onclick=()=>{editor.showModal()}
el('compose').onsubmit=e=>{
e.preventDefault()
let entry={to:el('recipient').value.trim(),body:el('words').value.trim(),from:el('author').value.trim()}
for(let [key,id] of [['to','recipient'],['body','words'],['from','author']])if(!entry[key]){el(id).focus();return}
if(e.submitter===el('export')){
let copy=document.documentElement.cloneNode(true)
copy.querySelectorAll('script[src]').forEach(x=>x.remove())
copy.querySelector('#dedication').textContent=JSON.stringify(entry).replace(/</g,'\\u003c')

copy.querySelector('dialog').removeAttribute('open');copy.querySelector('#undoWish').hidden=true
copy.querySelectorAll('input,textarea').forEach(x=>{x.removeAttribute('value');x.removeAttribute('checked');x.textContent=''})
copy.querySelector('body').className=''
copy.querySelector('#note').removeAttribute('aria-label')
copy.querySelector('#note').removeAttribute('style')
copy.querySelector('main').removeAttribute('style')
copy.querySelector('#hint').textContent=''
copy.querySelector('#cam').disabled=false;copy.querySelector('#cam').textContent='开启手势'
copy.querySelector('#full').textContent='⛶ 全屏互动'
copy.querySelector('#save').textContent='把祝福送给别人'
let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['<!doctype html>',copy.outerHTML],{type:'text/html;charset=utf-8'}))
a.download='给'+entry.to.replace(/[\\/:*?"<>|]/g,'')+'的星夜圣诞.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
return
}
editor.close();if(show){leave();document.exitFullscreen?.().catch(()=>{})}
letter=entry;layoutKey='';start=performance.now()-24900
origin=spread=0;scattered=false;change=-100
el('save').textContent='继续编辑 · 下载贺卡'
}
function prepareLetter(){
let width=note.getBoundingClientRect().width
let size=min(width/15.8,H*.035),rows=[],lines=letter.body.split(/\n+/).filter(x=>x.trim())
let temp=document.createElement('canvas'),h=temp.getContext('2d')
let font='52px "Kaiti SC","STKaiti","KaiTi","Songti SC",serif'
h.font=font
const measure=c=>h.measureText(c).width+3
for(let line of lines){
let r='',w=0
for(let c of line){let adv=measure(c);if(w+adv>795){rows.push(r);w=0;r=''}r+=c;w+=adv}
if(r)rows.push(r)
}
if(rows.length>7){rows=[];let a=Array.from(letter.body.replace(/\s+/g,' '));while(a.length)rows.push(a.splice(0,14).join(''))}
rows.unshift('To  '+letter.to);rows.push('From  '+letter.from)
let lh=76;size=min(size,H*(P?.18:.42)/(rows.length*lh/52))
temp.width=875;temp.height=rows.length*lh+8
h.font=font;h.fillStyle='#ffe3be';h.strokeStyle='#ffce9e';h.lineWidth=.95
let marks=[]
rows.forEach((str,i)=>{
let w=Array.from(str).reduce((v,c)=>v+measure(c),0)
let x=i===rows.length-1?845-w:30,y=i*lh+57
for(let c of str){
let adv=measure(c)
h.fillText(c,x,y);h.strokeText(c,x,y)
marks.push({x,y,adv,pts:[]});x+=adv
}})
let pixels=h.getImageData(0,0,temp.width,temp.height).data
for(let m of marks){
let points=[]
for(let y=m.y-55;y<m.y+17;y++)for(let x=Math.floor(m.x);x<Math.floor(m.x+m.adv);x++){
let alpha=pixels[(y*875+x)*4+3]
if(alpha>30)points.push([x,y,alpha,R()])
}
let groups=new Map()
for(let pt of points){let id=Math.floor(pt[1]/5)*200+Math.floor(pt[0]/5);if(!groups.has(id))groups.set(id,[]);groups.get(id).push(pt)}
let X=m.x,Y=m.y-49
while(groups.size){
let best=Infinity,idx
for(let [id,pts] of groups){let [x,y]=pts[0],score=(x-X)**2+(y-Y)**2+.04*(y-m.y+50)**2+.025*(x-m.x)**2;if(score<best){best=score;idx=id}}
let pts=groups.get(idx);[X,Y]=pts[0];m.pts.push(...pts);groups.delete(idx)
}}
h.clearRect(0,0,temp.width,temp.height)
let scale=size/52
note.style.height=temp.height*scale+'px';note.setAttribute('aria-label',rows.join(' '))
let all=marks.flatMap(m=>m.pts),done=0,duration=min(14,marks.length*.16)
return (time)=>{
let count=Math.floor(all.length*min(1,max(0,(time-25)/duration)))
if(count<done){done=0;h.clearRect(0,0,temp.width,temp.height)}
if(!count)return
while(done<count){let [x,y,a,r]=all[done++];h.globalAlpha=a/255;h.fillStyle=r<.3?'#ffc69d':'#fff7e2';h.fillRect(x,y,1.35,1.35);if(r>.967)h.drawImage(white,x-4,y-4,8,8)}
let box=note.getBoundingClientRect()
g.save();g.setTransform(D,0,0,D,0,0);g.translate(box.left+(width-temp.width*scale)/2,box.top);g.scale(scale,scale);g.globalCompositeOperation='lighter';g.globalAlpha=1;g.drawImage(temp,0,0)
if(count<all.length){
let [x,y]=all[count];dot(x,y,92,.72,pink);dot(x,y,39,1,spark)
for(let j=1;j<40;j++){let [a,b]=all[max(0,count-j*2)];dot(a+sin(j*8+time*3)*j*.35,b-j*.38,6,1-j/40,white)}
}
g.restore()
}
}
function writeLetter(time){
if(show)return
let key=W+'x'+H
if(layoutKey!==key){layoutKey=key;lettering=prepareLetter()}
lettering(time)
}
function stopCam(){pose="";epoch++;stream?.getTracks().forEach(x=>x.stop());stream=null;video.srcObject=null;cam.textContent='开启手势';hint.textContent=''}
function leave(){show=false;document.body.className='';stopCam();cam.hidden=false;full.textContent='⛶ 全屏互动'}
document.onfullscreenchange=()=>{if(!document.fullscreenElement)leave()}
full.onclick=()=>{
if(show){leave();document.exitFullscreen?.().catch(()=>{});return}
show=true;document.body.className='show';full.textContent='退出全屏';cam.hidden=false
document.documentElement.requestFullscreen?.().catch(()=>{})
if(blocked)playMusic()
start=performance.now()-40500
if(!stream)hint.textContent='点击开启手势，或直接点击互动'
}
async function initModel(){
let bytes=id=>Uint8Array.from(atob(el(id).textContent),s=>s.charCodeAt(0)),url=(id,type='text/javascript')=>URL.createObjectURL(new Blob([bytes(id)],{type}))
let {HandLandmarker}=await import(url('lib'))
return HandLandmarker.createFromOptions({wasmLoaderPath:url('wasmjs'),wasmBinaryPath:url('wasm','application/wasm')},{baseOptions:{modelAssetBuffer:bytes('model')},runningMode:'VIDEO',numHands:1,minHandDetectionConfidence:.55,minTrackingConfidence:.55})
}
let cameraFocus=0;let pose='',since=0,seen=-1000,quality=1
function gesture(p,now){
let gap=now-seen
if(gap>190){pose='';}
if(!p)return
seen=now
let dist=(a,b)=>Math.hypot((p[a].x-p[b].x)*video.videoWidth,(p[a].y-p[b].y)*video.videoHeight)
let f=[8,12,16,20].map(i=>dist(i,0)/max(1,dist(i-2,0)))
let state=f.filter(v=>v>1.21).length>=3?'open':f.every(v=>v<1.12)?'closed':''

if(state!==pose){pose=state;since=now;return}
if(now-since>=72&&(pose==='open'||pose==='closed')&&scattered!==(pose==='open'))toggle()
}
async function detector(){
let local=async()=>{let model=await initModel();return async now=>model.detectForVideo(video,now).landmarks[0]}
if(!window.OffscreenCanvas||!window.Worker||!window.createImageBitmap)return local()
let worker,backup
try{
let src='let model;onmessage=async({data:d})=>{try{if(d.assets){let el=id=>({textContent:d.assets[id]});model=await ('+initModel.toString()+')();postMessage(true)}else{try{postMessage(model.detectForVideo(d.img,d.now).landmarks[0]||null)}finally{d.img.close()}}}catch(e){postMessage({error:String(e)})}}'
let url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}))
worker=new Worker(url);URL.revokeObjectURL(url)
function send(d,transfer=[]){return new Promise((resolve,reject)=>{
let timer=setTimeout(()=>reject(Error('timeout')),d.assets?9000:1500)
worker.onerror=e=>{clearTimeout(timer);reject(e)}
worker.onmessage=({data})=>{clearTimeout(timer);data?.error?reject(data.error):resolve(data)}
worker.postMessage(d,transfer)
})}
await send({assets:Object.fromEntries(['model','lib','wasm','wasmjs'].map(k=>[k,el(k).textContent]))})
return async now=>{
if(backup)return (await backup)(now)
try{let img=await createImageBitmap(video);return await send({img,now},[img])}
catch{worker.terminate();backup=local();return (await backup)(now)}
}
}catch{worker?.terminate();return local()}
}
cam.hidden=false
let pending=false
async function startCam(){
if(pending||stream)return
pending=true;cam.disabled=true
let id=++epoch;cam.textContent='关闭手势';hint.textContent='正在开启摄像头…'
try{
let s=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480},frameRate:{ideal:30}},audio:false})
pending=false;cam.disabled=false;if(id!==epoch){s.getTracks().forEach(x=>x.stop());return}
stream=s;video.srcObject=s;await video.play()
hint.textContent="正在加载手势识别…";let detect=await(loader??=detector());if(id!==epoch)return
hint.textContent='张手散开 · 握拳聚合'
let stamp=-1;async function scan(now){
if(id!==epoch)return
try{if(now-lastScan>32&&video.readyState>=2&&stamp!==video.currentTime){lastScan=now;stamp=video.currentTime;let hand=await detect(now);if(id!==epoch)return;gesture(hand,now)}
requestAnimationFrame(scan)}catch{if(id!==epoch)return;stopCam();hint.textContent='识别暂停，可点击'}
}requestAnimationFrame(scan)
}catch(e){pending=false;cam.disabled=false;if(id===epoch){console.error(e);loader=null;stopCam();hint.textContent='手势未开启 · '+e.name+' · 可继续点击'}}
}
cam.onclick=()=>cam.textContent==='关闭手势'?stopCam():startCam()
window.addEventListener('pagehide',stopCam)

let scattered=false,spread=0,origin=0,change=-100,duration=1,ready=false
function toggle(){
 if(!ready)return
 origin=spread;scattered=!scattered;change=performance.now()
 duration=scattered?740:880
}
function frame(now){
let phase=min(1,max(0,(now-change)/duration))
spread=origin+((scattered?1:0)-origin)*(scattered?1-(1-phase)**3:ease(phase))

start??=now;let real=(now-start)/1000,t=story(real),m=ease((t-9)/2.2),q=ease((t-10.3)/1.8)
g.setTransform(D,0,0,D,0,0);g.globalAlpha=1;g.globalCompositeOperation="source-over"
let night=g.createLinearGradient(0,0,0,H)
night.addColorStop(0,'#02040d');night.addColorStop(.77,'#0b1329');night.addColorStop(1,'#060919')
g.fillStyle=night;g.fillRect(0,0,W,H);g.globalCompositeOperation="lighter"
let focus=ease((real-12.85)/1.8)*(1-ease((real-14.9)/2.45)),arc=sin(Math.PI*ease((real-6.2)/7.35))
cameraFocus=focus;let pull=ease((t-3.06)/4.58),push=ease(t/3.29),follow=ease(t/1.65)
for(let [x,y,a,s] of sky)dot(x*W+sin(real*.3+a)*7+arc*s*2*sin(real*.89)+((1-push)*1.7+pull-1)*s*3,(y*(H+80)+real*(2+s*.65)+s*(pull-follow)*2+80)%(H+80)-40,s,.54+.38*sin(t*1.6+a),s>9?spark:blue)
fireworks(real-11.9);if(show)m=0;let z=show?min(W/805,H/1050):P?min(W/815,H/(1080+480*m)):min(H/1030,W/(900+510*m))
let near=min(W/355,H/380)*(1+.32*push+.36*ease((real-2.1)/2.55)*(1-ease((real-4.8)/2.2)))
let rest=H*(show?.57:.5-(P?.16:0)*m)
let ground=H*(.86-.19*follow+.03*push)+4*sin(max(0,t-1.26)*19)*Math.exp(-max(0,t-1.26)*6)
let base=ground+(rest+390*z-ground)*pull
z=1/((1-pull)/near+pull/z)
g.translate(W*(.5-(P?0:.223)*m)+min(W,H)*.045*sin(push*6.28)*(1-pull),base-390*z);g.translate(min(W,H)*.063*arc*sin(real*.89),H*.247*focus);g.scale(z*(1+.51*focus),z*(1+.51*focus))
ready=t>=8.2
c.style.cursor=ready?'pointer':'default'
let cx=W*(.5-(P?0:.223)*m),cy=H*(show?.57:.5-(P?.16:0)*m)
function particle(x,y,size,alpha,tex,b,flare=false){
 if(spread>0){
 let a=b*6283+t*.043+spread*.42,rad=.054+.64*Math.sqrt((b*379)%1)
 let fx=(W*(.5+rad*cos(a))-cx)/z,fy=(H*(.5+rad*sin(a))-cy)/z
 let f=spread+spread*(1-spread)*(.72*sin(b*731)+.21)
 x+=(fx-x)*f;y+=(fy-y)*f
 alpha*=1-spread*.46
 size*=1+spread*.26
 }
 dot(x,y,size,alpha,tex)
 if(flare)dot(x,y,14+19*sin(t*2+b*175)**6,alpha,spark)
}
if(scattered&&phase<.36)dot(0,0,300+phase*2700,.7*(1-phase/.36),pink)
let grow=ease((t-3.25)/4.6),rot=t*.26-2.55*(1-pull)-.87*focus,lit=ease(t/1.6)
dot(0,390,1260,.36*lit,pink,170)
for(let [a,r,s,b] of floorDust)dot(r*cos(a+rot*.35),390+r*.119*sin(a+rot*.35),s,lit*b*(.38+.42*push),b>.5?pink:white)
gift(t);wishes(real)
dot(0,327,420,ease((t-3)/.57)*(1-ease((t-3.65)/1.2)),pink)
if(t>3.23){
let sprout=.035+.965*ease((t-3.23)/2.94)
g.save();g.translate(0,326*(1-sprout));g.scale(sprout,sprout)
dust(t,grow);dot(0,80,1000,.14*grow*(1-spread),pink)
let dt=now-lastFrame
if(dt>0&&dt<120&&ready)quality=max(.36,min(1,quality+(dt>24?-.035:dt<18?.009:0)))
let boost=1/Math.sqrt(quality)
let nf=0;for(let row of tree){
if(row[6]===undefined)row[6]=R()
if(row[6]>quality)continue
let [a,r,y,s,b,rib]=row
let u=ease((grow-1+y/676+.095+.19*ease((t-7.35)/.85)-b*.065)*5.8)
if(!u)continue
let angle=a+rot+(1-u)*1.7,Z=sin(angle),X=r*cos(angle)+(1-u)*180*sin(80*b),Y=y-350+Z*r*.136+(1-u)*125*cos(70*b)
let alpha=u*(.58+.4*Z)*(.75+.25*sin(t*3+b*230))
if(Z>.5&&row[6]<quality*.26&&spread<.98){
foreground[nf++]=X;foreground[nf++]=Y;foreground[nf++]=s*(2-u)*1.38*boost;foreground[nf++]=alpha*(rib?1.52:1.35);foreground[nf++]=rib||b<.36?1:0;foreground[nf++]=b
continue}
particle(X,Y,s*(2-u)*1.38*boost,alpha*(rib?1.52:1.35),rib||b<.36?pink:white,b,b>.987)
}
garland(t)
for(let i=0;i<nf;i+=6){let b=foreground[i+5];particle(foreground[i],foreground[i+1],foreground[i+2],foreground[i+3],foreground[i+4]?pink:white,b,b>.987)}
for(let i=0;i<950;i++){
let d=1-grow+i*.00031;if(d>1)break
let a=d*30+rot,x=350*d*cos(a),y=d*676-350+48*d*sin(a),f=ease((t-3.24)/.45)*(1-ease((t-7.45)/.65))*(1-i/950)
dot(x,y,6,f)
if(!i){dot(x,y,195,f,pink);dot(x,y,65,f,spark);dot(x,y,450,f*.6,pink,12)}
}}
if(t>3.23)g.restore();let h=ease((t-7.38)/.95)*(1+.035*sin(t*3))
if(h){dot(0,-411,210,h*.34*(1-spread),pink);for(let [x,y,b] of hearts)particle(x*h,-411+y*h,4+b*5,h*(.65+.3*sin(t*3+b*30)),b>.8?white:pink,b)}
lastFrame=now;snowfall(real);ribbons(real);msg.style.opacity=1;msg.style.transform='translate(-50%,-50%)';writeLetter(real);writing[0](show?1:min(1,max(0,(real-18.3)/2.65)),real);writing[1](show?1:min(1,max(0,(real-21)/3.95)),real);
requestAnimationFrame(frame)}
requestAnimationFrame(frame)
function replay(){start=undefined}
const song=document.querySelector('audio'),button=document.querySelector('button')
let blocked=true
function playMusic(){
 song.play().then(()=>{blocked=false;button.textContent='Ⅱ';button.title='暂停音乐'}).catch(()=>{blocked=true;button.textContent='♫ 轻触开启音乐'})
}
button.onclick=e=>{e.stopPropagation();if(song.paused)playMusic();else{song.pause();button.textContent='♫ 播放音乐'}}
onclick=()=>{if(blocked)playMusic();toggle()}
onkeydown=e=>{if(editor.open)return;if(e.code==='Escape'&&show)leave();if(e.code==='Enter'&&e.target.tagName!=='BUTTON')start=performance.now()-40500;if(e.code==='KeyR'){scattered=false;origin=spread=0;change=-100;replay()}if(!e.repeat&&e.code==='Space'&&e.target.tagName!=="BUTTON"){e.preventDefault();onclick()}}
playMusic()

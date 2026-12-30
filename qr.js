// Local QR encoder: QR Model 2, version 5-L, byte mode, mask 0.
export function matrix(text){
const bytes=new TextEncoder().encode(text);if(bytes.length>106)throw Error('Einladungslink zu lang.');
const size=37,dataCount=108,eccCount=26;
let bits=[];const add=(v,n)=>{for(let i=n-1;i>=0;i--)bits.push((v>>>i)&1)};
add(4,4);add(bytes.length,8);for(let b of bytes)add(b,8);add(0,Math.min(4,dataCount*8-bits.length));while(bits.length%8)bits.push(0);let data=[];for(let i=0;i<bits.length;i+=8)data.push(bits.slice(i,i+8).reduce((a,b)=>a*2+b,0));for(let i=0;data.length<dataCount;i++)data.push(i%2?17:236);
function mul(x,y){let z=0;while(y){if(y&1)z^=x;y>>>=1;x<<=1;if(x&256)x^=285}return z}
let gen=[1],root=1;for(let i=0;i<eccCount;i++){let g=Array(gen.length+1).fill(0);gen.forEach((v,j)=>{g[j]^=v;g[j+1]^=mul(v,root)});gen=g;root=mul(root,2)}
let rem=[...data,...Array(eccCount).fill(0)];for(let i=0;i<data.length;i++){let v=rem[i];for(let j=0;j<gen.length;j++)rem[i+j]^=mul(v,gen[j])}const code=[...data,...rem.slice(dataCount)];
let m=Array.from({length:size},()=>Array(size).fill(false)),reserved=m.map(r=>r.slice());function set(x,y,v){if(x>=0&&y>=0&&x<size&&y<size){m[y][x]=!!v;reserved[y][x]=true}}
for(let i=0;i<size;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
for(const [x,y] of [[3,3],[size-4,3],[3,size-4]])for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){let d=Math.max(Math.abs(dx),Math.abs(dy));set(x+dx,y+dy,d!==2&&d!==4)}
for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(30+dx,30+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1);
let fmt=0x77c4;let bit=i=>(fmt>>>i)&1;
for(let i=0;i<=5;i++)set(8,i,bit(i));set(8,7,bit(6));set(8,8,bit(7));set(7,8,bit(8));for(let i=9;i<15;i++)set(14-i,8,bit(i));for(let i=0;i<8;i++)set(size-1-i,8,bit(i));for(let i=8;i<15;i++)set(8,size-15+i,bit(i));set(8,size-8,true);
let k=0;for(let right=size-1;right>=1;right-=2){if(right===6)right=5;for(let vert=0;vert<size;vert++){let y=((right+1)&2)===0?size-1-vert:vert;for(let j=0;j<2;j++){let x=right-j;if(!reserved[y][x]){let v=k<code.length*8?(code[k>>>3]>>>(7-(k&7)))&1:0;k++;m[y][x]=!!(v^Number((x+y)%2===0))}}}}return m
}
export function drawQR(canvas,text){const m=matrix(text),scale=8,quiet=4;canvas.width=canvas.height=(m.length+quiet*2)*scale;let ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#000';m.forEach((row,y)=>row.forEach((v,x)=>{if(v)ctx.fillRect((x+quiet)*scale,(y+quiet)*scale,scale,scale)}))}

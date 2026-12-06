// Extracts a 6-colour palette from each artwork (k-means on a 64x64 downscale via ffmpeg).
import {execFileSync} from 'node:child_process';import {readdirSync,writeFileSync} from 'node:fs';
const dir='public/art',out={};
for(const f of readdirSync(dir).filter(f=>f.endsWith('-s.webp'))){
 const slug=f.replace('-s.webp','');
 const buf=execFileSync('ffmpeg',['-loglevel','error','-i',`${dir}/${f}`,'-vf','scale=64:64','-f','rawvideo','-pix_fmt','rgb24','-']);
 const px=[];for(let i=0;i<buf.length;i+=3)px.push([buf[i],buf[i+1],buf[i+2]]);
 let c=[0,.2,.4,.6,.8,.99].map(q=>{const s=[...px].sort((a,b)=>(a[0]+a[1]+a[2])-(b[0]+b[1]+b[2]));return s[Math.floor(q*s.length)].slice()});
 let as=[];
 for(let it=0;it<14;it++){const sum=c.map(()=>[0,0,0,0]);as=px.map(p=>{let bi=0,bd=1e9;c.forEach((q,i)=>{const d=(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2;if(d<bd){bd=d;bi=i}});const s=sum[bi];s[0]+=p[0];s[1]+=p[1];s[2]+=p[2];s[3]++;return bi});c=c.map((q,i)=>sum[i][3]?sum[i].slice(0,3).map(v=>v/sum[i][3]):q)}
 const cnt=c.map((_,i)=>as.filter(a=>a===i).length);
 const hex=v=>'#'+v.map(x=>Math.round(x).toString(16).padStart(2,'0')).join('');
 out[slug]=c.map((q,i)=>({hex:hex(q),share:+(cnt[i]/px.length).toFixed(3)})).filter(s=>s.share>0.01).sort((a,b)=>b.share-a.share);
}
writeFileSync('src/palettes.json',JSON.stringify(out,null,1));console.log(Object.keys(out).length,'palettes',JSON.stringify(out.magnolias));

// 本项目小红书原稿 slim-folio.html 的同一套手写字与琉璃昙花，原作者说明保留如下。
// 昙花的外轮窄长、内轮较宽及淡黄色花药，形态参考《深圳植物志》昙花条目，中国植物志 iPlant https://www.iplant.cn/fsz/info/Epiphyllum%20oxypetalum
// 渐变用法参考 MDN contributors, CanvasRenderingContext2D.createLinearGradient https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/createLinearGradient
function glint(c,x,y,r){
 c.save();c.translate(x,y);c.scale(r,r);c.fillStyle='#fffeee';c.shadowColor='#ddfaff';c.shadowBlur=6;
 c.beginPath();c.moveTo(0,-1);for(let n=0;n<4;n++){c.quadraticCurveTo(.065,-.065,1,0);c.rotate(Math.PI/2)}c.fill();c.restore()
}
function queen(c,x,y,r,turn=0,light=false){
 c.save();c.translate(x,y);c.rotate(turn);c.scale(r,r*.9);
 const g=c.createRadialGradient(0,0,.03,0,0,1.3);
 g.addColorStop(0,light?'#487693ce':'#ebfcffb5');g.addColorStop(.54,light?'#659ab67b':'#95d4ff45');g.addColorStop(1,'#73bcff00');c.fillStyle=g;c.fillRect(-1.4,-1.4,2.8,2.8);
 for(let layer=0;layer<3;layer++){
  let num=[13,11,8][layer];
  for(let j=0;j<num;j++){
   c.save();c.rotate(j*Math.PI*2/num+layer*.93+.074*Math.sin(5*j));let l=[1.05,.82,.59][layer]*(1+.12*Math.sin(27*j+1));c.scale(l,l);
   const w=[.112,.235,.3][layer],curl=.09*Math.sin(j*19+layer);
   const a=c.createLinearGradient(-w,-.6,w,-.5);
   for(const [k,v] of [[0,'#eaffffda'],[.11,'#99cce9b3'],[.39,'#aecbff52'],[.48,'#ecffffda'],[.55,'#8bd2ef85'],[.78,'#f8dfff86'],[1,'#fffff8']])a.addColorStop(k,v);
   c.beginPath();c.moveTo(0,.01);c.bezierCurveTo(-w*.8,-.25,-w*1.6,-.62,curl,-1);c.bezierCurveTo(w*.44+curl,-.79,w*1.89,-.53,0,.01);c.fillStyle=a;c.fill();
   c.lineWidth=.014;c.strokeStyle=light?'#527d9ca0':'#efffffda';c.stroke();
   c.beginPath();c.moveTo(0,-.08);c.bezierCurveTo(.11,-.42,-.07,-.69,curl,-1);c.lineWidth=.01;c.strokeStyle='#fffffa';c.stroke();c.restore()
  }
 }
 c.lineWidth=.012;
 for(let j=0;j<25;j++){
  const t=j*2.39,d=.085+.2*(j%6)/5,xx=Math.sin(t)*d,yy=Math.cos(t)*d-.065;
  c.beginPath();c.moveTo(0,.06);c.quadraticCurveTo(.04,yy*.75,xx,yy);c.strokeStyle='#fff9de';c.stroke();
  c.beginPath();c.ellipse(xx,yy,.028,.016,t,0,7);c.fillStyle=j%3?'#ffc478':'#fffae1';c.fill()
 }
 glint(c,-.55,-.56,.23);glint(c,.6,.34,.15);glint(c,.25,-.73,.11);c.restore()
}
function lettering(c,n,ink,twig,cold,warm){
 const isDay=ink!=='#fffae5'&&ink!=='#fbf9ed';
 c.save();c.lineCap='round';c.lineJoin='round';
 function pen(x,y,h,k,u,v,a,b,w,f=.18,l=.05,col=ink){
  c.fillStyle=col;
  for(let i=0;i<=105;i++){
   const t=i/105,s=1-t,weight=w*(s*f+t*l+(1-(f+l)*.5)*Math.pow(Math.sin(Math.PI*t),.78));
   c.beginPath();c.ellipse(x*s*s*s+3*h*s*s*t+3*u*s*t*t+a*t*t*t,y*s*s*s+3*k*s*s*t+3*v*s*t*t+b*t*t*t,weight*.59,weight*.45,-.76,0,Math.PI*2);c.fill()
  }
 }
 function stem(x,y,h,k,u,v,a,b,w,col){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(h,k,u,v,a,b);c.stroke()
 }
 function leaf(x,y,angle,size,col){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(10,-10,28,-5);c.quadraticCurveTo(13,2,0,0);c.fill();c.restore()
 }
 stem(8,173,172,221,238,136,380,176,2.5,twig);
 stem(355,169,480,214,566,165,531,71,2.6,twig);
 stem(443,182,511,148,487,75,570,40,1.6,twig);
 stem(74,187,86,181,124,170,162,183,1.5,twig);
 [[61,183,-.72],[103,185,2.66],[169,181,.74],[211,174,-.85],[321,166,.8],[415,185,-.9],[475,179,1.1],[513,152,-.75],[534,122,-.3]].forEach(([a,b,k],j)=>leaf(a,b,k,1+j%3*.22,twig));
 queen(c,520,75,56,-.44,isDay);queen(c,108,186,26,.1,isDay);
 if(n)queen(c,455,180,22+Math.min(n,10)*1.45,.49,isDay);
 for(let j=0;j<Math.min(n,12);j++)glint(c,32+j*42,179+Math.sin(j*.72)*12,3+j%3*2);
 glint(c,447,34,8);glint(c,555,136,11);
 c.transform(.89,-.061,-.14,.99,28,44);
 // 心：从起笔向右放长，回钩压住下方的花枝
 pen(15,77,14,92,-4,112,4,94,12,.06,.36);
 pen(35,47,17,115,48,141,111,113,15,.21,.6);
 pen(111,113,103,114,105,93,106,81,8,.95,.03);
 pen(49,16,76,23,76,52,58,43,13,.1,.15);
 pen(91,49,108,52,129,71,113,81,14,.12,.4);
 // 上
 pen(176,12,190,15,175,97,177,118,15,.8,.39);
 pen(177,64,200,58,224,45,225,54,10,.21,.85);
 pen(114,128,157,120,207,110,249,117,11,.05,.22);
 // 生
 pen(277,27,269,51,255,71,236,87,12,.8,.05);
 pen(266,58,307,47,338,40,354,44,10,.16,.51);
 pen(302,15,317,31,304,91,306,124,15,.83,.3);
 pen(266,92,288,85,335,74,341,80,10,.11,.62);
 pen(235,134,294,121,333,119,374,123,12,.07,.29);
 // 花
 pen(367,57,415,47,458,36,509,40,11,.02,.15);
 pen(398,25,409,32,406,51,410,67,12,.63,.03);
 pen(465,11,458,29,451,51,436,67,13,.75,.03);
 pen(412,68,394,93,374,111,353,116,12,.84,.05);
 pen(389,96,391,100,390,136,384,146,11,.46,.13);
 pen(431,68,418,137,436,144,495,127,13,.53,.9);
 pen(495,127,490,124,492,108,493,97,9,.9,.03);
 pen(480,70,463,89,432,102,406,112,12,.82,.04);
 c.restore()
}

export { glint, lettering, queen }

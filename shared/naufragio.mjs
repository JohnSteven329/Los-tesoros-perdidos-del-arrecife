// Un costado de madera quebrado y su carga. El eje largo del barco es X.
import { TAU, add, mix, random, rings, tube, cuboid, ellipsoid, relief } from './geometria.mjs';

export function shipwreck(batch, ground, footprints) {
  const rand = random(732);
  const oak = batch('oak'), seam = batch('timber'), trim = batch('patina');
  const cord = batch('hemp'), iron = batch('iron'), copper = batch('copper');
  const rod = (g,a,b,w,s=7) => tube(g,[a,b],[w,w],s);
  const rope = (a,b,slack=.25,w=.022) => {
    const p=Array.from({length:13},(_,i)=>add(mix(a,b,i/12),[0,-slack*Math.sin(i*Math.PI/12),0]));
    tube(cord,p,p.map(()=>w),5);
  };
  // La proa se estrecha y sube. Las filas de tablones siguen las cuadernas.
  function hull(t,h,side) {
    const width=(.08+1.49*Math.sin(Math.pow(t,.72)*2.24))*(.41+.59*Math.sqrt(h));
    return [3.13+7.27*t+(1-h)*.95, -.36+h*(3.1+1.33*(1-t)**5+.58*t*t), -.62+side*width];
  }
  for(const side of [1,-1]){
    for(let row=0;row<10;row++) {
      const depth=(row===9||row===6)?.14:.085, h=row/10;
      const count=row<4?12:12-(row%3);
      for(let j=0;j<count;j++) {
        const x=j/12, end=(j+1)/12;
        if(side===1 && j>=8 && row>=7 && row+j>16) continue;
        const section=t=>[h,h+.096,h+.096,h].map((v,k)=>add(hull(t,v,side),[0,0,side*(k<2?depth:0)]));
        const g=row===9?trim:row===6?seam:oak;
        const value=(.60+.38*rand())*(.42+.72*h);
        rings(g,[section(x),section(end-.001)],{shade:()=>value});
        // Vetas de longitud, curvatura y tono variables sobre cada tabla.
        if(row!==9 && side===1) for(let m=0;m<3;m++){
          const v=h+.018+.029*m, mid=x+.015+rand()*.05;
          const at=(t,y)=>add(hull(t,y,side),[0,0,depth+.008]);
          seam.triangle(at(x+.003,v),at(mid,v+.008+rand()*.005),at(end-.004,v-.008),[0,0,1],value);
        }
      }
    }
    for(let j=1;j<=11;j++) {
      const rib=[.03,.33,.62,.99,j>7?1.18+rand()*.22:1.09].map(h=>hull(j/12,h,side));
      tube(seam,rib,rib.map(()=>.097),5);
    }
  }
  for(let j=0;j<5;j++){
    const p=hull(.22+j*.1,.73,1);
    const at=z=>add(p,[0,0,z]);
    rod(copper,at(.07),at(.19),.198,14);
    rod(iron,at(.19),at(.20),.149,14);
    rod(batch('glass'),at(.2),at(.209),.112,14);
  }
  // Bauprés, obenques y mástil inclinado con una vela que se deshilacha.
  const mast=[5.91,7.32,-.76], prow=hull(0,1.03,1);
  tube(seam,[[6.86,.42,-.49],mast],[.21,.105],9);
  rod(oak,[4.33,3.04,-.62],[2.54,4.28,-.61],.078);
  rod(seam,[4.42,5.39,-.71],[8.6,5.99,-.55],.086);
  rope(mast,prow,.37,.031);
  rope(mast,[9.8,3.1,.6],.31,.033);
  for(let i=0;i<=3;i++) rope(mast,hull(.43+i*.083,1,1),.035,.018);
  for(let i=0;i<11;i++) rope(mix(mast,hull(.43,1,1),.29+i*.06),mix(mast,hull(.68,1,1),.29+i*.06),.025,.013);
  const sail = (u,v) => {
    const tear=.26*Math.sin(21*u)+.1*Math.cos(53*u)+(u>.42&&u<.57?.68:0);
    return [4.75+3.32*u+.44*v,5.42+u*.49-v*(1.92-.37*u-tear),-.66+.48*Math.sin(v*2.75)+.18*u];
  };
  for(let i=0;i<16;i++) for(let j=0;j<4;j++){
    if((i===4||i===13)&&j>=2) continue;
    const u=i/16,v=j/4;
    batch('linen').quad(sail(u,v),sail(u+1/16,v),sail(u+1/16,v+.25),sail(u,v+.25),[0,0,1],.63+.16*(i%2)+.2*(1-v));
  }
  // Gallardete rojo de extremos partidos.
  relief(batch('pennant'),[[5.94,7.26],[6.64,7.38],[7.32,7.16],[6.98,6.96],[7.31,6.79],[6.53,6.95],[5.97,6.8]],-.72,.034);
  relief(batch('lip'),[[6.48,7.26],[6.54,7.15],[6.72,7.1],[6.54,7.07],[6.48,6.98],[6.43,7.07],[6.29,7.11],[6.43,7.15]],-.697,.01);

  // Ancla de hierro con pátina, argolla, cepo y dos uñas.
  const anchor=[4.12,ground(4.12,2.1)+.12,2.12];
  const A=(x,y)=>add(anchor,[.92*x-.32*y,.32*x+.92*y,-.15*y]);
  const loop=Array.from({length:17},(_,i)=>A(.19*Math.cos(i*TAU/16),1.51+.19*Math.sin(i*TAU/16)));
  tube(trim,loop,loop.map(()=>.052));
  rod(iron,A(0,-.07),A(0,1.36),.1);
  rod(trim,A(-.5,1.02),A(.5,1.02),.072);
  for(const side of [-1,1]){
    tube(trim,[A(0,0),A(.42*side,.14),A(.68*side,.55)],[.13,.085,.048]);
    tube(trim,[A(.59*side,.42),A(.73*side,.79)],[.16,.004],5);
  }
  rope(A(0,1.68),prow,.57,.038);
  function barrel(x,z,s){
    const y=ground(x,z)-.065;
    const radius=t=>s*(.34+.095*Math.sin(t*Math.PI));
    const rim=(t,extra=0)=>Array.from({length:14},(_,i)=>{
      const a=i*TAU/14;
      return [x+(radius(t)+extra)*Math.cos(a),y+1.21*t*s,z+(radius(t)+extra)*Math.sin(a)];
    });
    rings(oak,[0,.25,.5,.75,1].map(t=>rim(t)),{shade:(_,i)=>.47+.18*(i%3)});
    for(const t of [.08,.48,.86]) rings(iron,[rim(t,.022),rim(t+.075,.022)],{caps:false});
    footprints.push([x,z,.45*s,.45*s]);
  }
  function crate(x,z,s){
    const y=ground(x,z)-.04;
    cuboid(seam,[x,y+s*.47,z],[s*.94,s,s*.94]);
    for(let i=-2;i<=2;i++) {
      cuboid(oak,[x+i*s*.186,y+s*.49,z+s*.475],[s*.177,s*.9,.05]);
      cuboid(oak,[x+s*.475,y+s*.49,z+i*s*.186],[.05,s*.9,s*.177]);
    }
    for(const side of [-1,1]) {
      cuboid(seam,[x,y+(.49+.45*side)*s,z],[s*1.05,.14,s*1.05]);
      rod(seam,[x-.44*s,y+(.5-.4*side)*s,z+.51*s],[x+.44*s,y+(.5+.4*side)*s,z+.51*s],.075,4);
      rod(seam,[x+.51*s,y+(.5-.4*side)*s,z-.44*s],[x+.51*s,y+(.5+.4*side)*s,z+.44*s],.075,4);
    }
    footprints.push([x,z,s*.67,s*.67]);
  }
  crate(5.9,3.05,1.65);
  barrel(4.45,3.21,1.14);
  barrel(5.14,1.65,1.34);
  barrel(8.42,1.71,.86);
  // La llave se apoya en un resalte entre la caja y el casco. Acceso por estribor.
  cuboid(seam,[6.05,.22,1.51],[1.58,.45,1.5]);
  for(let i=0;i<5;i++) cuboid(oak,[6.22,2.05-i*.047,.97+i*.315],[2.28-i*.035,.148,.33]);
  cuboid(seam,[6.36,1.22,2.235],[1.93,1.3,.11]);
  cuboid(seam,[5.23,1.13,1.56],[.16,2.32,1.55]);
  for(let i=0;i<6;i++){
    const p=hull(.13+i*.1,.548,1);
    ellipsoid(copper,add(p,[0,0,.12]),[.055,.054,.047],6,3);
  }
  footprints.push([6.85,-.24,4.1,1.68]);
}

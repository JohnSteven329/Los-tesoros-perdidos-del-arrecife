import {TAU, add, times, tube, rings, cuboid, ellipsoid, relief} from './geometria.mjs';

// Las caras decoradas miran a +Z; el juego aplica las transformaciones a todo el grupo.
function disk(g,c,r,thickness,sectors=20) {
  tube(g,addDepth(c,-thickness/2,thickness/2),[r,r],sectors);
}
const addDepth=(c,a,b)=>[add(c,[0,0,a]),add(c,[0,0,b])];

function hoop(g,c,r,w,sectors=22) {
  const circle=(a,d)=>[c[0]+d*Math.cos(a),c[1]+d*Math.sin(a),c[2]];
  for(let i=0;i<sectors;i++) {
    const a=i*TAU/sectors, b=(i+1)*TAU/sectors;
    const outside=[Math.cos((a+b)/2),Math.sin((a+b)/2),0];
    const strip=(radius,z)=>[add(circle(a,radius),[0,0,z]),add(circle(b,radius),[0,0,z])];
    const [ao,bo]=strip(r+w/2,w/2),[ai,bi]=strip(r-w/2,w/2);
    const [co,do_]=strip(r+w/2,-w/2),[ci,di]=strip(r-w/2,-w/2);
    g.quad(ao,bo,bi,ai,[0,0,1]);g.quad(co,do_,di,ci,[0,0,-1]);
    g.quad(ao,bo,do_,co,outside);g.quad(ai,bi,di,ci,times(outside,-1));
  }
}

function compass(part) {
  hoop(part('gold'),[0,.35,0],.092,.036,14);
  disk(part('brass'),[0,0,0],.32,.105);disk(part('dial'),[0,0,.061],.285,.018);
  hoop(part('gold'),[0,0,.077],.293,.04);
  for(let i=0;i<16;i++) {
    const a=i*TAU/16;
    tube(part('gold'),[.218,.253].map(r=>[r*Math.cos(a),r*Math.sin(a),.077]),[.009,.012],4);
  }
  relief(part('ivory'),[[0,-.215],[-.056,0],[.018,.045],[.06,.005]],.092,.018);
  relief(part('red'),[[0,.236],[.057,0],[-.012,-.039],[-.057,.002]],.093,.018);
  disk(part('gold'),[0,0,.108],.034,.018,12);
  // Rosa de los vientos grabada en el reverso, visible durante el giro.
  hoop(part('gold'),[0,0,-.054],.273,.018);
  const rose=Array.from({length:16},(_,i)=>{
    const a=TAU*i/16, r=i%2?.066:i%4?.141:.227;
    return [r*Math.cos(a),r*Math.sin(a)];
  });
  relief(part('gold'),rose,-.055,.011);
}

function key(part) {
  hoop(part('gold'),[-.23,.16,0],.145,.082,16);
  tube(part('gold'),[[-.15,.062,0],[.28,-.33,0]],[.057,.058],8);
  for(const [x,y] of [[.13,-.195],[.235,-.286]]) {
    tube(part('gold'),[[x,y,0],[x+.095,y+.113,0]],[.039,.04],5);
  }
  tube(part('brass'),[[-.11,.076,0],[-.048,.002,0]],[.078,.074],8);
}

// El casco hueco deja a la vista las monedas al girar la tapa.
function chest(part, lid) {
  cuboid(part('wood'),[0,-.308,0],[.92,.054,.59]);
  for(const side of [-1,1]) {
    cuboid(part('wood'),[0,-.10,side*.266],[.92,.37,.058]);
    cuboid(part('wood'),[side*.432,-.10,0],[.056,.37,.48]);
    for(const y of [-.202,-.07]) {
      cuboid(part('teak'),[0,y,side*.295],[.92,.014,.005]);
    }
    cuboid(part('brass'),[0,.066,side*.281],[.946,.046,.05]);
    cuboid(part('brass'),[side*.448,.066,0],[.05,.046,.526]);
    cuboid(part('gold'),[side*.33,-.126,side*.301],[.073,.42,.014]);
    cuboid(part('gold'),[-side*.33,-.126,side*.301],[.073,.42,.014]);
    tube(part('brass'),[[side*.24-.1,.085,-.3],[side*.24+.1,.085,-.3]],[.034,.034],9);
  }
  cuboid(part('gold'),[0,.008,.32],[.145,.155,.042]);
  disk(part('wood'),[0,.022,.345],.024,.008,10);
  cuboid(part('wood'),[0,-.005,.345],[.022,.036,.008]);
  for(const x of [-.418,.418]) for(const y of [-.265,-.02]) disk(part('brass'),[x,y,.30],.022,.016,8);

  // Coordenadas respecto de la bisagra posterior, con el eje de giro paralelo a X.
  function arch(g,x0,x1,extra=0) {
    const profile=Array.from({length:11},(_,i)=>{
      const a=i*Math.PI/10;
      return [(.272+extra)*Math.sin(a),.3+(.3+extra)*Math.cos(a)];
    });
    for(let i=1;i<profile.length;i++) {
      const [y,z]=profile[i-1], [y2,z2]=profile[i];
      g.quad([x0,y,z],[x1,y,z],[x1,y2,z2],[x0,y2,z2],[0,y,z-.3]);
      for(const x of [x0,x1])
        g.triangle([x,0,.3],[x,y,z],[x,y2,z2],[x===x0?-1:1,0,0]);
    }
  }
  arch(lid('teak'),-.469,.469);
  for(const x of [-.33,.33]) arch(lid('gold'),x-.04,x+.04,.013);
  cuboid(lid('wood'),[0,0,.3],[.928,.014,.588]);
  // El latón y el panel interior sobresalen de la madera para separar las caras.
  cuboid(lid('brass'),[0,0,.3],[.867,.035,.54]);
  cuboid(lid('teak'),[0,-.006,.3],[.791,.041,.46]);
  cuboid(lid('gold'),[0,.037,.606],[.07,.095,.029]);

  // Monedas apiladas y una gema central, todas bajo el perfil de la tapa.
  cuboid(part('brass'),[0,-.047,0],[.805,.088,.452]);
  for(let i=-2;i<=2;i++) for(let j=-1;j<=1;j++) {
    const n=2+Math.round(2*(1+Math.cos(3*i+4*j)));
    for(let k=0;k<n;k++){
      const x=.151*i+.017*Math.sin(4*j+k), z=.134*j+.013*Math.cos(k+i);
      tube(part(k%2?'gold':'amber'),[[x,k*.018,z],[x,k*.018+.017,z]],[.070,.070],10);
    }
  }
  ellipsoid(part('aqua'),[.09,.113,-.052],[.092,.081,.073],7,4);
  ellipsoid(part('pink'),[-.13,.072,.075],[.081,.071,.055],6,4);
}

// Ambas valvas comparten el punto de apoyo. La de arriba gira sobre su propio origen.
function pearl(part, valve) {
  for(const upper of [false,true]) {
    const base=upper?[0,0,0]:[0,-.16,-.20];
    const shell=(i,t)=>{
      const a=-1.32+2.64*i/24, r=(.58+.023*Math.cos(i*Math.PI))*t;
      const y=(upper?.10:-.066)*Math.sin(Math.PI*t)-.036*t*(upper?0:1);
      return add(base,[r*Math.sin(a),y,r*Math.cos(a)]);
    };
    for(let i=0;i<24;i++) for(let band=0;band<4;band++) {
      const a=shell(i,band/4), b=shell(i+1,band/4), c=shell(i+1,(band+1)/4), d=shell(i,(band+1)/4);
      const g=(upper?valve:part)(i%4<2?'shell':'shellLight');
      g.quad(a,b,c,d,[0,upper?-1:1,0]);
    }
  }
  ellipsoid(part('pearl'),[0,.025,.076],[.178,.182,.178],16,10);
}

function coin(part) {
  disk(part('gold'),[0,0,0],.285,.075,26);
  for(const side of [-1,1]) {
    hoop(part('brass'),[0,0,side*.042],.241,.017,24);
    const star=Array.from({length:8},(_,i)=>{
      const a=i*TAU/8,r=i%2?.066:.175;
      return [r*Math.cos(a),r*Math.sin(a)];
    });
    relief(part('brass'),star,side*.043,.01);
  }
}

export function makeTreasure(id,group,batch) {
  const part=mat=>batch(mat,id);
  if(id==='chest') {
    group('tapa','lid',[0,.085,-.30],{parent:id});
    chest(part,mat=>batch(mat,'tapa'));
  } else if(id==='pearl') {
    group('valva','valve',[0,-.16,-.20],{parent:id,rotation:[-1.54,0,0]});
    pearl(part,mat=>batch(mat,'valva'));
  } else {
    const make={compass,key,coin};
    make[id](part);
  }
}

export {makeFauna} from './fauna.mjs';

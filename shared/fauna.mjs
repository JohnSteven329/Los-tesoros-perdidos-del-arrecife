// Cada especie comparte mallas entre individuos. Las articulaciones sí son independientes.
import {Geometry, TAU, add, ellipsoid, rings, relief, rounded, tube} from './geometria.mjs';

function fish(part, tail, fin, species) {
  const clown=species==='clown', gold=species==='butterfly', sardine=species==='sardine';
  const body=clown?'tangerine':gold?'sun':sardine?'aqua':'lagoon';
  const marks=clown?'ivory':gold?'ink':sardine?'ivory':'aqua';
  const height=clown?.31:sardine?.23:.45;
  const slices=[[-.71,.09],[-.46,.61],[-.37,.76],[-.27,.86],[-.08,1.0],[.04,.99],[.15,.94],[.3,.83],[.40,.71],[.50,.55],[.64,.18],[.69,.055]];
  const skin=slices.map(([x,r])=>Array.from({length:sardine?8:12},(_,i)=>{
    const a=i*TAU/(sardine?8:12);
    return [x,height*r*Math.cos(a),.215*r*Math.sin(a)];
  }));
  const stripes=clown?[2,5,8]:gold?[2,8]:[3];
  for(let j=0;j<skin.length-1;j++)
    rings(part(stripes.includes(j)?marks:body),[skin[j],skin[j+1]],{caps:false});

  const fins=clown?'apricot':'sun';
  // El origen de la cola coincide con la zona más fina del cuerpo.
  relief(tail(fins),[[.053,.034],[-.39,.291],[-.29,.014],[-.37,-.246],[.053,-.059]],0,.066);
  relief(tail(body),[[.04,.03],[-.293,.186],[-.225,-.002],[-.29,-.15],[.04,-.04]],0,.072);
  relief(part(body),[[-.52,.10],[-.38,height*1.26],[-.09,height*1.4],[.21,height*.78]],0,.055);
  relief(part(fins),[[-.44,-.12],[-.46,-height*1.26],[.10,-height*.83]],0,.044);
  relief(fin(fins),[[-.112,0],[.038,.015],[-.202,-.183],[-.313,-.149]],0,.03);
  for(const side of [-1,1]) {
    ellipsoid(part('ivory'),[.397,.085,side*.143],[.080,.081,.042],9,5);
    ellipsoid(part('ink'),[.41,.089,side*.176],[.049,.052,.029],9,5);
    ellipsoid(part('ivory'),[.43,.112,side*.201],[.014,.014,.008],6,4);
  }
}

function makeFish(group,scene) {
  const templates=new Map();
  function swimmer(id,species,center,size,phase,parent) {
    if(!templates.has(species)) {
      const parts={body:{},tail:{},fin:{}};
      const material=part=>name=>part[name]??=new Geometry();
      fish(material(parts.body),material(parts.tail),material(parts.fin),species);
      for(const [key,materials] of Object.entries(parts))
        for(const [mat,g] of Object.entries(materials)) scene.meshes[species+'_'+key+'_'+mat]=g.data;
      templates.set(species,parts);
    }
    function attach(joint,key) {
      for(const material of Object.keys(templates.get(species)[key]))
        scene.nodes.push({mesh:species+'_'+key+'_'+material,material,group:joint,position:[0,0,0]});
    }
    group(id,parent?'schoolFish':'fish',center,{phase,scale:[size,size,size],parent});
    attach(id,'body');
    const rate=parent?1.53:1/Math.sqrt(size);
    group(id+'Cola','tail',[-.65,0,0],{parent:id,phase,rate});
    attach(id+'Cola','tail');
    for(const side of [-1,1]) {
      const name=id+'Aleta'+side;
      group(name,'fin',[.096,-.014,side*.186],{parent:id,phase,rate,side});
      attach(name,'fin');
    }
  }
  for(const [id,species,x,y,z,size,phase] of [
    ['pez1','clown',-1.85,3.12,4.92,1.02,-.37],['pez2','tang',1.86,4.32,1.55,1.09,2.49],
    ['pez3','butterfly',-2.05,4.84,-1.39,.92,3.48],['pez4','clown',-.58,3.57,-2.61,.59,5.42]
  ]) swimmer(id,species,[x,y,z],size,phase);
  // La trayectoria de un líder común mueve todo el banco. Cada pez usa un desfase local.
  group('banco','fish',[-2.6,4.4,-4.6],{phase:-.33,range:.46});
  const formation=[[.81,.03,.07],[.18,.24,-.38],[.12,-.17,.39],[-.44,.00,-.1],[-.96,-.26,.41],[-1.1,.29,-.46]];
  formation.forEach((offset,i)=>swimmer('alevin'+i,'sardine',offset,.32+.035*(i%3),rounded(1.75*i),'banco'));
}

// Por cada pata se precalculan ángulos de apoyo sobre el perfil real de la arena.
// La ley del coseno da el giro de la rodilla en el plano XY, medido desde el muslo.
function legPoses(side,reach,z,ground,positions,centerZ) {
  const hip=[], knee=[];
  const a=.235, b=.346;
  for(const x of positions) {
    const rise=ground(x+side*(.225+reach),z)-ground(x,centerZ)-.215;
    const cosine=(reach*reach+rise*rise-a*a-b*b)/(2*a*b);
    const angle=-Math.acos(Math.max(-1,Math.min(1,cosine)));
    hip.push(rounded(side*(Math.atan2(rise,reach)-Math.atan2(b*Math.sin(angle),a+b*Math.cos(angle)))));
    knee.push(rounded(side*angle));
  }
  return {hip,knee,a,b};
}

function makeCrab(group,batch,ground) {
  const x=-.7,z=5.2,range=1;
  const positions=Array.from({length:13},(_,i)=>x+(i/6-1)*range);
  group('cangrejo','crab',[x,0,z],{range,poses:positions.map(px=>rounded(ground(px,z)+.245))});
  const part=mat=>batch(mat,'cangrejo');
  ellipsoid(part('rust'),[0,0,0],[.335,.145,.255],13,7);
  ellipsoid(part('peach'),[0,-.055,.012],[.294,.10,.244],12,6);
  tube(part('inside'),[[-.064,0,.246],[0,-.022,.254],[.064,0,.246]],[.008,.012,.008],6);
  for(const side of [-1,1]){
    for(const [x,y] of [[.213,.108],[.155,.128],[.098,.141]])
      ellipsoid(part('apricot'),[side*x,y,-.027],[.022,.012,.027],6,3);
    const eye=[side*.106,.187,.153];
    tube(part('rust'),[[side*.098,.035,.13],eye],[.038,.027],7);
    ellipsoid(part('ivory'),eye,[.063,.066,.054],9,6);
    ellipsoid(part('ink'),add(eye,[0,.003,.04]),[.04,.041,.027],8,5);
    ellipsoid(part('ivory'),add(eye,[.013,.017,.061]),[.011,.013,.011],6,4);

    // Cada par alterna el apoyo. Los segmentos parten del extremo de la pieza anterior.
    for(let i=0;i<4;i++) {
      const id='pata'+side+'_'+i, offset=.091*i-.149;
      const reach=(i===0||i===3)?.33:.393;
      const dz=(i-1.5)*.076;
      const {hip,knee,a,b}=legPoses(side,reach,z+offset+dz,ground,positions,z);
      const phase=(i+(side===1?1:0))%2*Math.PI;
      group(id,'leg',[side*.225,-.026,offset],{parent:'cangrejo',poses:hip,side,phase});
      tube(batch('red',id),[[0,0,0],[side*a,0,dz*.6]],[.044,.031],6);
      ellipsoid(batch('apricot',id),[side*a,0,dz*.6],[.038,.038,.038],6,4);
      const shin=id+'Rodilla';
      group(shin,'knee',[side*a,0,dz*.6],{parent:id,poses:knee,side,phase});
      tube(batch('rust',shin),[[0,0,0],[side*b*.67,.028,dz*.32],[side*b,0,dz*.4]],[.034,.026,.007],6);
    }
    const claw='pinza'+side, pincer=claw+'Dedo';
    group(claw,'claw',[side*.198,.033,.15],{parent:'cangrejo',side});
    tube(batch('red',claw),[[0,0,0],[side*.222,-.016,.085],[side*.193,.115,.164]],[.049,.056,.046],7);
    ellipsoid(batch('rust',claw),[side*.185,.123,.157],[.107,.086,.07],10,6);
    tube(batch('peach',claw),[[side*.18,.111,.157],[side*.072,.112,.172],[side*.02,.138,.176]],[.053,.038,.008],7);
    group(pincer,'pincer',[side*.147,.16,.166],{parent:claw,side});
    tube(batch('rust',pincer),[[0,0,0],[-side*.081,.031,0],[-side*.139,-.008,.011]],[.045,.035,.009],7);
  }
}

export function makeFauna(group,batch,ground,scene) {
  makeFish(group,scene);
  makeCrab(group,batch,ground);
  // Las chispas y el aire nunca escriben un ID en la pasada de selección.
  scene.materials.sparkle={color:'#fff0a6',emissive:'#ffd33c',roughness:.15};
  const stars=new Geometry(), air=new Geometry(), shine=new Geometry();
  for(const [p,s] of [[[.06,.1,0],.045],[[-.12,-.13,.03],.026],[[.117,.26,-.085],.03]])
    ellipsoid(stars,p,[s,s*1.79,s],5,2);
  for(const [p,s] of [[[-.07,.03,-.092],.061],[[.02,-.172,.082],.035]]) {
    ellipsoid(air,p,[s,s,s],8,4);
    ellipsoid(shine,add(p,[-.3*s,.55*s,.65*s]),[.19*s,.16*s,.14*s],5,4);
  }
  const meshes={sparkle:stars,bubble:air,glint:shine};
  for(const [mat,g] of Object.entries(meshes)) scene.meshes['efecto_'+mat]=g.data;
  const pieces=Object.entries(scene.groups).filter(([,spec])=>spec.type==='treasure');
  for(const [ref,piece] of pieces) for(let i=0;i<6;i++) {
    const id=ref+'Destello'+i;
    group(id,'burst',piece.position,{ref,phase:i*TAU/6,delay:(i%3)*.077+(ref==='chest'?.15:.012)});
    for(const material of Object.keys(meshes))
      scene.nodes.push({mesh:'efecto_'+material,material,group:id,position:[0,0,0],solid:false});
  }
}

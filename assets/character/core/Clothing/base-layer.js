// Work in bind coordinates so the edging moves with the hip and thigh bones.
export const baseLayer = `
uniform vec4 sportFit;
uniform vec4 layers;
uniform sampler2D chairHose;
uniform sampler2D cuffMap;
uniform sampler2D maidNails;
float seamAA(float d){
  float w=max(.00065,fwidth(d)*.6);
  return 1.-smoothstep(-w,w,d);
}
float boxDist(vec2 p,vec2 d,float r){
  vec2 q=abs(p)-d+r;
  return length(max(q,0.))+min(max(q.x,q.y),0.)-r;
}
float heartDist(vec2 p){
  p.x=abs(p.x);p.y-=.27;
  float a=length(p-vec2(.36,.08))-.41;
  vec2 q=vec2(p.x,p.y+.98);
  float b=max((q.x-.82*q.y)*.773,p.y-.04);
  return min(a,b);
}
vec4 jersey(vec3 p){
  vec3 briefs=vec3(.40724021,.67244316,.72305513),pink=vec3(.80695226,.58407842,.63759687);
  vec3 belt=vec3(.78353779,.57758044,.62396039),piping=vec3(.83076988,.65837482,.70837578);
  vec3 cream=vec3(.76052450,.72305513,.72305513);
  float span=sportFit.z-fitLevels.y,x=abs(p.x),v=(p.y-fitLevels.y)/span;
  vec3 ink=briefs;
  if(layers.w>.5 && v>.33){
    // V668 mint sports top, activated only by a missing upper garment.
    float u=x/sportFit.y,front=1.-smoothstep(-.037,.003,p.z),line=.00135;
    vec3 rose=vec3(.59061884,.55201140,.61720656);
    ink=vec3(.42869050,.71569350,.76052450);
    float inner=mix(.91,.867,front)+.225*pow(min(1.4,u/.57),3.6);
    float outer=.797+.284*(1.-smoothstep(.732,1.055,u));
    float low=.452+.014*u*u;
    float side=mix(1.145,.79,smoothstep(.724,.977,v));
    float dist=min(min(inner,outer)-v,min(v-low,(side-u)*.35));
    if(dist<0.||v>1.15)return vec4(0.);
    float band=v-low-.071;
    ink=mix(ink,vec3(0.54572446,0.82278575,0.86315721),.32*smoothstep(.76,.85,v)*front);
    ink=mix(ink,vec3(0.33245154,0.61049557,0.66538730),.32*(1.-smoothstep(.51,.59,v)));
    ink=mix(ink,piping,seamAA(dist-.021));
    ink=mix(ink,pink,seamAA(band));
    ink*=1.-.105*seamAA(abs(band)-.002);
    ink+=.064*seamAA(abs(band-.006)-.0014);
    if(p.z<-.055) {
      vec2 q=vec2(x,(v-.678)*span);
      float bar=boxDist(q-vec2(.019,.015),vec2(.014,.004),.003);
      float heart=.009*heartDist((q-vec2(.019,-.001))/.009);
      ink=mix(ink,rose,seamAA(min(bar,heart)));
      ink=mix(ink,vec3(0.79129794,0.61049557,0.68668531),seamAA(bar+line));
      ink=mix(ink,cream,seamAA(heart+line));
      vec2 pad=vec2((u-.697)*sportFit.y,(v-.688)*span);
      float label=boxDist(pad,vec2(.026,.015),.012);
      ink=mix(ink,cream,.95*seamAA(label));
      float key=min(abs(length(pad-vec2(.010,0.))-.006)-.00085,
                   abs(boxDist(pad+vec2(.010,0.),vec2(.004,.004),.0008))-.0007);
      if(p.x>0.)key=min(boxDist(pad,vec2(.003,.010),.0008),boxDist(pad,vec2(.012,.0024),.0008));
      ink=mix(ink,rose,.75*seamAA(key));
    }
  }else if(layers.x>.5 && v<.31){
    float a=x/sportFit.x;
    float edge=.120+.053*a*a;
    float front=1.-smoothstep(-.06,.046,p.z);
    float arch=clamp((a-.046)/.944,0.,1.);
    float curve=mix(smoothstep(.05,1.,arch),pow(arch,.82),front);
    // The lowest seam follows the central saddle. Lift the sides before the
    // thigh forks. Do not paint either leg below the saddle.
    float cut=mix(sportFit.w,.047,curve);
    float hi=(edge-v)*span,lo=(v-cut)*span;
    if(min(hi,lo)<0.)return vec4(0.);
    float inset=abs(x-sportFit.x*(.81-.33*(v-.01)))-.0038;
    float welt=min(hi-.027,lo-.006);
    ink=mix(ink,piping,seamAA(min(welt,inset)));
    ink=mix(ink,belt,seamAA(hi-.027));
    ink*=1.-.09*seamAA(abs(welt)-.00092);
    ink+=.057*seamAA(abs(welt-.003)-.0007);
    if(p.z<-.04){
      vec2 q=vec2(-p.x-.064,(v-.009)*span-.22*(-p.x-.064));
      float badge=abs(boxDist(q,vec2(.024,.012),.0055))-.00105;
      ink=mix(ink,cream,.88*seamAA(badge));
      float h=.006*heartDist(q/.006);
      ink=mix(ink,pink,.86*seamAA(h));
    }
  }else return vec4(0.);
  vec2 knit=vec2(p.y,p.x+.31*p.z)*3250.;
  float aa=1.-smoothstep(1.,3.,max(fwidth(knit.x),fwidth(knit.y)));
  return vec4(ink*(1.+aa*.025*cos(knit.x)*cos(knit.y)),1.);
}

// Apply the original skin UV islands only. Their mirrored neighbours are
// individual nail beds, not the surrounding fingers or the soles.
vec3 finishLayer(vec3 lit, vec3 diffuse, vec3 p, vec2 st){
  vec2 pixel=st*2048.;
  float u=min(pixel.x,2048.-pixel.x);
  float light=clamp(dot(lit,vec3(.2126,.7152,.0722))/max(.04,dot(diffuse,vec3(.2126,.7152,.0722))),.73,1.16);
  if(layers.y>.5 && p.y<.795){
    vec3 hosiery=texture2D(chairHose,st).rgb;
    if(abs(hosiery.r-hosiery.b)<.15){
      if(layers.y<1.5)return hosiery*mix(1.,light,.86);
      // Reuse the exact Chair stocking mask and knit highlights.
      vec3 charcoal=vec3(.009,.008,.013);
      vec3 ivory=vec3(.955,.945,.983);
      float white=1.-step(.4,abs(layers.y-3.)*abs(layers.y-5.));
      float h=.755-p.y;
      float bars=min(abs(h-.043),min(abs(h-.070),abs(h-.097)));
      float stripe=step(3.5,layers.y)*seamAA(bars-.0068);
      vec3 albedo=mix(charcoal,ivory,mix(white,1.-white,stripe));
      float fibre=.84+.20*dot(hosiery,vec3(.333));
      return albedo*fibre*mix(1.,light,.86);
    }
  }
  bool nail=(abs(p.x)>.57 || p.y<.085) && pixel.y>1616. && u>640. && u<768.;
  if(!nail && layers.z>.5 && abs(p.x)>.267 && p.y>1.34 && p.y<1.505){
    vec4 fabric=texture2D(cuffMap,st);
    vec2 weave=vec2(abs(p.x)*.88+p.z*.42,p.y+.62*p.z)*550.;
    float fade=1.-smoothstep(1.1,3.15,max(fwidth(weave.x),fwidth(weave.y)));
    float thread=abs(sin(weave.x+weave.y)*sin(weave.x-weave.y));
    float lace=fade*(smoothstep(.20,.85,thread)-.32);
    float band=1.-smoothstep(.002,.006,abs(abs(p.x)-.281));
    vec3 dye=mix(vec3(.024,.021,.027),fabric.rgb,step(.2,fabric.a)*.88);
    if(u>639. && u<769. && pixel.y>1616.)dye=vec3(.026,.024,.030);
    float flower=pow(abs(cos(weave.x*.26)*cos(weave.y*.24)),5.);
    float opacity=clamp(.46+.33*lace+.26*flower*fade+.30*band,.33,.93);
    return mix(lit,dye*light,opacity);
  }
  if(nail){
    vec2 local=vec2(pixel.x-(pixel.x<1024.?640.:1152.),pixel.y-1616.)/vec2(256.,432.);
    vec3 sampleNail=texture2D(maidNails,local).rgb;
    float detail=dot(sampleNail,vec3(.2126,.7152,.0722));
    // Neutral ivory, keeping the original tip highlights and cuticle gradient.
    return vec3(.904,.637,.596)*clamp(.58+.34*detail,.54,.91)*min(light,1.);
  }
  vec4 panel=jersey(p);
  return panel.a>.5?panel.rgb*mix(1.,light,.65):lit;
}
`;
export function baseMeasures(body) {
  const { arm, hip } = body.rest, span = arm.y - hip.y;
  let width = 0, bust = 0, saddle = Infinity;
  for (const m of body.groups.body) {
    const p = m.geometry.attributes.position;
    for (const i of new Set(m.geometry.index.array)) {
      const x = Math.abs(p.getX(i)), y = p.getY(i), z = p.getZ(i);
      const h = (y - hip.y) / span;
      if (h > .62 && h < .775 && x < .155) bust = Math.max(x, bust);
      if (y > hip.y - .047 && y < hip.y + .014) width = Math.max(x, width);
      if (x < .003 && z < -.018 && z > -.05 && y > hip.y - .121 && y < hip.y) saddle = Math.min(saddle, y);
    }
  }
  const scale = body.rest.head.y / 1.56;
  return [width, Math.max(.119 * scale, Math.min(.145 * scale, bust)), arm.y, Number.isFinite(saddle) ? (saddle - hip.y - .002) / span : -.257];
}

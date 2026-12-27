const bodyMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true})
const glowMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
const cubeG=new T.BoxGeometry(),quadG=new T.PlaneGeometry()
const basic=(col,options={})=>new T.MeshBasicMaterial({color:col,...options})
function mesh(g,m,parent,x=0,y=0,z=0){let o=new T.Mesh(g,m);o.position.set(x,y,z);if(parent)parent.add(o);return o}
function plane(parent,m,w,h,x,y,z,ry=0,rx=0){
 let o=mesh(quadG,m,parent,x,y,z);o.scale.set(w,h,1);o.rotation.set(rx,ry,0,'YXZ');return o
}
const geos={}
function shapeG(id,create){return geos[id]??=create()}
class Build {
 constructor(){this.parts=[[],[]]}
 add(g,color,em=false){
 let gg=g.index?g.toNonIndexed():g.clone()
 gg.deleteAttribute('uv');let n=gg.attributes.position.count,colors=new Float32Array(n*3),col=C(color)
 for(let j=0;j<n;j++)col.toArray(colors,3*j)
 gg.setAttribute('color',new T.BufferAttribute(colors,3))
 this.parts[+!!em].push(gg)
 return this
 }
 put(g,col,x,y,z,w,h,d,rx=0,ry=0,rz=0,em=false){
 let geom=g.clone();geom.scale(w,h,d);if(rx||ry||rz)geom.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')))
 geom.translate(x,y,z)
 return this.add(geom,col,em)
 }
 b(col,x,y,z,w,h,d,rx=0,ry=0,rz=0,em=false){return this.put(cubeG,col,x,y,z,w,h,d,rx,ry,rz,em)}
 e(col,...args){while(args.length<9)args.push(0);return this.b(col,...args,true)}
 cyl(col,x,y,z,r,h,s=8,rx=0,ry=0,rz=0,em=false,taper=1){
 let g=shapeG('cy'+s+':'+taper,()=>new T.CylinderGeometry(taper,1,1,s))
 return this.put(g,col,x,y,z,r,h,r,rx,ry,rz,em)
 }
 ball(col,x,y,z,w,h=w,d=w,em=false,detail=0){
 return this.put(shapeG('ico'+detail,()=>new T.IcosahedronGeometry(1,detail)),col,x,y,z,w,h,d,0,0,0,em)
 }
 bar(col,p1,p2,r,em=false,taper=1,s=6){
 let a=V(...p1),b=V(...p2),u=b.clone().sub(a),m=a.clone().lerp(b,.5),len=u.length()
 let g=shapeG('cy'+s+':'+taper,()=>new T.CylinderGeometry(taper,1,1,s)).clone()
 g.scale(r,len,r);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(UP,u.normalize()));g.translate(m.x,m.y,m.z)
 return this.add(g,col,em)
 }
 ring(col,x,y,z,r,tube,rx=0,ry=0,rz=0,em=false,n=32,arc=TAU){
 let g=shapeG('tor'+n+'|'+tube/r+'|'+arc,()=>new T.TorusGeometry(1,tube/r,5,n,arc))
 return this.put(g,col,x,y,z,r,r,r,rx,ry,rz,em)
 }
 blade(col,pts,depth,em=false){
 let sh=new T.Shape(pts.map(a=>new T.Vector2(...a)));sh.closePath()
 let g=new T.ExtrudeGeometry(sh,{depth,bevelEnabled:false,steps:1});g.translate(0,0,-depth/2)
 return this.add(g,col,em)
 }
 done(parent,x=0,y=0,z=0,mats=[bodyMat,glowMat]){
 let g=group(parent);g.position.set(x,y,z)
 this.parts.forEach((list,i)=>{if(list.length){let o=mesh(mergeGeometries(list),mats[i],g);o.userData.em=!!i}})
 this.parts=[[],[]]
 return g
 }
}
const flareTex=texCanvas(128,128,c=>{
 let g=c.createRadialGradient(64,64,0,64,64,64)
 for(let [p,a] of [[0,1],[.09,.76],[.27,.35],[.56,.09],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a+')')
 c.fillStyle=g;c.fillRect(0,0,128,128)
})
const mats={}
function light(parent,col,x,y,z,w,h=w,op=.8){
 let m=mats[col+':'+op]??=new T.SpriteMaterial({map:flareTex,color:col,transparent:true,blending:T.AdditiveBlending,opacity:op,depthWrite:false,fog:false})
 let o=new T.Sprite(m);o.scale.set(w,h,1);o.position.set(x,y,z);parent.add(o);return o
}
function cleanup(g){
 const shared=new Set([bodyMat,glowMat,...Object.values(mats)])
 g.traverse(o=>{if(o.isMesh&&o.geometry!==quadG&&o.geometry!==cubeG&&!o.userData.shared)o.geometry.dispose()
 if(o.material&&!shared.has(o.material)&&!o.userData.shared){
  if(o.material.map&&o.material.map!==flareTex)o.material.map.dispose()
  o.material.dispose()}})
 g.clear()
}
const black=0x101524,steel=0x3e4b61,edge=0x8ba3b8,white=0xe3ebed,red=0xfa3421,orange=0xff6a19,ice=0x40f6ff,gold=0xffc34b,mid=0x273040


// Keep the garden behind the window frames so the cutaway floats on the sky.
export function gardenView(group){
  const variants=new Map()
  group.traverse(mesh=>{
    if(!mesh.isMesh)return
    if(!variants.has(mesh.material)){
      const mat=mesh.material.clone()
      mat.onBeforeCompile=shader=>{
        worldPosition(shader)
        shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
          vec3 toEye=vec3(viewMatrix[0].z,viewMatrix[1].z,viewMatrix[2].z);
          float tx=(-5.8-vHouse.x)/max(.0001,toEye.x);
          float tz=(-4.3-vHouse.z)/max(.0001,toEye.z);
          vec3 a=vHouse+toEye*tx;
          vec3 b=vHouse+toEye*tz;
          bool side=tx>0.&&a.y<=2.90&&((abs(a.z+2.2)<1.1&&a.y>1.17)||(abs(a.z-1.96)<1.60&&a.y>1.36));
          bool back=tz>0.&&b.y>1.27&&b.y<2.90&&abs(b.x-2.79)<1.23;
          if(!back&&!side)discard;
        `)
      }
      variants.set(mesh.material,mat)
    }
    mesh.material=variants.get(mesh.material)
  })
}

function worldPosition(shader){
  shader.vertexShader='varying vec3 vHouse;\n'+shader.vertexShader.replace(
    '#include <project_vertex>', '#include <project_vertex>\nvHouse=(modelMatrix*vec4(transformed,1.)).xyz;')
  shader.fragmentShader='varying vec3 vHouse;\n'+shader.fragmentShader
}

// Project the mullions and window openings onto the actual voxel surfaces.
export function morningLight(...groups){
  const strength={value:1}
  const lit=new Set()
  for(const g of groups)g.traverse(mesh=>{
    const mat=mesh.material
    if(!mat?.isMeshLambertMaterial||lit.has(mat))return
    lit.add(mat)
    mat.onBeforeCompile=shader=>{
      worldPosition(shader)
      shader.uniforms.uSun=strength
      shader.fragmentShader=`
        uniform float uSun;
        float windowPane(float x,float y,float width,float height){
          vec2 inner=vec2(width,height)-abs(vec2(x,y));
          float edge=smoothstep(-.032,.062,min(inner.x,inner.y));
          return edge*(.34+.66*smoothstep(.00,.09,min(abs(x),abs(y-.29))));
        }
      `+shader.fragmentShader.replace('#include <opaque_fragment>',`
        float dx=vHouse.x+5.8;
        float dz=vHouse.z+4.3;
        float y=vHouse.y;
        float side=windowPane(vHouse.z+.32*dx+2.20,y+.68*dx-2.02,.92,.78);
        side+=windowPane(vHouse.z+.32*dx-1.96,y+.68*dx-2.12,1.37,.72);
        float back=windowPane(vHouse.x-.28*dz-2.79,y+.67*dz-2.04,1.13,.77);
        float pane=max(side*step(.14,dx),back*.82*step(.16,dz))*uSun;
        outgoingLight+=pane*(vec3(.39,.30,.11)*outgoingLight+vec3(.053,.038,.008));
        float low=1.-smoothstep(0.,.36,y);
        float edge=min(dx,dz);
        outgoingLight*=1.-.19*low*(1.-smoothstep(.0,.52,edge));
        #include <opaque_fragment>
      `)
    }
    mat.needsUpdate=true
  })
  return strength
}

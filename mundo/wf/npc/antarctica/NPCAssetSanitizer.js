import{LIMITS}from"./AntarcticNPCConfig.js";
/* Confere (não altera) se o boneco segue as regras do PowerVR: sem malha com ossos, sem morph, sem material físico, sem transparência.
   ref = conjunto de sombreadores já vistos; todos os funcionários têm de cair nos mesmos dois (corpo e rosto). */
export function sanitizeAntarcticNPC(E,ref){const r={role:E.s.papel,meshes:0,triangles:0,bones:14,types:[],morphTargets:0,shaders:0,ok:true,warnings:[]};
  E.g.traverse(q=>{if(!q.isMesh)return;const m=q.material,g=q.geometry;r.meshes++;r.triangles+=(g.index?g.index.count:g.attributes.position.count)/3;if(!r.types.includes(m.type))r.types.push(m.type);
    if(g.morphAttributes&&Object.keys(g.morphAttributes).length)r.morphTargets++;const k=(m.vertexShader||m.type)+(m.fragmentShader||"");if(ref&&!ref.has(k))ref.add(k);
    if(q.isSkinnedMesh)r.warnings.push("malha com ossos");if(m.transparent||m.alphaTest||/Physical/.test(m.type))r.warnings.push("material fora da regra: "+m.type)});
  if(r.bones>LIMITS.MAX_BONES)r.warnings.push("ossos demais");if(r.morphTargets)r.warnings.push("morphTargets");r.triangles=Math.round(r.triangles);r.shaders=ref?ref.size:0;r.ok=!r.warnings.length;return r}

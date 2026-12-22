// El menú, los atajos y el panel consultan la misma lista de interruptores.
export const modes = {
  F1: { key: 'wire', label: 'Malla de alambre' },
  F2: { key: 'texture', label: 'Texturas', initial: true },
  F3: { key: 'lighting', label: 'Iluminación', initial: true },
  F4: { key: 'cave', label: 'Luz de la cueva', initial: true },
  F5: { key: 'stats', label: 'Panel técnico' },
  F6: { key: 'normals', label: 'Normales en color' },
};

export function defaults() {
  return Object.fromEntries(Object.values(modes).map(({ key, initial }) => [key, Boolean(initial)]));
}

/** Conservamos MeshStandardMaterial. Las funciones usan variables uniformes
 * comunes para cambiar la demostración sin reconstruir la escena. */
export function instrumentMaterials(materials) {
  const uniforms = {
    reefTime: { value: 0 }, causticGain: { value: 0 },
    showNormals: { value: false }, showMap: { value: true }, showLight: { value: true },
  };
  for (const material of materials.values()) {
    material.onBeforeCompile = shader => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = 'varying vec3 reefPosition;\n' + shader.vertexShader.replace(
        '#include <project_vertex>', `#include <project_vertex>
        reefPosition = (modelMatrix * vec4(transformed, 1.)).xyz;`);
      shader.fragmentShader = `
        varying vec3 reefPosition;
        uniform bool showNormals, showMap, showLight;
        uniform float reefTime, causticGain;
      ` + shader.fragmentShader
        .replace('#include <map_fragment>', `if (showMap) {
          #include <map_fragment>
        }`)
        .replace('#include <opaque_fragment>', `
          // La normal en Three.js está en coordenadas de vista. Para que
          // la cáustica permanezca anclada al fondo la pasamos al mundo.
          vec3 reefNormal = inverseTransformDirection(normal, viewMatrix);
          vec2 p = reefPosition.xz * 2.3 + reefPosition.y * vec2(.6, -.28);
          float t = reefTime * .45;
          p += .57 * sin(p.yx * 1.21 + vec2(t,-t));
          float bands = sin(p.x+t) + cos(p.y-t*.81) + .6*sin(p.x+p.y+t*.47);
          float caustic = pow(max(0.,1.-abs(bands)), 5.) * max(0., reefNormal.y);
          outgoingLight += diffuseColor.rgb * caustic * causticGain * vec3(.8, 1., 1.1);
          if (!showLight) outgoingLight = diffuseColor.rgb;
          #include <opaque_fragment>
        `)
        .replace('#include <dithering_fragment>', `#include <dithering_fragment>
          // XYZ de la normal, de [-1,1] a RGB sin sesgo por niebla o exposición.
          if (showNormals) gl_FragColor.rgb = .5 + .5 * reefNormal;`);
    };
  }
  return {
    apply(options, light) {
      for (const material of materials.values()) material.wireframe = options.wire;
      uniforms.showMap.value = options.texture;
      uniforms.showLight.value = options.lighting;
      uniforms.showNormals.value = options.normals;
      uniforms.causticGain.value = light ? .11 : .24;
    },
    update(seconds) { uniforms.reefTime.value = seconds; },
  };
}

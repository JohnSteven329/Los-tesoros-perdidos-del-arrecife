#version 330 core
in vec3 vPosition;
in vec3 vNormal;
in vec3 vColor;
in vec2 vUV;
in vec4 vSurface; // rugosidad, metal, opacidad, uso de arena
in vec3 vEmission;
out vec4 color;

uniform bool uPicking;
uniform float uId;
uniform sampler2D uSand;
uniform vec3 uEye, uFog, uAmbient, uSun, uSunDir, uPoint, uPointPos;
uniform float uFogNear, uFogFar, uTime;
uniform bool uTextures, uLighting, uLamp, uNormals, uWire, uBackdrop, uNight;
uniform vec3 uFlashPos;
uniform float uFlash;

// Se deforma una rejilla de ondas en coordenadas de mundo. Las crestas
// estrechas reciben más luz en la cara orientada hacia la superficie.
float caustic(vec3 pos, vec3 normal) {
    vec2 p = pos.xz * 2.3 + pos.y * vec2(.6, -.28);
    float t = uTime * .45;
    p += .57 * sin(p.yx * 1.21 + vec2(t, -t));
    float bands = sin(p.x + t) + cos(p.y - t * .81) + .6 * sin(p.x + p.y + t * .47);
    return pow(max(0., 1. - abs(bands)), 5.) * max(0., normal.y);
}

void main() {
    if (uPicking) {
        color = vec4(uId / 255., 0., 0., 1.);
        return;
    }
    // La vegetación es de doble cara. El reverso usa la normal opuesta.
    vec3 N = normalize(gl_FrontFacing ? vNormal : -vNormal);
    if (uWire && uBackdrop) {
        color = vec4(.016, .073, .095, 1.);
        return;
    }
    if (uNormals) {
        // Llevar componentes XYZ con signo a canales RGB entre cero y uno.
        color = vec4(.5 * N + .5, vSurface.z);
        return;
    }
    vec3 V = normalize(uEye - vPosition);
    vec3 L = normalize(uSunDir);
    vec3 toLamp = uPointPos - vPosition;
    vec3 P = normalize(toLamp);
    float rough = clamp(vSurface.x, .05, 1.);
    float metal = vSurface.y;
    vec3 base = vColor;
    if (uTextures && vSurface.w > .5)
        base *= texture(uSand, vUV).rgb;
    float lambert = max(dot(N, L), 0.);
    float lamp = uLamp ? max(dot(N, P), 0.) / max(dot(toLamp, toLamp), .6) : 0.;
    vec3 lit = base * (uAmbient + uSun * lambert + uPoint * lamp);
    lit += base * caustic(vPosition, N) * (uNight ? .11 : .24) * vec3(.8, 1., 1.1);
    float shine = pow(max(dot(N, normalize(L + V)), 0.), mix(90., 8., rough));
    lit += (mix(vec3(.04), base, metal) * (1. - rough * .65) * shine) * uSun;
    if (uFlash > 0.) {
        vec3 dir = uFlashPos - vPosition;
        float d = length(dir);
        float atten = (1. - smoothstep(.5, 3., d)) / max(.30, d * d);
        lit += base * vec3(1., .50, .06) * uFlash * atten * max(0., dot(N, normalize(dir)));
    }
    lit += vEmission;
    if (!uLighting) lit = base;
    if (uWire) lit = mix(lit, vec3(.16, .68, .56), .46);
    float fog = smoothstep(uFogNear, uFogFar, distance(uEye, vPosition));
    lit = mix(lit, uFog, fog);
    vec3 srgb = mix(12.92 * lit, 1.055 * pow(max(lit, vec3(0.)), vec3(1./2.4)) - .055,
                    step(vec3(.0031308), lit));
    color = vec4(srgb, vSurface.z);
}

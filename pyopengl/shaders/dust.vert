#version 330 core
uniform mat4 uVP;
uniform float uTime, uScale;
uniform bool uNight;
out float alpha;

// Una posición estable por índice evita actualizar el VBO al mover la corriente.
void main() {
    float i = float(gl_VertexID) + 1.;
    vec3 seed = fract(sin(i * vec3(18.98, 36.81, 57.13)) * 13758.54);
    vec3 p = (seed - vec3(.5, 0., .65)) * vec3(34., 10., 34.);
    p += vec3(sin(uTime*.13 + i)*.18, sin(uTime*.22 + i)*.16, 0.);
    gl_Position = uVP * vec4(p, 1.);
    float d = gl_Position.w;
    float pulse = .6 + .4*sin(i + uTime * .66);
    gl_PointSize = clamp((2.8 + pulse) * uScale * 8. / max(2., d), 1., 4.5*uScale);
    alpha = smoothstep(.5, 2., d) * (1. - smoothstep(12., 32., d));
    alpha *= uNight ? pulse : .48;
}

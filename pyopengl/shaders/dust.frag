#version 330 core
in float alpha;
out vec4 color;
uniform bool uNight;

void main() {
    float glow = 1. - smoothstep(.04, .5, length(gl_PointCoord - .5));
    color = vec4(uNight ? vec3(.40, 1., .92) : vec3(.81, .97, 1.), alpha * glow);
}

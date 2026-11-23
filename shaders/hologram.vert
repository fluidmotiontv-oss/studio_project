uniform float uTime;uniform float uRevenuePulse;varying vec3 vNormal;varying vec3 vViewPosition;varying vec2 vUv;
void main(){vUv=uv;vNormal=normalize(normalMatrix*normal);float w=sin(position.y*6.0+uTime*3.0)*cos(position.x*6.0-uTime*2.0);vec3 p=position+normal*(w*(0.02+uRevenuePulse*0.12));vec4 mv=modelViewMatrix*vec4(p,1.0);vViewPosition=-mv.xyz;gl_Position=projectionMatrix*mv;}

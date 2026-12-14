/**
 * 2D Dark Parchment Ink Blueprint & 3D Architectural Cutaway shader for DS2 collision maps.
 * - 2D Ortho Mode (is2D == 1): Walkable floors & stairs render as warm aged parchment (#c7b693~#d8c9a8)
 *   with subtle procedural paper grain and charcoal crosshatching; vertical walls crush to deep charred ink (#17130f);
 *   lower storeys fade into translucent sepia-ink ghosts; upper storeys smoothly fade out above playerY + 2.6m.
 * - 3D Perspective Mode (is2D == 0): Architectural stone shading with local cylindrical soft-cut (10~14m)
 *   directly over the player so distant towers, walls, and cliffs stay solid and flicker-free.
 */
BigShader = {
  uniforms: {
    "edgeColor":       { type: "c", value: new THREE.Color(0x14100c) },
    "edgeHighlight":   { type: "i", value: 0 },
    "edgeAttenuation": { type: "i", value: 1 },
    "wrapAround":      { type: "i", value: 1 },
    "normalShading":   { type: "i", value: 0 },
    "is2D":            { type: "i", value: 1 },
    "indoorCut":       { type: "i", value: 0 },
    "indoorCutHeight": { type: "f", value: 100000.0 },
    "indoorCutCenter": { type: "v2", value: new THREE.Vector2() },
    "indoorCutRadius": { type: "f", value: 12.0 },
    "hasPlayerY":      { type: "i", value: 0 },
    "playerY":         { type: "f", value: 0.0 }
  },

  vertexShader:
    "uniform int normalShading;\n" +

    "attribute float vertexNumber;\n" +

    "varying vec3 vNormal;\n" +
    "varying vec3 vWorldNormal;\n" +
    "varying vec3 vBC;\n" +
    "varying vec3 vWorldPosition;\n" +

    "void main() {\n" +
    "  vWorldNormal = normal;\n" +
    "  if (normalShading == 1) {\n" +
    "    vNormal = normal;\n" +
    "  } else {\n" +
    "    vNormal = normalMatrix * normal;\n" +
    "  }\n" +

    "  if (vertexNumber == 0.0) {\n" +
    "    vBC = vec3(1.0, 0.0, 0.0);\n" +
    "  } else if (vertexNumber == 1.0) {\n" +
    "    vBC = vec3(0.0, 1.0, 0.0);\n" +
    "  } else {\n" +
    "    vBC = vec3(0.0, 0.0, 1.0);\n" +
    "  }\n" +

    "  vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;\n" +
    "  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);\n" +
    "}\n"
  ,

  fragmentShader:
    "uniform vec3 edgeColor;\n" +
    "uniform int edgeHighlight;\n" +
    "uniform int edgeAttenuation;\n" +
    "uniform int wrapAround;\n" +
    "uniform int normalShading;\n" +
    "uniform int is2D;\n" +
    "uniform int indoorCut;\n" +
    "uniform float indoorCutHeight;\n" +
    "uniform vec2 indoorCutCenter;\n" +
    "uniform float indoorCutRadius;\n" +
    "uniform int hasPlayerY;\n" +
    "uniform float playerY;\n" +

    "uniform vec3 ambientLightColor;\n" +

    "#if (MAX_DIR_LIGHTS > 0)\n" +
    "uniform vec3 directionalLightDirection[MAX_DIR_LIGHTS];\n" +
    "uniform vec3 directionalLightColor[MAX_DIR_LIGHTS];\n" +
    "#endif\n" +

    "varying vec3 vNormal;\n" +
    "varying vec3 vWorldNormal;\n" +
    "varying vec3 vBC;\n" +
    "varying vec3 vWorldPosition;\n" +

    "float hash21(vec2 p) {\n" +
    "  p = fract(p * vec2(123.34, 456.21));\n" +
    "  p += dot(p, p + 45.32);\n" +
    "  return fract(p.x * p.y);\n" +
    "}\n" +

    "float edgeFactor() {\n" +
    "  vec3 d = fwidth(vBC);\n" +
    "  vec3 a3 = smoothstep(vec3(0.0), d * 1.15, vBC);\n" +
    "  return min(min(a3.x, a3.y), a3.z);\n" +
    "}\n" +

    "void main() {\n" +
    "  float upperFade = 1.0;\n" +
    "  if (indoorCut == 1) {\n" +
    "    if (is2D == 1) {\n" +
    "      float dyUp = vWorldPosition.y - indoorCutHeight;\n" +
    "      if (dyUp > 0.0) {\n" +
    "        upperFade = 1.0 - smoothstep(0.0, 1.5, dyUp);\n" +
    "        if (upperFade < 0.03) discard;\n" +
    "      }\n" +
    "    } else {\n" +
    "      float horizDist = distance(vWorldPosition.xz, indoorCutCenter);\n" +
    "      float cutRadial = 1.0 - smoothstep(max(1.0, indoorCutRadius - 2.0), indoorCutRadius + 2.0, horizDist);\n" +
    "      float cutVert = smoothstep(indoorCutHeight - 0.35, indoorCutHeight + 0.75, vWorldPosition.y);\n" +
    "      float cutAmount = cutRadial * cutVert;\n" +
    "      if (cutAmount > 0.85) discard;\n" +
    "      upperFade = 1.0 - cutAmount;\n" +
    "    }\n" +
    "  }\n" +

    "  vec3 normal = normalize(gl_FrontFacing ? vNormal : -vNormal);\n" +
    "  vec3 worldN = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);\n" +
    "  float upSlope = abs(worldN.y);\n" +

    "  vec3 faceColor;\n" +
    "  float alpha = upperFade;\n" +

    "  if (is2D == 1 && normalShading == 0) {\n" +
    "    // 2D Dark Parchment Ink Blueprint: light parchment roads + solid charred ink walls\n" +
    "    float isWalkable = smoothstep(0.58, 0.67, upSlope);\n" +
    "    vec3 paperMid   = vec3(0.776, 0.710, 0.573);\n" +
    "    vec3 paperLight = vec3(0.847, 0.788, 0.659);\n" +
    "    vec3 wallInk    = vec3(0.090, 0.075, 0.059);\n" +

    "    // Lightweight world-space paper grain + subtle charcoal crosshatching on stairs/ramps\n" +
    "    float coarseGrain = (hash21(floor(vWorldPosition.xz * 2.4)) - 0.5) * 0.048;\n" +
    "    float fineGrain   = (hash21(floor(vWorldPosition.xz * 8.5)) - 0.5) * 0.028;\n" +
    "    float slopeAmt    = 1.0 - smoothstep(0.67, 0.94, upSlope);\n" +
    "    float hatchA      = smoothstep(0.30, 0.78, abs(sin((vWorldPosition.x + vWorldPosition.z) * 4.2)));\n" +
    "    float hatchB      = smoothstep(0.40, 0.85, abs(sin((vWorldPosition.x - vWorldPosition.z) * 4.2)));\n" +
    "    float crosshatch  = mix(1.0, 0.80 + 0.20 * hatchA * hatchB, slopeAmt * 0.78);\n" +

    "    float heightTone = 0.0;\n" +
    "    if (hasPlayerY == 1) {\n" +
    "      heightTone = clamp((vWorldPosition.y - playerY) * 0.022, -0.05, 0.05);\n" +
    "    }\n" +
    "    vec3 floorCol = mix(paperMid, paperLight, smoothstep(0.66, 0.97, upSlope)) * crosshatch;\n" +
    "    floorCol += vec3(coarseGrain + fineGrain + heightTone);\n" +
    "    vec3 inkCol = wallInk + vec3(coarseGrain * 0.14);\n" +
    "    faceColor = mix(inkCol, floorCol, isWalkable);\n" +

    "    // Ink opacity layering: lower storeys fade into translucent sepia-ink ghosts\n" +
    "    if (hasPlayerY == 1) {\n" +
    "      float dy = vWorldPosition.y - playerY;\n" +
    "      if (dy < -3.0) {\n" +
    "        float lowerT = smoothstep(-3.0, -14.0, dy);\n" +
    "        vec3 ghostTint = mix(vec3(0.095, 0.078, 0.060), vec3(0.31, 0.26, 0.19), isWalkable);\n" +
    "        faceColor = mix(faceColor, ghostTint, lowerT * 0.84);\n" +
    "        alpha *= mix(1.0, 0.28, lowerT);\n" +
    "      }\n" +
    "    }\n" +

    "    if (edgeHighlight == 1) {\n" +
    "      float edgeStrength = (1.0 - edgeFactor()) * 0.34;\n" +
    "      faceColor = mix(faceColor, edgeColor, clamp(edgeStrength, 0.0, 0.42));\n" +
    "    }\n" +
    "  } else {\n" +
    "    // 3D Architectural Perspective mode\n" +
    "    float floorFactor = smoothstep(0.46, 0.72, upSlope);\n" +
    "    float stairFactor = smoothstep(0.28, 0.56, upSlope) * (1.0 - floorFactor);\n" +
    "    vec3 wallTint  = vec3(0.21, 0.185, 0.158);\n" +
    "    vec3 slopeTint = vec3(0.50, 0.445, 0.375);\n" +
    "    vec3 floorTint = vec3(0.84, 0.785, 0.665);\n" +
    "    vec3 surfaceTint = mix(wallTint, floorTint, floorFactor);\n" +
    "    surfaceTint = mix(surfaceTint, slopeTint, stairFactor * 0.45);\n" +

    "    faceColor = ambientLightColor;\n" +
    "    if (normalShading == 0) {\n" +
    "    #if (MAX_DIR_LIGHTS > 0)\n" +
    "      for (int i = 0; i < MAX_DIR_LIGHTS; i++) {\n" +
    "        float intensity = dot(normal, normalize(directionalLightDirection[i]));\n" +
    "        if (wrapAround == 1) {\n" +
    "          intensity = 0.46 + 0.54 * intensity;\n" +
    "        }\n" +
    "        intensity = clamp(intensity, 0.0, 1.0);\n" +
    "        faceColor += directionalLightColor[i] * intensity;\n" +
    "      }\n" +
    "    #endif\n" +
    "      float hemi = 0.5 + 0.5 * worldN.y;\n" +
    "      faceColor += vec3(0.11, 0.10, 0.082) * hemi;\n" +
    "      faceColor *= surfaceTint;\n" +

    "      if (hasPlayerY == 1) {\n" +
    "        float dy = vWorldPosition.y - playerY;\n" +
    "        float sameFloor = 1.0 - smoothstep(3.0, 8.5, abs(dy));\n" +
    "        faceColor *= mix(0.88, 1.08, sameFloor);\n" +
    "        if (dy < -3.5) {\n" +
    "          float lowerT = smoothstep(-3.5, -22.0, dy);\n" +
    "          faceColor *= mix(1.0, 0.44, lowerT);\n" +
    "          faceColor = mix(faceColor, vec3(0.11, 0.095, 0.08), lowerT * 0.34);\n" +
    "        }\n" +
    "      }\n" +
    "    } else {\n" +
    "      faceColor = wrapAround == 1 ? (vec3(0.5) + 0.5 * normal) : normal;\n" +
    "    }\n" +

    "    if (edgeHighlight == 1) {\n" +
    "      float depthFactor = clamp(gl_FragCoord.z / gl_FragCoord.w * 0.004, 0.0, 1.0);\n" +
    "      float edgeStrength = (1.0 - edgeFactor()) * 0.36 * (1.0 - depthFactor * float(edgeAttenuation));\n" +
    "      faceColor = mix(faceColor, edgeColor, clamp(edgeStrength, 0.0, 0.45));\n" +
    "    }\n" +

    "    float camDist = gl_FragCoord.z / gl_FragCoord.w;\n" +
    "    float fog = smoothstep(300.0, 1080.0, camDist) * 0.38;\n" +
    "    faceColor = mix(faceColor, vec3(0.090, 0.075, 0.055), fog);\n" +
    "  }\n" +

    "  gl_FragColor = vec4(faceColor, alpha);\n" +
    "}\n"
  ,

  // Matching shader for extracted 28-degree architectural ink crease lines (syncs 2D/3D cut & elevation fade)
  creaseEdge: {
    uniforms: {
      "lineColor":       { type: "c", value: new THREE.Color(0x17130f) },
      "lineOpacity":     { type: "f", value: 0.72 },
      "is2D":            { type: "i", value: 1 },
      "indoorCut":       { type: "i", value: 0 },
      "indoorCutHeight": { type: "f", value: 100000.0 },
      "indoorCutCenter": { type: "v2", value: new THREE.Vector2() },
      "indoorCutRadius": { type: "f", value: 12.0 },
      "hasPlayerY":      { type: "i", value: 0 },
      "playerY":         { type: "f", value: 0.0 }
    },
    vertexShader:
      "varying vec3 vWorldPosition;\n" +
      "void main() {\n" +
      "  vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;\n" +
      "  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);\n" +
      "}\n"
    ,
    fragmentShader:
      "uniform vec3 lineColor;\n" +
      "uniform float lineOpacity;\n" +
      "uniform int is2D;\n" +
      "uniform int indoorCut;\n" +
      "uniform float indoorCutHeight;\n" +
      "uniform vec2 indoorCutCenter;\n" +
      "uniform float indoorCutRadius;\n" +
      "uniform int hasPlayerY;\n" +
      "uniform float playerY;\n" +
      "varying vec3 vWorldPosition;\n" +
      "void main() {\n" +
      "  float upperFade = 1.0;\n" +
      "  if (indoorCut == 1) {\n" +
      "    if (is2D == 1) {\n" +
      "      float dyUp = vWorldPosition.y - indoorCutHeight;\n" +
      "      if (dyUp > 0.0) {\n" +
      "        upperFade = 1.0 - smoothstep(0.0, 1.5, dyUp);\n" +
      "        if (upperFade < 0.03) discard;\n" +
      "      }\n" +
      "    } else {\n" +
      "      float horizDist = distance(vWorldPosition.xz, indoorCutCenter);\n" +
      "      float cutRadial = 1.0 - smoothstep(max(1.0, indoorCutRadius - 2.0), indoorCutRadius + 2.0, horizDist);\n" +
      "      float cutVert = smoothstep(indoorCutHeight - 0.35, indoorCutHeight + 0.75, vWorldPosition.y);\n" +
      "      float cutAmount = cutRadial * cutVert;\n" +
      "      if (cutAmount > 0.85) discard;\n" +
      "      upperFade = 1.0 - cutAmount;\n" +
      "    }\n" +
      "  }\n" +
      "  float alpha = lineOpacity * upperFade;\n" +
      "  if (is2D == 0) {\n" +
      "    float camDist = gl_FragCoord.z / gl_FragCoord.w;\n" +
      "    float distFade = 1.0 - smoothstep(180.0, 620.0, camDist) * 0.55;\n" +
      "    alpha *= distFade;\n" +
      "  }\n" +
      "  if (hasPlayerY == 1) {\n" +
      "    float dy = vWorldPosition.y - playerY;\n" +
      "    if (dy < -3.0) {\n" +
      "      alpha *= mix(1.0, is2D == 1 ? 0.24 : 0.40, smoothstep(-3.0, -14.0, dy));\n" +
      "    }\n" +
      "  }\n" +
      "  gl_FragColor = vec4(lineColor, alpha);\n" +
      "}\n"
  }
};

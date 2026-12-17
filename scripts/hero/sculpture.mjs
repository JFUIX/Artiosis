import {
  ACESFilmicToneMapping, BufferAttribute, BufferGeometry, Color, DoubleSide,
  Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PerspectiveCamera,
  PlaneGeometry, PMREMGenerator, Scene, SphereGeometry, WebGLRenderer,
} from 'three';

const posterTime = 3.4;

async function loadStructure(url) {
  const response = await fetch(url, { priority: 'low' });
  if (!response.ok || !response.body) throw new Error('Sculpture mesh unavailable');
  const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
  const data = await new Response(stream).arrayBuffer();
  const header = new DataView(data);
  const count = header.getUint32(0, true) * 3;
  const indices = new Uint16Array(data, 8, header.getUint32(4, true));
  const positions = new Int16Array(data, 8 + indices.byteLength, count);
  const normals = new Int8Array(data, 8 + indices.byteLength + positions.byteLength, count);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(Float32Array.from(positions, value => value / 10000), 3));
  geometry.setIndex(new BufferAttribute(indices, 1));
  geometry.setAttribute('normal', new BufferAttribute(normals, 3, true));
  return geometry;
}

function studioEnvironment(renderer) {
  const studio = new Scene();
  studio.background = new Color().setRGB(.12, .17, .145);
  const plane = new PlaneGeometry(1, 1);

  // Wide diffusion frames light the body. Narrow strips pick out its radii.
  const panels = [
    [[-3.6, 3.1, 3.0], [3.2, 5.6], [4.9, 4.7, 4.14], -.21],
    [[2.8, .8, -3.3], [1.15, 5.5], [4.6, 5.9, 5.45], .31],
    [[.1, 4.7, -.65], [5.6, 2.8], [4.0, 4.45, 3.55], .17],
    [[3.2, -.6, 3.45], [.48, 3.5], [3.1, 3.55, 3.1], -.27],
    [[-.75, -2.7, 2.6], [4.4, 1.65], [.64, .85, .74], -.13],
    [[-2.9, .7, -3.1], [2.8, 3.2], [.42, .66, .43], .08],
  ];

  for (const [position, size, radiance, roll] of panels) {
    const panel = new Mesh(plane, new MeshBasicMaterial({
      color: new Color().setRGB(...radiance),
      side: DoubleSide,
      toneMapped: false,
    }));
    panel.position.set(...position);
    panel.scale.set(...size, 1);
    panel.lookAt(0, 0, 0);
    panel.rotateZ(roll);
    studio.add(panel);
  }

  const pmrem = new PMREMGenerator(renderer);
  const environment = pmrem.fromScene(studio, .065, .1, 30, { size: 128 });
  pmrem.dispose();
  plane.dispose();
  studio.children.forEach(({ material }) => material.dispose());
  return environment;
}

const flow = /* glsl */ `
  uniform vec4 loadPhase;

  vec3 liquidShape(vec3 p) {
    // Successive shears and a height-dependent twist all have determinant one.
    // Reciprocally scaling the axes preserves the enclosed volume as it stretches.
    float stretch = 1.0 + .088 * loadPhase.x;
    float spread = 1.0 + .048 * loadPhase.z;
    p *= vec3(1.0 / (stretch * spread), stretch, spread);
    p.x += .22 * sin(p.y * 1.95 + loadPhase.y) + .085 * sin(p.z * 3.7 - loadPhase.z);
    p.y += .15 * sin(p.x * 2.4 + loadPhase.w) + .045 * sin(p.z * 4.0 + loadPhase.y);
    p.z += .30 * sin(p.y * 1.7 - loadPhase.z) + .13 * sin(p.x * 2.5 + loadPhase.w);
    float twist = .24 * sin(p.y * 1.2 + loadPhase.y) + .125 * p.y * loadPhase.z;
    float c = cos(twist), s = sin(twist);
    p.xz = mat2(c, -s, s, c) * p.xz;
    p.y += .052 * loadPhase.x;
    return p;
  }
`;

function castingMaterial(phase) {
  const material = new MeshPhysicalMaterial({
    color: 0x287e4b,
    metalness: 1,
    roughness: .21,
    clearcoat: 1,
    clearcoatRoughness: .18,
    envMapIntensity: 1.05,
  });

  material.onBeforeCompile = shader => {
    shader.uniforms.loadPhase = phase;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\n' + flow)
      .replace('#include <beginnormal_vertex>', /* glsl */ `
        vec3 shaped = liquidShape(position);
        vec3 axis = abs(normal.y) < .85 ? vec3(0,1,0) : vec3(1,0,0);
        vec3 tangent = normalize(cross(axis, normal));
        vec3 bitangent = cross(normal, tangent);
        vec3 objectNormal = normalize(cross(
          liquidShape(position + .002 * tangent) - shaped,
          liquidShape(position + .002 * bitangent) - shaped
        ));
      `)
      .replace('#include <begin_vertex>', 'vec3 transformed = shaped;');
  };

  return material;
}

export async function mountSculpture(stage, isVisible, motion) {
  const canvas = stage.querySelector('canvas');
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
    failIfMajorPerformanceCaveat: false,
  });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  let geometry;
  let environment;
  let casting;
  let beadGeometry;
  let beadMaterial;

  const dispose = () => {
    geometry?.dispose();
    casting?.dispose();
    beadGeometry?.dispose();
    beadMaterial?.dispose();
    environment?.dispose();
    renderer.dispose();
  };

  try {
    geometry = await loadStructure(stage.dataset.mesh);
    environment = studioEnvironment(renderer);
    const scene = new Scene();
    scene.environment = environment.texture;

    const camera = new PerspectiveCamera(34, 1, .1, 20);
    camera.position.set(.08, .06, 7.55);
    camera.lookAt(0, 0, 0);

    const sculpture = new Group();
    sculpture.rotation.set(.07, -.27, -.16);
    scene.add(sculpture);

    const phase = { value: new Float32Array(4) };
    casting = castingMaterial(phase);
    const metal = new Mesh(geometry, casting);
    metal.frustumCulled = false;
    sculpture.add(metal);

    beadGeometry = new SphereGeometry(1, 20, 12);
    beadMaterial = new MeshPhysicalMaterial({
      color: 0x31794b, metalness: 1, roughness: .23, clearcoat: .8,
    });
    const droplets = [
      [-1.63, -.58, .39, .053], [1.53, .58, .16, .074],
      [1.69, .82, -.06, .045], [-.57, -1.79, .23, .043],
    ].map(([x, y, z, radius], index) => {
      const bead = new Mesh(beadGeometry, beadMaterial);
      sculpture.add(bead);
      return { bead, x, y, z, radius, offset: index * 1.7 };
    });

    const draw = t => {
      phase.value[0] = .73 * Math.sin(t * .57) + .27 * Math.sin(t * 1.03 + .3);
      phase.value[1] = .82 * Math.sin(t * .47 - .5) + .22 * Math.sin(t * 1.13);
      phase.value[2] = .76 * Math.sin(t * .69 + .8) + .24 * Math.sin(t * 1.24 - 1);
      phase.value[3] = .70 * Math.sin(t * .39 + 1.1) + .30 * Math.sin(t * .91);
      for (const { bead, x, y, z, radius, offset } of droplets) {
        const elongation = 1.25 + .19 * Math.sin(t * .83 + offset);
        const diameter = radius / Math.sqrt(elongation);
        bead.position.set(
          x + .11 * Math.sin(t * .71 + offset),
          y + .15 * Math.sin(t * .47 - offset),
          z + .27 * Math.sin(t * .57 + offset),
        );
        bead.scale.set(diameter, radius * elongation, diameter);
      }
      renderer.render(scene, camera);
    };

    const compact = matchMedia('(max-width: 900px), (pointer: coarse)');
    const quality = compact.matches ? [.64, .85, 1] : [.72, 1, 1.35];
    let level = quality.length - 1;
    let dirty = true;
    let frame = 0;
    let lastFrame = 0;
    let slowFrames = 0;
    let time = posterTime;
    let lost = false;

    const resize = () => {
      const { clientWidth, clientHeight } = stage;
      if (!clientWidth || !clientHeight) return;
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, quality[level], 920 / Math.max(clientWidth, clientHeight)));
      renderer.setSize(clientWidth, clientHeight, false);
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
      dirty = false;
    };

    const canPlay = () => isVisible() && !document.hidden && !motion.matches && !lost;
    const tick = now => {
      frame = 0;
      if (!canPlay()) return;
      const interval = compact.matches || level === 0 ? 1000 / 30 : 1000 / 60;
      if (!lastFrame || now - lastFrame >= interval - 1.25) {
        const elapsed = lastFrame ? now - lastFrame : interval;
        lastFrame = now;
        slowFrames = elapsed > interval * 1.55 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
        if (slowFrames >= 18 && level > 0) {
          level -= 1;
          slowFrames = 0;
          dirty = true;
        }
        if (dirty) resize();
        time += Math.min(elapsed, 60) / 1000;
        draw(time);
        stage.classList.add('is-rendering');
      }
      frame = requestAnimationFrame(tick);
    };

    const update = () => {
      if (canPlay()) {
        if (!frame) frame = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
        lastFrame = 0;
        if (motion.matches) stage.classList.remove('is-rendering');
      }
    };

    await renderer.compileAsync(scene, camera);
    if (renderer.getContext().isContextLost()) throw new Error('WebGL context lost during setup');

    const sizeObserver = new ResizeObserver(() => {
      dirty = true;
      update();
    });
    sizeObserver.observe(stage);
    motion.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    canvas.addEventListener('webglcontextlost', () => {
      lost = true;
      stage.classList.remove('is-rendering');
      update();
      sizeObserver.disconnect();
      motion.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', update);
      dispose();
    }, { once: true });
    update();
    return update;
  } catch (error) {
    dispose();
    throw error;
  }
}

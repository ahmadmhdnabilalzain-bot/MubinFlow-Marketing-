// The kinds agent code may use in 3D and the libraries it may load
// (5ad, 4sf, 4tn). What is not listed here is refused.

/** Modules agent code may import, by name. */
export const PACKAGES = new Set(['three', 'react', 'react-dom',
  'react-dom/client', 'react/jsx-runtime', '@react-three/fiber',
  '@react-three/drei', '@react-three/postprocessing', 'postprocessing',
  'motion', 'motion/react', '@theatre/core', '@theatre/studio', 'zod',
  'opentype.js', 'ai', '@ai-sdk/anthropic', '@dimforge/rapier3d-compat']);

/** Build settings only: these may also read the disk. */
export const CONFIG_PACKAGES = new Set(['vite', '@vitejs/plugin-react',
  'node:path', 'node:url', 'node:fs']);

/** Parts of three's add-ons: loaders, cameras, light and screen work.
 * Nothing that builds a solid. `@add/` is the starters' alias. */
export const ADDONS = new RegExp('^(three/addons|three/examples/jsm|@add)/'
  + '(loaders|controls|postprocessing|shaders|libs|webxr|capabilities)/'
  + '|^(three/addons|three/examples/jsm|@add)/(utils/(BufferGeometryUtils|'
  + 'SkeletonUtils)|misc/GPUComputationRenderer|environments/'
  + 'RoomEnvironment|objects/Reflector|geometries/TextGeometry)(\\.js)?$');

/** The drei helpers agent code may name. Its solids (Box, Sphere,
 * Torus, RoundedBox and the rest) are not among them. */
export const DREI = new Set(['OrbitControls', 'PerspectiveCamera',
  'OrthographicCamera', 'CameraControls', 'useGLTF', 'useTexture', 'useKTX2',
  'useVideoTexture', 'useProgress', 'useScroll', 'ScrollControls', 'Scroll',
  'Html', 'Loader', 'Preload', 'Environment', 'Lightformer', 'Points',
  'PointMaterial', 'Text', 'Text3D', 'Image', 'useFBO', 'useAnimations',
  'Center', 'Bounds', 'Clone', 'Gltf', 'AdaptiveDpr', 'AdaptiveEvents',
  'PerformanceMonitor', 'useCursor', 'shaderMaterial', 'useIntersect',
  'Detailed', 'BakeShadows', 'SoftShadows', 'ContactShadows',
  'AccumulativeShadows', 'RandomizedLight', 'Stats', 'Sky', 'Stars',
  'Cloud', 'Clouds', 'Sparkles', 'MeshTransmissionMaterial',
  'MeshReflectorMaterial', 'useEnvironment', 'Float']);

/** Names from three that build a thing from data written in the code. */
export const BUILDERS = new Set(['ObjectLoader', 'BufferGeometryLoader',
  'ConvexHull', 'MarchingCubes', 'Line', 'LineSegments', 'LineLoop',
  'Line2', 'Font', 'Shape', 'Sprite']);

/** File types that hold a shape; each needs a record. */
export const SHAPE_FILES = /\.(svg|gltf|glb|obj|stl|ply|fbx|dae|usd[az]?)$/i;

/** A file that loads a picture or film, or paints it with a shader. */
export const PICTURED = new RegExp('TextureLoader|useTexture|useLoader|'
  + 'VideoTexture|useVideoTexture|ShaderMaterial|shaderMaterial|useFBO|'
  + 'displacementMap|\\bmap\\s*[=:]');

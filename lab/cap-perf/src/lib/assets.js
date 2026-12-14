// Streaming loaders: meshopt geometry + KTX2 textures from one .glb.
// Transcoder files are copied to /basis by the build (see public/basis)
// so no CDN sits on the critical path.
import { GLTFLoader } from '@add/loaders/GLTFLoader.js';
import { KTX2Loader } from '@add/loaders/KTX2Loader.js';
import { MeshoptDecoder } from '@add/libs/meshopt_decoder.module.js';

export function makeLoader(renderer) {
  const ktx2 = new KTX2Loader().setTranscoderPath('/basis/')
    .detectSupport(renderer);
  const loader = new GLTFLoader().setKTX2Loader(ktx2)
    .setMeshoptDecoder(MeshoptDecoder);
  return { loader, ktx2 };
}

/**
 * @fileoverview BivectorPrepDispatcher125.js
 * Prostorni Dispečer Bivektora za 125 Čvorova (5x5x5 Rešetka)
 *
 * Mapira ulazne tokene nad 5D normiranim korenskim vektorom [√1, √2, √3, √4, √5] / √15
 * sa 125 čvorova (5^3 rešetka), strukturnim sidrima √1 i √4 i 3 iracionalna korena.
 */

/**
 * @typedef {Object} BivectorPrep125Config
 * @property {number} hiddenDimension - Skrivena dimenzija kognitivnog prostora (5120).
 * @property {number} planeCount - Broj disjunktnih ravni (64).
 * @property {number} planeDimension - Dimenzija po ravnima (80).
 * @property {number} gridNodes - Broj čvorova prostorne rešetke (125).
 * @property {number} rootDim - Dimenzija korenskog vektora (5).
 */

export class BivectorPrepDispatcher125 {
  /**
   * Statistički normirani 5D korenski vektor: [√1, √2, √3, √4, √5] / √15
   * ∑(√i)^2 = 1 + 2 + 3 + 4 + 5 = 15 => ||v_root|| = 1.000000
   */
  static ROOT_VECTOR_5D = new Float32Array([
    1.0 / Math.sqrt(15),           // √1 / √15 (Jezičko sidro = 0.2581988897)
    Math.sqrt(2) / Math.sqrt(15),  // √2 / √15 (Iracionalni koren 1 = 0.3651483717)
    Math.sqrt(3) / Math.sqrt(15),  // √3 / √15 (Iracionalni koren 2 = 0.4472135955)
    2.0 / Math.sqrt(15),           // √4 / √15 (Multimodalno sidro = 0.5163977795)
    Math.sqrt(5) / Math.sqrt(15)   // √5 / √15 (Iracionalni koren 3 = 0.5773502692)
  ]);

  static ANCHOR_TEXT_INDEX = 0;       // √1 = 1.0
  static ANCHOR_MULTIMODAL_INDEX = 3; // √4 = 2.0

  /**
   * @param {GPUDevice} device 
   * @param {BivectorPrep125Config} [config] 
   */
  constructor(device, config = { hiddenDimension: 5120, planeCount: 64, planeDimension: 80, gridNodes: 125, rootDim: 5 }) {
    this.device = device;
    this.config = config;

    if (typeof globalThis.GPUBufferUsage !== 'undefined' && this.device) {
      // GPU Storage bafer za 125 čvora 5D rešetke (125 * 5 float-ova = 625 float-ova)
      this.gridNodesBuffer = this.device.createBuffer({
        label: "BivectorPrep125_GridNodesBuffer",
        size: 125 * 5 * Float32Array.BYTES_PER_ELEMENT,
        usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST
      });

      // Storage bafer za dispečirana bivektorska stanja (5120 elemenata)
      this.dispatchedBuffer = this.device.createBuffer({
        label: "BivectorPrep125_DispatchedBuffer",
        size: this.config.hiddenDimension * Float32Array.BYTES_PER_ELEMENT,
        usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST
      });
    }
  }

  /**
   * Generiše 125 čvorova (5x5x5) prostorne rešetke mapirane preko normiranog 5D korenskog vektora.
   * @returns {Float32Array} Ravni 125x5 niz koordinata rešetke.
   */
  static generate125GridNodes() {
    const nodes = new Float32Array(125 * 5);
    const root = BivectorPrepDispatcher125.ROOT_VECTOR_5D;

    let idx = 0;
    for (let x = 0; x < 5; x++) {
      for (let y = 0; y < 5; y++) {
        for (let z = 0; z < 5; z++) {
          const offset = idx * 5;
          nodes[offset + 0] = root[0] * ((x - 2) / 2.0);
          nodes[offset + 1] = root[1] * ((y - 2) / 2.0);
          nodes[offset + 2] = root[2] * ((z - 2) / 2.0);
          nodes[offset + 3] = root[3] * (((x + y) % 5 - 2) / 2.0);
          nodes[offset + 4] = root[4] * (((y + z) % 5 - 2) / 2.0);
          idx++;
        }
      }
    }
    return nodes;
  }

  /**
   * Enkodira WebGPU Compute Pass za prostorno mapiranje 125 čvorova i separaciju tokena.
   *
   * @param {GPUCommandEncoder} commandEncoder 
   * @param {GPUBindGroup} prepBindGroup 
   * @param {GPUComputePipeline} prepPipeline 
   */
  encodePrepPass(commandEncoder, prepBindGroup, prepPipeline) {
    const pass = commandEncoder.beginComputePass({
      label: "BivectorPrepDispatcher125_Grid125_Pass"
    });

    pass.setPipeline(prepPipeline);
    pass.setBindGroup(0, prepBindGroup);
    pass.dispatchWorkgroups(this.config.planeCount); // 64 radne grupe za 64 ravni
    pass.end();
  }
}

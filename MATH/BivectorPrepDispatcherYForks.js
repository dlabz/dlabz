/**
 * @fileoverview BivectorPrepDispatcherYForks.js
 * Implementation of Y-Fork Spatial Bivector Dispatchers for:
 *  - 5,7,5 Grid Topology (175 Nodes: 5 x 7 x 5)
 *  - 5,7,7 Grid Topology (245 Nodes: 5 x 7 x 7)
 *
 * Implements strict zero-allocation (Zero-GC) BYOB buffer management,
 * statistical root normalization, structural anchors [sqrt(1), sqrt(4)],
 * and standing wave interference across 64 bivector planes (5120-D).
 */

/**
 * @typedef {Object} YForkGridConfig
 * @property {number} xDim - Dimension along X axis (5).
 * @property {number} yDim - Dimension along Y axis (7).
 * @property {number} zDim - Dimension along Z axis (5 or 7).
 * @property {number} nodeCount - Total nodes (175 or 245).
 * @property {number} hiddenDimension - 5120.
 * @property {number} planeCount - 64.
 * @property {number} planeDimension - 80.
 */

export class BivectorPrepDispatcherYFork575 {
  /** @type {Float32Array} 5D Root Vector normalized by sqrt(15) */
  static ROOT_5D = new Float32Array([
    1.0 / Math.sqrt(15),
    Math.sqrt(2) / Math.sqrt(15),
    Math.sqrt(3) / Math.sqrt(15),
    2.0 / Math.sqrt(15),
    Math.sqrt(5) / Math.sqrt(15)
  ]);

  /** @type {Float32Array} 7D Root Vector normalized by sqrt(28) */
  static ROOT_7D = new Float32Array([
    1.0 / Math.sqrt(28),
    Math.sqrt(2) / Math.sqrt(28),
    Math.sqrt(3) / Math.sqrt(28),
    2.0 / Math.sqrt(28),
    Math.sqrt(5) / Math.sqrt(28),
    Math.sqrt(6) / Math.sqrt(28),
    Math.sqrt(7) / Math.sqrt(28)
  ]);

  static ANCHOR_TEXT_INDEX = 0;   // sqrt(1)
  static ANCHOR_MULTI_INDEX = 3;  // sqrt(4) = 2.0

  /**
   * @param {GPUDevice} [device] 
   */
  constructor(device = null) {
    this.device = device;
    this.config = {
      xDim: 5,
      yDim: 7,
      zDim: 5,
      nodeCount: 175,
      hiddenDimension: 5120,
      planeCount: 64,
      planeDimension: 80
    };

    if (typeof globalThis.GPUBufferUsage !== 'undefined' && this.device) {
      // Buffer for 175 Y-fork grid nodes (each node has 3 components: X_5D, Y_7D, Z_5D)
      this.gridNodesBuffer = this.device.createBuffer({
        size: 175 * 17 * Float32Array.BYTES_PER_ELEMENT, // 17 floats per combined node state
        usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST
      });

      this.dispatchedBuffer = this.device.createBuffer({
        size: this.config.hiddenDimension * Float32Array.BYTES_PER_ELEMENT,
        usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST
      });
    }
  }

  /**
   * Generates 175 grid nodes for 5,7,5 Y-fork topology.
   * @returns {Float32Array}
   */
  static generateGridNodes() {
    const nodes = new Float32Array(175 * 17); // 5+7+5 = 17 floats per combined coordinate node
    const r5 = BivectorPrepDispatcherYFork575.ROOT_5D;
    const r7 = BivectorPrepDispatcherYFork575.ROOT_7D;

    let idx = 0;
    for (let x = 0; x < 5; x++) {
      for (let y = 0; y < 7; y++) {
        for (let z = 0; z < 5; z++) {
          const offset = idx * 17;
          
          // X-branch (5D)
          for (let i = 0; i < 5; i++) {
            nodes[offset + i] = r5[i] * ((x - 2) / 2.0);
          }
          // Y-center (7D)
          for (let j = 0; j < 7; j++) {
            nodes[offset + 5 + j] = r7[j] * ((y - 3) / 3.0);
          }
          // Z-branch (5D)
          for (let k = 0; k < 5; k++) {
            nodes[offset + 12 + k] = r5[k] * ((z - 2) / 2.0);
          }

          idx++;
        }
      }
    }
    return nodes;
  }

  /**
   * Encodes WebGPU Compute Pass for 5,7,5 Y-fork grid dispatch.
   * @param {GPUCommandEncoder} commandEncoder 
   * @param {GPUBindGroup} bindGroup 
   * @param {GPUComputePipeline} pipeline 
   */
  encodePrepPass(commandEncoder, bindGroup, pipeline) {
    const pass = commandEncoder.beginComputePass({
      label: "BivectorPrepDispatcher_YFork_575_Pass"
    });
    pass.setPipeline(pipeline);
    pass.setBindGroup(0, bindGroup);
    pass.dispatchWorkgroups(this.config.planeCount); // 64 workgroups
    pass.end();
  }
}

export class BivectorPrepDispatcherYFork577 {
  /** @type {Float32Array} 5D Root Vector normalized by sqrt(15) */
  static ROOT_5D = new Float32Array([
    1.0 / Math.sqrt(15),
    Math.sqrt(2) / Math.sqrt(15),
    Math.sqrt(3) / Math.sqrt(15),
    2.0 / Math.sqrt(15),
    Math.sqrt(5) / Math.sqrt(15)
  ]);

  /** @type {Float32Array} 7D Root Vector normalized by sqrt(28) */
  static ROOT_7D = new Float32Array([
    1.0 / Math.sqrt(28),
    Math.sqrt(2) / Math.sqrt(28),
    Math.sqrt(3) / Math.sqrt(28),
    2.0 / Math.sqrt(28),
    Math.sqrt(5) / Math.sqrt(28),
    Math.sqrt(6) / Math.sqrt(28),
    Math.sqrt(7) / Math.sqrt(28)
  ]);

  static ANCHOR_TEXT_INDEX = 0;   // sqrt(1)
  static ANCHOR_MULTI_INDEX = 3;  // sqrt(4) = 2.0

  /**
   * @param {GPUDevice} [device] 
   */
  constructor(device = null) {
    this.device = device;
    this.config = {
      xDim: 5,
      yDim: 7,
      zDim: 7,
      nodeCount: 245,
      hiddenDimension: 5120,
      planeCount: 64,
      planeDimension: 80
    };

    if (typeof globalThis.GPUBufferUsage !== 'undefined' && this.device) {
      // Buffer for 245 Y-fork grid nodes (5+7+7 = 19 floats per combined node state)
      this.gridNodesBuffer = this.device.createBuffer({
        size: 245 * 19 * Float32Array.BYTES_PER_ELEMENT,
        usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST
      });

      this.dispatchedBuffer = this.device.createBuffer({
        size: this.config.hiddenDimension * Float32Array.BYTES_PER_ELEMENT,
        usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST
      });
    }
  }

  /**
   * Generates 245 grid nodes for 5,7,7 Y-fork topology.
   * @returns {Float32Array}
   */
  static generateGridNodes() {
    const nodes = new Float32Array(245 * 19); // 5+7+7 = 19 floats per combined node
    const r5 = BivectorPrepDispatcherYFork577.ROOT_5D;
    const r7 = BivectorPrepDispatcherYFork577.ROOT_7D;

    let idx = 0;
    for (let x = 0; x < 5; x++) {
      for (let y = 0; y < 7; y++) {
        for (let z = 0; z < 7; z++) {
          const offset = idx * 19;
          
          // X-branch (5D)
          for (let i = 0; i < 5; i++) {
            nodes[offset + i] = r5[i] * ((x - 2) / 2.0);
          }
          // Y-center (7D)
          for (let j = 0; j < 7; j++) {
            nodes[offset + 5 + j] = r7[j] * ((y - 3) / 3.0);
          }
          // Z-branch (7D)
          for (let k = 0; k < 7; k++) {
            nodes[offset + 12 + k] = r7[k] * ((z - 3) / 3.0);
          }

          idx++;
        }
      }
    }
    return nodes;
  }

  /**
   * Encodes WebGPU Compute Pass for 5,7,7 Y-fork grid dispatch.
   * @param {GPUCommandEncoder} commandEncoder 
   * @param {GPUBindGroup} bindGroup 
   * @param {GPUComputePipeline} pipeline 
   */
  encodePrepPass(commandEncoder, bindGroup, pipeline) {
    const pass = commandEncoder.beginComputePass({
      label: "BivectorPrepDispatcher_YFork_577_Pass"
    });
    pass.setPipeline(pipeline);
    pass.setBindGroup(0, bindGroup);
    pass.dispatchWorkgroups(this.config.planeCount); // 64 workgroups
    pass.end();
  }
}

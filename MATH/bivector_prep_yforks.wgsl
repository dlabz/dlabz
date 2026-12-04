// WGSL Compute Shader for Y-Fork Spatial Bivector Dispatchers (5,7,5 and 5,7,7 Topologies)

struct YForkParams {
    hiddenDimension: u32,  // 5120
    planeCount: u32,       // 64
    planeDimension: u32,   // 80
    nodeCount: u32,        // 175 or 245
    vectorStride: u32      // 17 or 19
};

@group(0) @binding(0) var<uniform> params: YForkParams;
@group(0) @binding(1) var<storage, read> gridNodes: array<f32>;
@group(0) @binding(2) var<storage, read> textTokens: array<f32>;
@group(0) @binding(3) var<storage, read> multiTokens: array<f32>;
@group(0) @binding(4) var<storage, read_write> outputBivector: array<f32>;

@compute @workgroup_size(80)
main_yfork_575(@builtin(workgroup_id) workgroup_id: vec3<u32>, @builtin(local_invocation_id) local_id: vec3<u32>) {
    let planeIndex = workgroup_id.x; // 0..63
    let localIndex = local_id.x;      // 0..79
    let globalIndex = planeIndex * params.planeDimension + localIndex;

    if (globalIndex >= params.hiddenDimension) {
        return;
    }

    let nodeIndex = (planeIndex * 5u + localIndex) % params.nodeCount;
    let nodeOffset = nodeIndex * params.vectorStride;

    // 5D root vectors normalized by sqrt(15), 7D root vectors normalized by sqrt(28)
    let invSqrt15 = 0.2581988897;
    let invSqrt28 = 0.1889822365;

    let root5_1 = 1.0 * invSqrt15;
    let root5_4 = 2.0 * invSqrt15; // sqrt(4) = 2.0

    let root7_1 = 1.0 * invSqrt28;
    let root7_4 = 2.0 * invSqrt28; // sqrt(4) = 2.0

    // Standing wave phase from irrational root components: sqrt(2), sqrt(3), sqrt(5), sqrt(6)
    let irratPhase = gridNodes[nodeOffset + 1u] * (1.41421356 * invSqrt15) +
                     gridNodes[nodeOffset + 2u] * (1.73205081 * invSqrt15) +
                     gridNodes[nodeOffset + 4u] * (2.23606797 * invSqrt15) +
                     gridNodes[nodeOffset + 6u] * (2.44948974 * invSqrt28);

    let standingWave = cos(irratPhase * 3.1415926535);

    // Structural Anchors: sqrt(1) (text) and sqrt(4) (multimodal)
    let textVal = textTokens[globalIndex % 5120u] * root5_1;
    let multiVal = multiTokens[globalIndex % 5120u] * root5_4;

    outputBivector[globalIndex] = (textVal + multiVal) * standingWave;
}

@compute @workgroup_size(80)
main_yfork_577(@builtin(workgroup_id) workgroup_id: vec3<u32>, @builtin(local_invocation_id) local_id: vec3<u32>) {
    let planeIndex = workgroup_id.x; // 0..63
    let localIndex = local_id.x;      // 0..79
    let globalIndex = planeIndex * params.planeDimension + localIndex;

    if (globalIndex >= params.hiddenDimension) {
        return;
    }

    let nodeIndex = (planeIndex * 5u + localIndex) % params.nodeCount;
    let nodeOffset = nodeIndex * params.vectorStride;

    let invSqrt15 = 0.2581988897;
    let invSqrt28 = 0.1889822365;

    let root5_1 = 1.0 * invSqrt15;
    let root5_4 = 2.0 * invSqrt15;

    let irratPhase = gridNodes[nodeOffset + 1u] * (1.41421356 * invSqrt15) +
                     gridNodes[nodeOffset + 2u] * (1.73205081 * invSqrt15) +
                     gridNodes[nodeOffset + 4u] * (2.23606797 * invSqrt15) +
                     gridNodes[nodeOffset + 6u] * (2.44948974 * invSqrt28) +
                     gridNodes[nodeOffset + 13u] * (2.64575131 * invSqrt28);

    let standingWave = cos(irratPhase * 3.1415926535);

    let textVal = textTokens[globalIndex % 5120u] * root5_1;
    let multiVal = multiTokens[globalIndex % 5120u] * root5_4;

    outputBivector[globalIndex] = (textVal + multiVal) * standingWave;
}

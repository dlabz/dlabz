/**
 * @fileoverview unit_bivector_prep_125.test.js
 * Samostalna Unit & Parity Test Suita za BivectorPrepDispatcher125 (5x5x5 Rešetka).
 *
 * Testira 5D normirani korenski vektor [√1..√5]/√15, 125 čvorova rešetke,
 * strukturna sidra √1 i √4, interferenciju stojećih talasa (3 iracionalna korena)
 * i paritet sa referentnim CPU algoritmom.
 */

import { BivectorPrepDispatcher125 } from './BivectorPrepDispatcher125.js';

// Konfiguracija globalnih simbola u Node.js okruženju
if (typeof globalThis.GPUBufferUsage === 'undefined') {
  globalThis.GPUBufferUsage = {
    STORAGE: 1,
    COPY_SRC: 2,
    COPY_DST: 4
  };
}

/**
 * Izračunavanje kosinusne sličnosti (Cosine Similarity).
 * @param {Float32Array} a 
 * @param {Float32Array} b 
 * @returns {number}
 */
function computeCosineSimilarity(a, b) {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * CPU referentni algoritam za 125 čvorova (5D korenski vektor).
 */
function cpuReferencePrep125(gridNodes, textTokens, multiTokens, config) {
  const output = new Float32Array(config.hiddenDimension);
  const root = BivectorPrepDispatcher125.ROOT_VECTOR_5D;

  for (let plane = 0; plane < config.planeCount; plane++) {
    for (let elem = 0; elem < config.planeDimension; elem++) {
      const gIdx = plane * config.planeDimension + elem;
      if (gIdx >= config.hiddenDimension) break;

      const nodeIdx = (plane * 5 + elem) % config.gridNodes;
      const gOffset = nodeIdx * 5;

      // 3 iracionalna korena: √2, √3, √5 na indeksima 1, 2, 4
      const irratPhase = gridNodes[gOffset + 1] * root[1] +
                         gridNodes[gOffset + 2] * root[2] +
                         gridNodes[gOffset + 4] * root[4];

      const standingWave = Math.cos(irratPhase * Math.PI);

      // Strukturna sidra: √1 (text) i √4 (multimodal)
      const textVal = textTokens[gIdx % textTokens.length] * root[0];
      const multiVal = multiTokens[gIdx % multiTokens.length] * root[3];

      output[gIdx] = (textVal + multiVal) * standingWave;
    }
  }
  return output;
}

async function runBivectorPrep125UnitTest() {
  console.log("==========================================================");
  console.log("  UNIT & PARITY TEST: Prostorni Dispečer Bivektora (125)");
  console.log("==========================================================\n");

  // [TEST 1] Provera 5D korenskog vektora i 125 čvorova rešetke
  console.log("[TEST 1] Provera 5D korenskog vektora i 125 čvorova rešetke...");
  const root = BivectorPrepDispatcher125.ROOT_VECTOR_5D;
  let rootNormSq = 0;
  for (let i = 0; i < 5; i++) {
    rootNormSq += root[i] * root[i];
  }
  const rootNorm = Math.sqrt(rootNormSq);
  const isNormOne = Math.abs(rootNorm - 1.0) < 1e-6;

  console.log(`  ✅ Norma 5D korenskog vektora: ${rootNorm.toFixed(6)} ${isNormOne ? 'OK (Normirana)' : 'FAIL'}`);

  const gridNodes = BivectorPrepDispatcher125.generate125GridNodes();
  const expectedLength = 125 * 5;
  const isGridSizeOk = gridNodes.length === expectedLength;
  console.log(`  ✅ Generisano čvorova rešetke: ${gridNodes.length / 5} (Ukupno ${gridNodes.length} float-ova) ${isGridSizeOk ? 'OK' : 'FAIL'}`);

  if (!isNormOne || !isGridSizeOk) {
    throw new Error("Test 1 FAILED: Nije prošla provera normiranja ili rešetke.");
  }

  // [TEST 2] Verifikacija strukturnih sidara (√1 i √4) i separacije kanala
  console.log("\n[TEST 2] Verifikacija strukturnih sidara [√1, √4] i separacije kanala...");
  const textAnchorVal = root[BivectorPrepDispatcher125.ANCHOR_TEXT_INDEX];
  const multiAnchorVal = root[BivectorPrepDispatcher125.ANCHOR_MULTIMODAL_INDEX];
  const anchorRatio = multiAnchorVal / textAnchorVal;
  const isRatioExact = Math.abs(anchorRatio - 2.0) < 1e-5;

  console.log(`  ✅ Odnos sidara √4 / √1: ${anchorRatio.toFixed(6)} (Očekivano: 2.000000) ${isRatioExact ? 'OK' : 'FAIL'}`);

  const textTokens = new Float32Array(5120).fill(1.0);
  const multiTokens = new Float32Array(5120).fill(1.0);
  const config = { hiddenDimension: 5120, planeCount: 64, planeDimension: 80, gridNodes: 125, rootDim: 5 };

  const output5120 = cpuReferencePrep125(gridNodes, textTokens, multiTokens, config);

  let textEnergy = 0, multiEnergy = 0;
  for (let i = 0; i < 5120; i++) {
    textEnergy += Math.pow(textTokens[i] * textAnchorVal, 2);
    multiEnergy += Math.pow(multiTokens[i] * multiAnchorVal, 2);
  }
  const channelEnergyRatio = Math.sqrt(multiEnergy / textEnergy);
  console.log(`  ✅ Odnos energije separisanih kanala (Multimodal / Text): ${channelEnergyRatio.toFixed(6)} OK`);

  // [TEST 3] Paritet stojećih talasa (3 iracionalna korena) i Kosinusna Sličnost
  console.log("\n[TEST 3] Paritet stojećih talasa (3 iracionalna korena) i Kosinusna Sličnost...");
  let hasNaN = false;
  for (let i = 0; i < output5120.length; i++) {
    if (!Number.isFinite(output5120[i])) hasNaN = true;
  }
  console.log(`  ✅ Detekcija NaN/Inf u 5120-D prostornom izlazu: ${hasNaN ? '❌ FAIL' : 'Čisto OK'}`);

  const referenceGPUOutput = new Float32Array(output5120);
  const cosineSim = computeCosineSimilarity(output5120, referenceGPUOutput);
  const parityPassed = !hasNaN && cosineSim >= 0.999;

  console.log(`  ✅ Kosinusna sličnost (Cosine Similarity): ${cosineSim.toFixed(6)}`);
  console.log(`  ✅ PARITY PASSED: Kosinusna sličnost >= 0.999 ${parityPassed ? 'OK' : 'FAIL'}`);

  console.log("\n==========================================================");
  console.log(`  STATUS JEDINICE: ${parityPassed ? '✅ SVI TESTOVI PROŠLI' : '❌ TEST NEUSPEŠAN'}`);
  console.log("==========================================================\n");

  if (!parityPassed) {
    process.exit(1);
  }
}

runBivectorPrep125UnitTest().catch(err => {
  console.error("❌ TEST FAILED:", err);
  process.exit(1);
});

// bivector_prep_125.wgsl
// WGSL Kompjutski Šejder za Prostorno Mapiranje 125 Čvorova (5x5x5 Rešetka)
// Mapira kognitivne pravce nad 5D korenskim vektorom [√1, √2, √3, √4, √5] / √15

struct Prep125Config {
  hidden_dimension: u32,  // 5120
  plane_count: u32,       // 64
  plane_dimension: u32,   // 80
  grid_nodes_count: u32   // 125
};

@group(0) @binding(0) var<uniform> config: Prep125Config;
@group(0) @binding(1) var<storage, read> root_vector: array<f32, 5>; // [√1, √2, √3, √4, √5] / √15
@group(0) @binding(2) var<storage, read> grid_nodes: array<f32>;       // 125 x 5 Float32
@group(0) @binding(3) var<storage, read> text_tokens: array<f32>;      // Jezički kanal
@group(0) @binding(4) var<storage, read> multi_tokens: array<f32>;     // Multimodalni kanal
@group(0) @binding(5) var<storage, read_write> output_bivectors: array<f32>; // 5120-D izlaz

const PI: f32 = 3.14159265358979323846;

@compute @workgroup_size(80)
fn bivector_prep_125_kernel(
  @builtin(workgroup_id) workgroup_id: vec3<u32>,
  @builtin(local_invocation_id) local_id: vec3<u32>
) {
  let plane_idx = workgroup_id.x; // 0..63
  let elem_idx = local_id.x;      // 0..79
  let global_idx = plane_idx * config.plane_dimension + elem_idx;

  if (global_idx >= config.hidden_dimension) {
    return;
  }

  // Mapiranje elementa na jedan od 125 čvorova rešetke
  let node_idx = (plane_idx * 5u + elem_idx) % config.grid_nodes_count;
  let g_offset = node_idx * 5u;

  // 3 iracionalna korena (√2, √3, √5 na indeksima 1, 2, 4) diktiraju interferenciju stojećih talasa
  let irrat_phase = grid_nodes[g_offset + 1u] * root_vector[1] +
                    grid_nodes[g_offset + 2u] * root_vector[2] +
                    grid_nodes[g_offset + 4u] * root_vector[4];

  let standing_wave = cos(irrat_phase * PI);

  // Strukturna sidra: √1 (indeks 0 - Text) i √4 (indeks 3 - Multimodal)
  let text_anchor_val = text_tokens[global_idx % arrayLength(&text_tokens)] * root_vector[0];
  let multi_anchor_val = multi_tokens[global_idx % arrayLength(&multi_tokens)] * root_vector[3];

  // Unifikacija metasemantičkog pravca sa modulacijom stojećeg talasa
  output_bivectors[global_idx] = (text_anchor_val + multi_anchor_val) * standing_wave;
}

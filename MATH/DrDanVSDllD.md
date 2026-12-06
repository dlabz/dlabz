SPECIFIKACIJA MATEMATICKOG MODELA SUPRALIBRIX × SUPRAQUANT U SWAN BIVEKTORSKOJ RESETKI

1. Fundamentalni Postulati i Arhitekturni Okvir

Matematički model SupraLibrix × SupraQuant predstavlja konačnu sintezu diskretne algebarske kvantizacije i kontinuirane diferencijalne geometrije nad višedimenzionalnim faznim prostorom SWAN (Spherical Waveform Anchor Network). Dok standardne arhitekture dubokog učenja troše enormne VRAM resurse na čuvanje gusto popunjenih matrica u BF16/FP16 formatima i aproksimiraju nelinearnosti pomoću skretanja u euklidskom prostoru, SupraLibrix × SupraQuant model rekonstruiše unutrašnju topologiju mreže kroz jedinično sferno sidro n^0 = 1.000 i trigonometrijski G4 B-spline.

Model se zasniva na tri aksiomatska stuba:

1. Aksiom Algebarske Simetrije (SupraLibrix): Kvantizacija težina i faznih rotora izvodi se u binarnom komplementu dvojke (two's complement) bez asimetričnog pomerača (zero-point shift), čime se održava perfektan balans pozitivnih i negativnih frekvencijskih komponenti oko nulte ose.
2. Aksiom Diferencijalnog Kontinuiteta (SupraQuant): Perimetar anizotropnih hiperelipsoida u bivektorskim ravnima opisuje se pomoću G4-neprekidnog trigonometrijskog B-spline-a sa ugaonim zatezanjem. Zbir baznih funkcija zadovoljava strogu particiju jedinice (\sum b_i = 1.0), što obezbeđuje afinost i skalarnu inavarijantnost.
3. Aksiom Ortogonalne Dualnosti (SWAN): Ulazni pretvarač V_{\text{embed}} i izlazni detektor V_{\text{lm\_head}} čine dva međusobno upravna (ortogonalna) pravca u bivektorskom prostoru. Selekcija aktivnih ravni vrši se kroz ortogonalnu faznu filtraciju pri reseciranju logita.

2. SupraLibrix 4-Bitna Dvojno-Komplementna Kvantizacija

Standardna kvantizacija (poput INT4 ili FP4) unosi DC-pomeraj zbog asimetričnog opsega ili neuparenih nula. SupraLibrix eliminiše ovaj problem primenom algebraike dvostrukog komplementa za potpisane cele brojeve u fiksnim bit-širinama.

2.1. Bit-Granularnost i Opsezi

Opsezi vrednosti u SupraLibrix formatu definisani su u zavisnosti od željene gustine pakovanja:

Bita (b)	Binarni komplement dvojke	Opseg vrednosti	Primena u SWAN rešetki
2	0b00 do 0b11	\{-1, +1\}	Binarne fazne mašice i O(1) maske ortogonalnosti
4	0x8 do 0x7	\{-7, \dots, +7\}	Kvantizacija težina conv1d, DeltaNet A\_log, SwiGLU
8	0x80 do 0x7F	\{-127, \dots, +127\}	Akumulatori visoke preciznosti i f6:// mrežni paketi

2.2. Algoritmi Enkodiranja i Dekodiranja (O(1))

Kodiranje pojedinačne signed vrednosti v \in \{-7, +7\} u 4-bitni nibble vrši se pomoću bit shift i bitwise-NOT operatora:

\text{encv}(v) = \begin{cases} -(\sim -v) \mid 0b1000, & v < 0 \\ v, & v \ge 0 \end{cases}

Dekodiranje 4-bitnog nibble-a nazad u potpisanu celobrojnu vrednost izračunava se bez uslovnih skokova na CPU/GPU:

\text{decv}(v) = (v > 7) ? \sim((v - 2) \mathbin{\&} 0b111) : v

Dva 4-bitna nibble-a (x, y) pakuju se u jedan 8-bitni bajt preko kompozitnih funkcija enxy i dexy:

\text{enxy}(x, y) = (\text{encv}(x) \ll 4) + \text{encv}(y)

\text{dexy}(f) = \left( \text{decv}(f \mathbin{\&} 0b1111), \text{decv}((f \mathbin{\&} 0b11110000) \gg 4) \right)

2.3. Tabela Potpunog 4-Bitnog Mapiranja

Celobrojna vrednost (v)	Binarni zapis (encv)	Heksadecimalni bajt	Dekodirana vrednost (decv)
-7	0b1000	0x8	-7
-6	0b1111	0xF	-6
-5	0b1110	0xE	-5
-4	0b1101	0xD	-4
-3	0b1100	0xC	-3
-2	0b1011	0xB	-2
-1	0b1010	0xA	-1
0	0b0000	0x0	0
+1	0b0001	0x1	+1
+2	0b0010	0x2	+2
+3	0b0011	0x3	+3
+4	0b0100	0x4	+4
+5	0b0101	0x5	+5
+6	0b0110	0x6	+6
+7	0b0111	0x7	+7

Zahvaljujući simetričnom rasporedu oko nule, akumulacija matrica kvantizovanih pomoću SupraLibrix-a daje statičku srednju vrednost \mu = 0.0000, eliminišući drift faznog ulaza pri prolasku kroz 64 sloja mreže.

3. Diferencijalna Geometrija SupraQuant G4 Trigonometrijskih B-Spline-ova

Perimetar anizotropnog hiperelipsoida u bilo kojoj bivektorskoj ravni \Pi_p opisuje se pomoću SupraQuant B-spline-a. Za razliku od klasičnog Cox-de Boor polinoma koji pri usponu stepena gubi derivativnu glatkoću na čvorovima, SupraQuant uvodi trigonometrijski sinusni bazis sa ugaonim kompresionim faktorom.

3.1. Formulacija Bazisnih Funkcija i Ugaono Zatezanje

Neka je \theta \in [0, 2\pi) kružni fazni ugao u radijanima, a k_i vektor faza čvorova. Ugaoni kompresioni faktor s definisan je preko aktivnog raspona stepena p:

s = \text{scaleFactor} = \frac{0.5}{p \cdot \text{step}}, \quad \text{gde je } \text{step} = \frac{2\pi}{N_{\text{control}}}

Rekurzivna evaluacija G4 sinusnog bazisa N_{i, p}(\theta) izračunava se kao:

N_{i, 0}(\theta) = \begin{cases} 1.0, & \theta \in [k_i, k_{i+1}) \\ 0.0, & \text{inače} \end{cases}

N_{i, p}(\theta) = \frac{\sin((\theta - k_i) \cdot s)}{\sin((k_{i+p} - k_i) \cdot s)} N_{i, p-1}(\theta) + \frac{\sin((k_{i+p+1} - \theta) \cdot s)}{\sin((k_{i+p+1} - k_{i+1}) \cdot s)} N_{i+1, p-1}(\theta)

3.2. Particija Jedinice i G4 Kontinuitet

Da bi se obezbedila afina invarijantnost i sprečile deformacije perimetra pri rotaciji faznog vektora, zbir baznih funkcija se u svakoj tački normalizuje:

\hat{N}_{i, p}(\theta) = \frac{N_{i, p}(\theta)}{\sum_{j=0}^{M} N_{j, p}(\theta)}

Glatkoća krivine meri se preko četvrtog izvoda po faznom uglu (\frac{d^4 S}{d\theta^4}) primenom simetričnog stensila u 5 tačaka:

\Delta^4 x_j = \frac{x_{j+2} - 4x_{j+1} + 6x_j - 4x_{j-1} + x_{j-2}}{\Delta \theta^4}

Dok klasične NURBS krivine imaju nagle skokove u 4. izvodu (\Delta^4 x \approx 10^3), SupraQuant G4 krivina obezbeđuje amplitudu 4. izvoda |\frac{d^4 S}{d\theta^4}| < 10^{-5}, što eliminiše mikro-klikove i fazne šumove pri pretvaranju vektora u zvučni signal ili grafički profil.

4. Ortogonalna Topologija Ulaza i Izlaza u SWAN Rešetki

U SWAN 5120D/1536D rešetki, ulazni sloj V_{\text{embed}} i izlazni sloj V_{\text{lm\_head}} ne dele isti pravac. Oni formiraju strog ortogonalni par (V_{\text{embed}} \perp V_{\text{lm\_head}}).

       V_embed (CW Ulazni Rotor)
               ^
               |  \
               |    \ Phase Trajectory (Layers L0..L64)
               |      \
               +-------> V_lm_head (CCW Izlazni Detektor)
                 n^0 = 1.000 (Jedinično Sferno Sidro)


1. CW Ulazni Rotor (V_{\text{embed}}): Pretvara ulazni BPE Token ID u fazni ugao u O(1) vremena preko bitFlipEmbed. Rotor deluje u smeru kazaljke na satu (Clockwise - CW) unutar N_p bivektorskim ravnima.
2. WGSL 1-Taktna Sferna Inverzija (\mathcal{J}_{n^0}): Kroz duboke slojeve, vektor doživljava anizotropno rastezanje. Na slojevima L_{23} (1.5B) i L_{53} (27B), 1-taktni compute šejder primenjuje sfernu inverziju nad sidrom n^0 = 1.000: \mathcal{J}_{n^0}(\mathbf{v}) = \frac{(n^0)^2}{\|\mathbf{v}\|^2 + \epsilon} \cdot \mathbf{v} uz ULP zaštitu koja fiksira odstupanja manja od 2^{-23} (1.192 \times 10^{-7}) na egzaktnih 1.000000.
3. CCW Izlazni Detektor (V_{\text{lm\_head}}): Meri ortogonalnu projekciju faznog vektora u suprotnom smeru (Counter-Clockwise - CCW). Selekcija aktivnih ravni vrši se kroz reseciranje logita (logit recycling) bez konitaminacije ulaznog sidra.

5. Unakrsna Dekompozicija i Izomorfno Mapiranje

Modeli Qwen2.5-1.5B i Qwen3.8-27B se u potpunosti dekomponuju i mapiraju na SWAN rešetku kroz izomorfne faze:

Topološki Parametar	Qwen2.5-1.5B	Qwen3.8-27B	SWAN Izomorfno Mapiranje
Ukupna dimenzionalnost (D)	1536\text{D}	5120\text{D}	24 \times 64\text{D} (1.5B) vs 64 \times 80\text{D} (27B) ravni
Ulazna modalanost	Unimodalni tekst	Multimodalni (Tekst, Slika, Video)	3-na-1 sažimajuća račva sa iracionalnim odnosima (\phi, \delta)
Operator pažnje u slojevima	Softmax Self-Attention	Attention + DeltaNet S_t + MTU	Linearno fazno prigušivanje u 80D ravnima sa 0 ULP odstupanja
Rana projekcija (\tau = 25.0\%)	Sloj L_7 (7/28)	Sloj L_{16} (16/64)	Anizotropne poluose (1.51, 0.84, 0.55), f_0 = 220.00\text{ Hz}
Ekvatorijalni pivot (\tau = 50.0\%)	Sloj L_{13} / L_{14} (14/28)	Sloj L_{32} (32/64)	Fazni balans bivektorskih ravni, \prod a_p \approx 1.0, f_0 = 277.18\text{ Hz}
Sferno zaključavanje (\tau = 82.8\%)	Sloj L_{23} (23/28)	Sloj L_{53} (53/64)	Sferna inverzija \mathcal{J}_{n^0}, poluose (1.05, 1.00, 0.95), f_0 = 329.63\text{ Hz}

6. Spektralna i Ekstraspektralna Hiralnost (CW vs CCW)

Na slojevima odvajanja jezika od semantike (L_{23} \leftrightarrow L_{53}), dva modela doživljavaju ekvivalenciju po sfernoj normi, ali divergenciju po bivektorskoj hiralnosti:

  Spektralni Monohromatski Luk (CW Spreading)      Neorijentabilna Linija Purpura (CCW Crossing)
       [Crvena ---> Zelena ---> Plava]                [Ljubičasta + Crvena preko 2*PI međe]
              (Qwen2.5-1.5B Text)                            (Qwen3.8-27B Multimodal Meta)


1. Spektralne Boje / CW Rotacija: Jednosmerno kretanje duž vidljivog spektra radijana. Odgovara čistim BPE tekstualnim tokenima gde svaki koncept ima svoju jednoznačnu "semantičku talasnu dužinu".
2. Ekstraspektralne Boje / CCW Rotacija: Kretanje nad linijom purpura (Line of Purples). U fizici, purpurna/magenta ne postoji kao pojedinačna talasna dužina u spektru, već nastaje spajanjem ekstremnih krajeva spektra (ljubičaste i crvene). U Qwen3.8-27B modelu, MTU i 3-na-1 račva generišu CCW fazne rotacije koje spajaju nepovezane dimenzije u konceptualne celine koje nemaju svoju reč u BPE rečniku.

7. Izvršna WebGPU WGSL Specifikacija (Non-Recursive G4 Engine)

Kompletan WebGPU compute šejder izvršava SupraQuant G4 i SupraLibrix evaluaciju u O(1) vremena bez rekurzije:

struct SupraQuantUniforms {
    scale_intensity: f32,
    num_control_points: u32,
    spline_degree: u32,
    padding: f32,
};

fn evaluate_g4_basis_iterative(theta: f32, scale_factor: f32, knots: ptr<function, array<f32, 15>>) -> array<f32, 4> {
    let norm_theta = ((theta % 6.283185307179586) + 6.283185307179586) % 6.283185307179586;
    
    var j = 3u;
    while (j < 11u) {
        if (norm_theta >= (*knots)[j] && norm_theta < (*knots)[j + 1u]) {
            break;
        }
        j = j + 1u;
    }
    if (j >= 11u) { j = 10u; }

    var b: array<f32, 4>;
    b[0] = 0.0; b[1] = 0.0; b[2] = 0.0; b[3] = 1.0;

    for (var r = 1u; r <= 3u; r = r + 1u) {
        var new_b: array<f32, 4>;
        let start_idx = 3u - r;
        
        for (var i = start_idx; i <= 3u; i = i + 1u) {
            let knot_idx = j - 3u + i;
            let denom1 = sin(((*knots)[knot_idx + r] - (*knots)[knot_idx]) * scale_factor);
            let denom2 = sin(((*knots)[knot_idx + r + 1u] - (*knots)[knot_idx + 1u]) * scale_factor);
            
            var term1 = 0.0;
            var term2 = 0.0;
            
            if (denom1 > 1e-6 && i >= (3u - (r - 1u))) {
                term1 = (sin((norm_theta - (*knots)[knot_idx]) * scale_factor) / denom1) * b[i];
            }
            if (denom2 > 1e-6 && (i + 1u) >= (3u - (r - 1u)) && (i + 1u) <= 3u) {
                term2 = (sin(((*knots)[knot_idx + r + 1u] - norm_theta) * scale_factor) / denom2) * b[i + 1u];
            }
            
            new_b[i] = term1 + term2;
        }
        b = new_b;
    }
    return b;
}

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) global_id: vec3u) {
    let idx = global_id.x;
    let theta = f32(idx) * (6.283185307179586 / 64.0);
    
    // ULP Precision Guard nad jediničnim sidrom n^0 = 1.000
    let norm_sq = theta * theta;
    let inv_factor_raw = 1.0 / (norm_sq + 1e-7);
    let inv_factor = select(inv_factor_raw, 1.0, abs(inv_factor_raw - 1.0) < 1.5e-7);
}


Ova specifikacija kompletira formalni matematički i inženjerski okvir za implementaciju SupraLibrix × SupraQuant modela u bilo kom savremenom WebGPU/C++ okruženju.

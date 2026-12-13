# Text/notation audit: A-Level sets 2-5

Scope: every text question in sets 2-5. Only these files have any: 68-math1, 68-math2, 68-phy, 68-chem, 69-math1, 69-math2, 69-phy, 69-chem and 69-sci (69-sci has S2-S3 only). The bio, soc, thai and eng files have no text questions in sets 2-5. Keys for math, physics and chemistry were recomputed in python or by hand. Anything not listed below passed.

Global note (notation): the minus sign is a mix of hyphen "-" and en dash "–" (for example "q(2) = -1", "[-2, 42)", "E° = -0.13 V"). Normalise every numeric minus sign to "–" so that FRAC/nb() treat them consistently.

| ID | category | problem | suggested exact fix |
|---|---|---|---|
| 68-math1/S2/Q9 | key-wrong | det(B+C) = −4·det(A) ≠ 0 (checked numerically), so statement ค is false. The correct answer is choice 4, not 1. | key → 4 ("ข้อความ ก. และ ข. ถูกเพียงสองข้อ") |
| 69-math1/S3/Q3 | key-wrong | The premises p∨q, ~p, q→r force p=F, q=T, r=T. Then "p → ~r" also follows, so all 5 conclusions are valid and no choice is "not valid". | choice 1: "ผล ~r" (invalid; keep it as the key) |
| 69-math2/S4/Q21 | key-wrong | Data "5, 7, x, 12, 16, 21, 23" with key x = 14 breaks the stated sorted order. After re-sorting, median = 14 = mean, so the condition fails. | data → "5, 7, x, 12, 16, 21, 25"; key → choice "12" (x = 12: mean 14 = median 12 + 2) |
| 68-phy/S3/Q8 | key-wrong | d/λ = 5.00 exactly, so the 5th order is at 90° and never reaches the screen. The count is 9, not 11. | key → choice 5 (9 แนว), or change d so that d/λ is not an integer (e.g. d/λ = 5.2 → 11) |
| 68-math1/S2/Q18 | duplicate | Choice 5 "6(3/5)²(2/5)²" equals the key (choice 2), so there are two correct answers. | choice 5: "4(2/5)²(3/5)²" |
| 68-math1/S4/Q17 | duplicate | Choice 3 "4320" and choice 4 "6×6! = 4320" are the same value. | choice 4: "6×7! = 30240" |
| 68-math1/S5/Q17 | duplicate | Choice 1 "5×5! = 600" and choice 2 "600" are the same value. | choice 1: "5×6! = 3600" |
| 68-math2/S2/Q11 | duplicate | Choice "-0" duplicates choice "0". | "-0" → "–0.5" |
| 68-math1/S2/Q25 | duplicate | A choice reads "-0". | "-0" → "0" (or a distinct distractor such as "–1") |
| 69-phy/S2/Q23 | duplicate | 0.980 vs 0.979 (key 5): the near-identical distractor is indistinguishable after rounding. | replace the 0.979 distractor with "1.96" |
| 69-phy/S4/Q23 | duplicate | 1.470 vs 1.469 (key 3), and 2.939 vs 2.940. | replace 1.469 → "0.735"; replace 2.939 → "4.41" |
| 69-phy/S5/Q23 | duplicate | 3.920 vs 3.916 (key 1). | replace 3.916 → "7.84" |
| 69-math2/S4/Q19 | duplicate | Choice 5 "ยอดขายของยี่ห้อ B สูงสุดในภาคใต้" is also true (south: B 110 > 90 > 60), so there are two correct answers. | choice 5: "ยอดขายของยี่ห้อ A สูงสุดในภาคใต้" |
| 69-chem/S4/Q3 | ambiguous | Factual error: ²²²Rn is an α emitter, not a β emitter. | "สาร <sup>222</sup>Rn สลายตัวให้รังสีแอลฟา ..." |
| 68-math2/S2/Q24 | ambiguous | range/classes = 32/4 = 8 exactly, but the key uses width 9. Taking the width as 8 gives choice 2. | append "(ถ้าหารลงตัวให้บวกเพิ่ม 1 กำหนดความกว้างอันตรภาคชั้นเท่ากับ 9)" |
| 68-phy/S5/Q7 | ambiguous | A wavefront at 90° to the boundary is physically impossible. | change "90°" to "60°" (the answer stays 40√3, key 5) |
| 68-chem/S4/Q26 | ambiguous | The keyed answer is an ethanol solution, which is volatile and contradicts "ตัวถูกละลายไม่ระเหย". | replace the ethanol solute with "กลีเซอรอล 36.8 g ในน้ำ 100 g" |
| 68-chem/S2/Q14, S3/Q11, S4/Q11, S5/Q11 | ambiguous | "ในสารละลายผสม CH₃COOH มีความเข้มข้นเท่าใด" can be read as the concentration in the mixture rather than the original stock. | "...ในสารละลายผสม สารละลาย CH₃COOH ที่ใช้ตอนเริ่มต้นมีความเข้มข้นเท่าใด" |
| 69-chem/S2/Q12 | ambiguous | Says "ตามสมการ (ยังไม่ดุล)" but no equation is given. | "...อย่างสมบูรณ์ตามสมการ (ยังไม่ดุล) FeCl<sub>3</sub> + NaOH → Fe(OH)<sub>3</sub> + NaCl จะได้ตะกอน..." |
| 69-chem/S3/Q8 | ambiguous | Same: the equation is missing. | "...ตามสมการ (ยังไม่ดุล) AgNO<sub>3</sub> + CaCl<sub>2</sub> → AgCl + Ca(NO<sub>3</sub>)<sub>2</sub> จะได้ตะกอน..." |
| 69-chem/S4/Q8 | ambiguous | Same: the equation is missing. | "...ตามสมการ (ยังไม่ดุล) Pb(NO<sub>3</sub>)<sub>2</sub> + KI → PbI<sub>2</sub> + KNO<sub>3</sub> จะได้ตะกอน..." |
| 69-chem/S5/Q8 | ambiguous | Same: the equation is missing. | "...ตามสมการ (ยังไม่ดุล) BaCl<sub>2</sub> + Na<sub>2</sub>SO<sub>4</sub> → BaSO<sub>4</sub> + NaCl จะได้ตะกอน..." |
| 68-phy/S2/Q27, S4/Q27 | ambiguous | "ที่ตำแหน่งสูงสุด … 2.0 m/s ขณะเชือกอยู่ในแนวระดับ" reads as self-contradictory. | "...เมื่อวัตถุเคลื่อนลงมาถึงตำแหน่งที่เชือกอยู่ในแนวระดับ มีอัตราเร็ว 2.0 m/s แรงตึงเชือก..." |
| 69-math2/S5/Q21 | ambiguous | x = −7 conflicts with "เรียงจากน้อยไปมาก: 1, 3, x, …". | "ข้อมูล 7 ตัว: x, 1, 3, 8, 10, 15, 19 โดย x < 1 ..." |
| 69-math2/S5/Q27 | ambiguous | "(ถ้ามีหลายค่าให้ตอบค่าที่เป็นบวก)" is misleading because the answer is −486. | delete "(ถ้ามีหลายค่าให้ตอบค่าที่เป็นบวก)" |
| 69-math1/S3/Q25 | ambiguous | "ตั้งแต่ทำงานครบ 0 วัน" is garbled. | "ตั้งแต่เริ่มงานจนครบ 6 วัน" |
| 69-math1/S5/Q23 | ambiguous | Uses the decimal "23.3333" for an exact value. | "70/3" |
| 69-chem/S5/Q25 | ambiguous | "ความดันบรรยากาศ ณ ถังแก๊สผสม" is nonsensical wording. | "แก๊สผสมในถังมีความดัน 1.2 atm หากเก็บแก๊สจากถังใส่กระป๋องปิดสนิท ... ความดันย่อยของแก๊สออกซิเจนในถัง เป็นกี่ mmHg" |
| 69-chem/S5/Q24 | ambiguous | Br₂ is a liquid at standard state, so the Born–Haber cycle also needs vaporisation. Using the bond energy alone is an unstated assumption. | "พลังงานพันธะ Br<sub>2</sub>(g) = 224 (ไม่คิดพลังงานการกลายเป็นไอของ Br<sub>2</sub>)" |
| 68-phy/S2/Q3, S5/Q3, S5/Q14; 68-phy/S3/Q3, S4/Q14 | ambiguous | sin/cos of 53° (first group) and 37° (second group) are used but never given. | append "(กำหนด sin37° = 0.6, cos37° = 0.8)" |
| 69-phy/S2/Q2, S3/Q15, S5/Q15, S5/Q26 | ambiguous | cos53°, tan37°, cos37° and sin37° are used but not given. | append "(กำหนด sin37° = 0.6, cos37° = 0.8)" |
| 68-chem/S3/Q26 | ambiguous | Stated 100.25 °C, but 0.51 × 0.5 = 0.255, so the value is 100.255. | "100.26" |
| 69-phy/S4/Q3 | ambiguous | The exact answer is 0.125, but the choice shows "0.12". | choice "0.12" → "0.125" |
| 69-sci/S2/Q14 | ambiguous | In "หลังออกตัว 100 s" it is unclear which car's start is meant. | "...ถึงจุดหมายระยะ d พร้อมรถ A เมื่อเวลาผ่านไป 100 s หลังจากรถ B ออกตัว" |
| 69-math1/S3/Q7 | render | In "5<sup>x²</sup>/50 = 50/4<sup>x</sup>", FRAC stacks 50/4 and the &lt;sup&gt; is then applied to the whole fraction, so it displays as (50/4)^x. | "5<sup>x²</sup> · 4<sup>x</sup> = 2500" |
| 69-math1/S5/Q7 | render | Same with "10/8<sup>x</sup>": it displays as (10/8)^x. | "7<sup>x²</sup> · 8<sup>x</sup> = 100" |
| 68-math2/Q25–26 (S2–S5) | render | "1/3² … 1/3<sup>6</sup>" renders as (1/3)ⁿ. The value is equal, but it does not match the intended 1/(3ⁿ). Low severity. | "1/(3²) … 1/(3<sup>6</sup>)" |
| 68-phy/S5/Q23 | render | In choice "√2λ", conv() can pull λ under the radical. | "λ√2" |
| 69-phy/S5/Q2 | render | Choices "10.3923/g" and "20.7846/g" are decimal surds. | "6√3/g", "12√3/g" |
| 68-math1/S2/Q27 | notation | "2 – 1i" | "2 – i" |
| 68-math1/S5/Q27 | notation | "4 + 1i" | "4 + i" |
| 69-math1/S2/Q12 | notation | "\|z – 2 + 1i\|" | "\|z – 2 + i\|" |
| 68-math2/S3/Q7 | notation | "–x² + 1x + 6" | "–x² + x + 6" |
| 68-math2/S4/Q9 | notation | "1x + 3" | "x + 3" |
| 69-math2/S4/Q8 | notation | "1/(1x + 4)" | "1/(x + 4)" |
| 69-math1/S2/Q30, S5/Q30 | notation | A trailing "+ 0" term. | delete " + 0" |
| 69-math1/S3/Q30 | notation | "+ 0x" | delete " + 0x" |
| 69-math1/S4/Q30 | notation | "+ 0x²" | delete " + 0x²" |
| 69-math1/S4/Q13 | notation | "2π/6" is not reduced. | "π/3" |
| 68-chem/S4/Q13 | notation | "ΔE = +0" | "ΔE = 0" |
| 69-phy/S2–S5/Q17 | notation | e-notation: "9.1e-31", "1.67e-27", and choices "4.4e+06", "1.2e+05". | "9.1 × 10<sup>–31</sup>", "1.67 × 10<sup>–27</sup>", "4.4 × 10<sup>6</sup>", "1.2 × 10<sup>5</sup>" |
| 69-phy/S2–S5/Q23 | notation | e-notation: "2.0e+11 Pa", "1.0e-06 m²". | "2.0 × 10<sup>11</sup> Pa", "1.0 × 10<sup>–6</sup> m²" |
| 69-phy/S2–S5/Q25 | notation | e-notation: "4.0e+20", "3.156e+07". | "4.0 × 10<sup>20</sup>", "3.156 × 10<sup>7</sup>" |
| 69-phy/S2–S5/Q29 | notation | e-notation: "1.0e+05 Pa". | "1.0 × 10<sup>5</sup> Pa" |
| 68-math1/S2–S5/Q20; 69-math2/S2–S5/Q24 | notation | No space between the number and Thai text: "5เท่ากับ". | "5 เท่ากับ" |
| 68-math2/Q23 | notation | "ที่ 3ของ" | "ที่ 3 ของ" |
| 69-math1 (เขต questions) | notation | "เขตก", "เขตข", "เขตค" | "เขต ก", "เขต ข", "เขต ค" |
| 68-phy/Q22 | notation | Missing spaces: "frequency)เป็น", "W/hเป็น", "2xเป็น". | "frequency) เป็น", "W/h เป็น", "2x เป็น" |
| 68-phy/Q18 | notation | "ρ)มีค่า" | "ρ) มีค่า" |
| 69-phy/Q30 | notation | "ที่ 2ไปยัง" | "ที่ 2 ไปยัง" |

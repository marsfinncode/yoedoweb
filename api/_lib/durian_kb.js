/**
 * Grounded Durian Leaf Disease Knowledge Base for YOEDO Cloud VLM
 * Verified against:
 *  - Department of Agriculture (DOA), Thailand: Phytophthora guidance
 *  - Department of Agricultural Extension (DOAE), Thailand: Durian Disease & Control Handbook
 * Synchronized with Android DiseaseGuideRenderer.kt
 */

const SEVERITY_RUBRIC = `
SEVERITY ASSESSMENT RUBRIC (Leaf-Level Visual Estimate):
- "healthy": Normal deep green leaf, smooth glossy cuticle, no lesions, blight, rust spots, or pest damage.
- "mild": Early stage; visible lesions/abnormalities cover < 15% of leaf blade. Prioritize cultural/mechanical care (pruning, drainage, sanitation) and biological control (Trichoderma / Bacillus subtilis) before strong chemicals.
- "moderate": Expanding lesions covering 15% - 40% of leaf blade or multiple distinct spots. Combine cultural care + sanitation + bio-control or recommended DOA/DOAE fungicide/treatment at standard 20L tank rates.
- "critical": Severe damage covering > 40% of leaf blade, extensive water-soaked blight (especially Phytophthora), clustered webbed leaves (Rhizoctonia), or rapid yellowing/defoliation. Urgent intervention required: immediate drainage/sanitation + recommended DOA/DOAE chemical control + mandatory inspection of trunk base, branches, and roots.
`;

const SAFETY_AND_PHI_RULES = `
MANDATORY SAFETY & AGRICULTURAL GROUNDING RULES:
1. NEVER invent chemical mixing dosages outside the DOA/DOAE rates listed in the knowledge base below. Always remind farmers to check the exact product label before mixing.
2. NEVER mix Trichoderma (biological fungus) in the same spray tank with chemical fungicides; space applications at least 7-10 days apart.
3. Remind farmers to rotate fungicide mode-of-action groups after 2-3 consecutive sprays to prevent pathogen resistance.
4. Pre-Harvest Interval (PHI): If the tree is close to harvest, advise checking the product label PHI (typically 7-14+ days) and avoiding harsh chemical sprays close to harvest.
5. Flowering Stage Caution: Do NOT spray copper-based chemicals (copper oxychloride / copper hydroxide) during full bloom or harsh midday sun, as it can cause flower drop or phytotoxicity (leaf burn).
6. For Algal Spot (Cephaleuros virescens): It is a parasitic ALGA, NOT a fungus. Do NOT recommend Trichoderma to kill it; recommend canopy pruning for sunlight and copper-based sprays.
7. A single leaf photo shows leaf-level symptoms only. For Phytophthora especially, always remind/ask the farmer to inspect the trunk base for reddish-brown gum exudate and check soil drainage.
8. Keep tone warm, respectful, practical, and easy to understand for beginner durian farmers. Use concise bullet points.
`;

const DISEASE_KB = {
  Phytophtora: {
    thaiName: "โรครากเน่าโคนเน่า (Phytophthora)",
    englishName: "Phytophthora Root & Stem Rot",
    pathogen: "Phytophthora palmivora (oomycete / เชื้อราไฟทอปธอรา — โรคร้ายแรงอันดับ 1 ของทุเรียน)",
    riskFactors: [
      "ฤดูฝน / ฝนตกต่อเนื่อง / ดินแฉะน้ำขัง",
      "ความชื้นสัมพัทธ์สูงกว่า 80% และแปลงระบายน้ำไม่ดี",
      "ดินเป็นกรดจัด (pH ต่ำกว่า 5.5) หรือทรงพุ่มทึบอับชื้น"
    ],
    symptoms: [
      "ใบ: แผลฉ่ำน้ำสีน้ำตาลอ่อนถึงดำคล้ายโดนน้ำร้อนลวก ใบเหลืองซีดเหี่ยวลู่และร่วงเร็ว",
      "ลำต้น/กิ่ง: เปลือกชื้นฉ่ำ มีคราบน้ำยางสีน้ำตาลแดงไหลซึม ถากเปลือกพบเนื้อเยื่อสีน้ำตาลเข้มเน่า",
      "ราก: รากฝอยเน่าเปื่อยสีน้ำตาลเข้ม ใบปลายกิ่งเหี่ยวและกิ่งแห้งตาย"
    ],
    urgentActions: [
      "รีบขุดร่องระบายน้ำรอบโคนต้น อย่าให้น้ำขังแฉะเด็ดขาด",
      "สำรวจโคนต้นและกิ่งใหญ่ทันที หากพบแผลน้ำยางไหล ให้ถากเปลือกเน่าออกถึงเนื้อไม้ดีแล้วทาป้ายยา (เช็ดมีดด้วยแอลกอฮอล์ 70% ก่อนเปลี่ยนต้น)"
    ],
    management: {
      cultural: "ยกโคกปลูก ทำร่องระบายน้ำ ปรับ pH ดินให้ได้ 6.0–6.5 ด้วยปูนขาวหรือโดโลไมท์ ถากแผลที่ลำต้นและทาซ้ำทุก 7 วันจนแห้ง",
      biological: "ใช้เชื้อราไตรโคเดอร์มา 1 กก. + รำละเอียด 4 กก. + ปุ๋ยหมัก 100 กก. หว่านรอบทรงพุ่ม 3–5 กก./ต้น ทุก 2–3 เดือน หรือพ่น/ราดโคนด้วยหัวเชื้อไตรโคเดอร์มา 100 กรัม/น้ำ 20 ลิตรช่วงเย็น (ห้ามผสมกับสารเคมีฆ่าเชื้อรา เว้นห่าง 7–10 วัน)",
      chemical: [
        "ทาแผลโคนต้น/กิ่ง: ฟอสอีทิล-อะลูมิเนียม 80% WP (80–100 กรัม/น้ำ 1 ลิตร) หรือ เมทาแลกซิล 25% WP (50–60 กรัม/น้ำ 1 ลิตร) ทาทุก 7 วัน",
        "ฉีดพ่นทรงพุ่ม/ราดโคนต้น: ฟอสอีทิล-อะลูมิเนียม 80% WP (30–50 กรัม/น้ำ 20 ลิตร) หรือ เมทาแลกซิล 25% WP (30–50 กรัม/น้ำ 20 ลิตร) ทุก 7–10 วัน (สลับกลุ่มสารป้องกันเชื้อดื้อยา)",
        "ต้นใหญ่ระบาดหนัก (ฝังเข็มลำต้น): ฟอสโฟนิก แอซิด 40% SL อัตรา 20 มล./ต้น อัดเข้าลำต้น"
      ]
    },
    source: "กรมวิชาการเกษตร (DOA)"
  },

  Anthracnose: {
    thaiName: "โรคแอนแทรคโนส (Anthracnose)",
    englishName: "Anthracnose Leaf Blight",
    pathogen: "Colletotrichum gloeosporioides (แพร่กระจายทางลมและน้ำฝน)",
    riskFactors: [
      "อากาศร้อนชื้น / ฝนตกสลับแดด",
      "ระยะแตกใบอ่อน ดอกบาน และผลพัฒนา",
      "ทรงพุ่มทึบ อับลม และมีเศษใบ/ผลเป็นโรคสะสมใต้ต้น"
    ],
    symptoms: [
      "ใบ: แผลไหม้สีน้ำตาลแดงขอบชัด มักเริ่มจากปลายหรือขอบใบ ขยายเป็นวงซ้อนกัน มีจุดตุ่มสีดำเล็กๆ (สปอร์) กลางแผล",
      "ดอก: ดอกช้ำสีน้ำตาลดำและร่วงทั้งช่อ",
      "ผล: แผลยุบสีน้ำตาลเข้มตามร่องหนาม เน่าเสียหายใกล้เก็บเกี่ยว"
    ],
    urgentActions: [
      "รีบตัดใบ กิ่งแห้ง หรือผลที่เป็นแผลออกไปเผาทำลายนอกแปลง ห้ามกองหมักใต้โคนต้น",
      "เฝ้าระวังเป็นพิเศษช่วงทุเรียนแตกใบอ่อน"
    ],
    management: {
      cultural: "ตัดแต่งกิ่งให้ทรงพุ่มโปร่ง แสงแดดส่องถึง เก็บทำลายเศษซากใบและผลที่เป็นโรค",
      biological: "พ่นเชื้อราไตรโคเดอร์มา (100 กรัม/น้ำ 20 ลิตร) ช่วงเย็นทุก 7–10 วัน หรือพ่นแบคทีเรีย บาซิลลัส ซับทิลิส (BS) ช่วงแตกใบอ่อน",
      chemical: [
        "โพรคลอราซ (Prochloraz 45% EC) 20–30 มล./น้ำ 20 ลิตร",
        "อะซอกซีสโตรบิน (Azoxystrobin 25% SC) 10–20 มล./น้ำ 20 ลิตร",
        "ไดฟีโนโคนาโซล (Difenoconazole 25% EC) 10–15 มล./น้ำ 20 ลิตร",
        "แมนโคเซบ (Mancozeb 80% WP) 40–50 กรัม/น้ำ 20 ลิตร (เหมาะพ่นป้องกันช่วงแตกใบอ่อน)",
        "พ่นทุก 5–7 วันเมื่อระบาด ผสมสารจับใบในหน้าฝน และสลับกลุ่มสารไม่ใช้ตัวเดิมติดกันเกิน 2 ครั้ง"
      ]
    },
    source: "กรมส่งเสริมการเกษตร (DOAE)"
  },

  Rhizoctonia: {
    thaiName: "โรคใบติด (Rhizoctonia)",
    englishName: "Rhizoctonia Leaf Blight",
    pathogen: "Rhizoctonia solani (ระบาดรุนแรงในฤดูฝน)",
    riskFactors: [
      "ฝนตกชุกต่อเนื่อง ความชื้นสูงจัด",
      "ทรงพุ่มทึบ อับลม กิ่งเบียดเสียด",
      "การใส่ปุ๋ยไนโตรเจนสูงช่วงหน้าฝน ทำให้แตกใบอ่อนหนาแน่นและติดเชื้อง่าย"
    ],
    symptoms: [
      "ใบอ่อน/เพสลาด: แผลช้ำสีเขียวซีดคล้ายน้ำร้อนลวก เปลี่ยนเป็นสีน้ำตาลลามทั่วใบเร็ว",
      "จุดเด่น: มีเส้นใยสีขาวคล้ายใยแมงมุมยึดใบหลายใบติดกันเป็นกระจุกคาอยู่บนกิ่ง",
      "รุนแรง: ใบร่วงโกร๋นและปลายกิ่งแห้งตาย (Dieback)"
    ],
    urgentActions: [
      "รีบตัดกิ่งที่มีใบแห้งติดกันเป็นกระจุก และกวาดใบที่ร่วงใต้โคนต้นไปเผาทำลายนอกแปลงทันที (กำจัดเม็ดสเคลอโรเตียม)",
      "งดใส่ปุ๋ยไนโตรเจนสูง (เช่น 46-0-0 หรือ 25-7-7) ช่วงฝนชุกที่กำลังระบาด"
    ],
    management: {
      cultural: "ตัดแต่งกิ่งให้โปร่งก่อนเข้าหน้าฝน งดปุ๋ยตัวหน้าสูงช่วงระบาด เก็บเผาใบเป็นโรคสม่ำเสมอ",
      biological: "พ่นและหว่านไตรโคเดอร์มาก่อนเข้าฤดูฝน 1–2 เดือน หรือพ่นบาซิลลัส ซับทิลิส (BS) เคลือบใบอ่อนทุก 7–10 วัน",
      chemical: [
        "เฮกซะโคนาโซล (Hexaconazole 5% SC) 20–30 มล./น้ำ 20 ลิตร",
        "คอปเปอร์ออกซีคลอไรด์ 85% WP (30–50 กรัม/น้ำ 20 ลิตร) หรือ คอปเปอร์ไฮดรอกไซด์ 77% WP (20–30 กรัม/น้ำ 20 ลิตร) — ห้ามพ่นขณะดอกบานหรือแดดจัด",
        "วาลิดามัยซิน (Validamycin 3% SL) 30–40 มล./น้ำ 20 ลิตร หรือ พีนไซคูรอน (Pencycuron 25% WP) 20–30 กรัม/น้ำ 20 ลิตร",
        "พ่นทุก 7 วันให้เปียกทั่วบนใบ ใต้ใบ และกิ่งด้านในทรงพุ่ม"
      ]
    },
    source: "กรมส่งเสริมการเกษตร (DOAE)"
  },

  Phomopsis: {
    thaiName: "โรคใบจุดโฟมอปซิส (Phomopsis)",
    englishName: "Phomopsis Leaf Spot",
    pathogen: "Phomopsis spp.",
    riskFactors: [
      "ต้นทุเรียนอ่อนแอ ขาดน้ำ หรือขาดธาตุอาหารหลังเก็บเกี่ยว",
      "มีบาดแผลบนใบจากแมลงศัตรูพืช (เพลี้ยไฟ/เพลี้ยจักจั่นฝอย) หรือลมแรง"
    ],
    symptoms: [
      "ใบแก่/เพสลาด: จุดแผลสีน้ำตาลเข้ม มีวงสีเหลือง (Yellow halo) ล้อมรอบชัดเจน",
      "กลางแผลเก่า: เปลี่ยนเป็นสีขาวอมเทาและมีจุดตุ่มสีดำเล็กๆ (พิคนิเดียม) — ใช้จุดนี้แยกจากอาการขาดธาตุอาหาร",
      "รุนแรง: ใบเหลืองร่วงก่อนกำหนด สังเคราะห์แสงลดลง"
    ],
    urgentActions: [
      "เก็บกวาดใบที่เป็นจุดแผลร่วงใต้โคนต้นไปเผาทำลายนอกแปลง",
      "เร่งบำรุงน้ำและธาตุอาหารให้ต้นแข็งแรง พร้อมคุมแมลงดูดกินใบอ่อน"
    ],
    management: {
      cultural: "ให้น้ำและปุ๋ยสมดุล ควบคุมเพลี้ยไฟ/เพลี้ยจักจั่นฝอยไม่ให้เปิดแผล เก็บใบเป็นโรคเผาทำลาย",
      biological: "พ่นไตรโคเดอร์มา (100 กรัม/น้ำ 20 ลิตร) ทุก 10–14 วัน หรือพ่น บาซิลลัส ซับทิลิส (BS) ระยะใบอ่อน-เพสลาด",
      chemical: [
        "เฮกซะโคนาโซล (Hexaconazole 5% SC) 20–30 มล./น้ำ 20 ลิตร",
        "ไดฟีโนโคนาโซล (Difenoconazole 25% EC) 10–15 มล./น้ำ 20 ลิตร",
        "คาร์เบนดาซิม (Carbendazim 50% SC) 20–30 มล./น้ำ 20 ลิตร",
        "แมนโคเซบ (Mancozeb 80% WP) 40–50 กรัม/น้ำ 20 ลิตร (สลับกลุ่มสารทุก 2 ครั้ง พ่นทุก 7–10 วัน)"
      ]
    },
    source: "กรมส่งเสริมการเกษตร (DOAE)"
  },

  "Algal spot": {
    thaiName: "โรคจุดสาหร่าย / จุดสนิม (Algal Spot)",
    englishName: "Algal Leaf Spot (Cephaleuros)",
    pathogen: "สาหร่ายปรสิต Cephaleuros virescens (ไม่ใช่เชื้อรา!)",
    riskFactors: [
      "ทรงพุ่มทึบ แสงแดดส่องไม่ถึงด้านใน",
      "อากาศอับชื้น ฝนตกชุก และวัชพืชรกใต้โคนต้น"
    ],
    symptoms: [
      "ระยะเริ่มต้น: จุดกลมนูนสีเขียวปนเทาบนผิวใบด้านบน มักพบที่ใบแก่ด้านในทรงพุ่ม",
      "ระยะเต็มที่: ฟูเป็นขุยคล้ายกำมะหยี่ สีส้มแดงหรือสีสนิมเหล็กชัดเจน",
      "กิ่ง: ลามเข้าเปลือกกิ่งทำให้เปลือกแตกร่อน กิ่งเล็กแห้งตาย"
    ],
    urgentActions: [
      "ตัดแต่งกิ่งทึบให้แสงแดดส่องถึงภายในทรงพุ่ม (สาหร่ายชนิดนี้แพ้แสงแดดและลมโกรก)",
      "กำจัดวัชพืชรอบโคนต้นเพื่อลดความชื้นสะสม"
    ],
    management: {
      cultural: "ตัดแต่งทรงพุ่มให้โปร่ง กำจัดวัชพืช ตัดกิ่งที่เป็นหนักเผาทำลาย บำรุงต้นให้แตกใบใหม่",
      biological: "ไม่ใช้ไตรโคเดอร์มาฆ่าเชื้อราในการกำจัดโดยตรง เพราะสาเหตุคือสาหร่ายปรสิต ให้เน้นวิธีกลเปิดแสงแดดเป็นหลัก",
      chemical: [
        "คอปเปอร์ออกซีคลอไรด์ (Copper oxychloride 85% WP) 30–50 กรัม/น้ำ 20 ลิตร",
        "คอปเปอร์ไฮดรอกไซด์ (Copper hydroxide 77% WP) 20–30 กรัม/น้ำ 20 ลิตร",
        "ผสมสารจับใบ พ่นซ้ำทุก 7–10 วัน เน้นท้องใบ กิ่งด้านใน และลำต้น (หลังสาหร่ายตายจุดเดิมจะเปลี่ยนเป็นเทาซีดแต่ไม่หลุด ให้ดูใบชุดใหม่แทน; ห้ามพ่นขณะดอกบาน)"
      ]
    },
    source: "กรมส่งเสริมการเกษตร (DOAE)"
  },

  Healthy: {
    thaiName: "ใบทุเรียนปกติ (Healthy)",
    englishName: "Healthy Durian Leaf",
    pathogen: "ไม่พบโรคหลัก ใบสมบูรณ์แข็งแรง",
    riskFactors: [
      "ควรเฝ้าระวังทุก 7–14 วัน โดยเฉพาะช่วงเปลี่ยนฤดู ฝนตกชุก และระยะแตกใบอ่อน"
    ],
    symptoms: [
      "สีเขียวเข้มสม่ำเสมอ ผิวใบมันเงา แผ่นใบเรียบตึง ไม่มีจุดแผล รอยไหม้ หรือขุยสนิม"
    ],
    urgentActions: [
      "คงมาตรฐานการให้น้ำ-ปุ๋ย และความโปร่งของทรงพุ่ม ไม่จำเป็นต้องพ่นสารเคมีฆ่าเชื้อรา"
    ],
    management: {
      cultural: "ให้น้ำสม่ำเสมอไม่ขังแฉะ ใส่ปุ๋ยอินทรีย์ร่วมกับธาตุรอง-เสริม (แคลเซียม-โบรอน, แมกนีเซียม) ตัดแต่งกิ่งแขนงด้านใน",
      biological: "หว่านเชื้อราไตรโคเดอร์มาผสมปุ๋ยหมักรอบทรงพุ่มทุก 2–3 เดือน เพื่อป้องกันไฟทอปธอราล่วงหน้า และหมั่นตรวจใต้ใบหาเพลี้ย/ไรแดง",
      chemical: ["ไม่จำเป็นต้องใช้สารเคมีกำจัดโรคในขณะนี้"]
    },
    source: "กรมส่งเสริมการเกษตร (DOAE)"
  },

  Other: {
    thaiName: "ความผิดปกติอื่นๆ ของใบทุเรียน (Other)",
    englishName: "Other Durian Leaf Abnormalities",
    pathogen: "ใบทุเรียนที่มีอาการผิดปกติซึ่งไม่ใช่ 5 โรคเชื้อรา/สาหร่ายหลัก และไม่ใช่ใบสุขภาพดี",
    riskFactors: [
      "แมลงศัตรูพืชระบาดช่วงแตกใบอ่อนหรืออากาศร้อนแห้ง",
      "ดินเป็นกรด/ด่างเกินไป (pH นอกช่วง 5.5–6.5) ทำให้ดูดธาตุอาหารไม่ได้",
      "แดดจัด ลมแรง ดินเค็ม ขาดน้ำ หรือการให้ปุ๋ย/พ่นยาเข้มข้นเกินไป"
    ],
    subcategories: [
      "1. แมลงศัตรูพืช (Pest Damage): เพลี้ยไก่แจ้ (มีปุยขาว ใบอ่อนหงิกงอ/เป็นจุดเหลือง), เพลี้ยไฟ (ขอบใบม้วนงอสีน้ำตาล/กร้าน), ไรแดง (ผิวใบด้านซีดเป็นจุดขาวละเอียด มีใยบาง), หนอนชอนใบ/แมลงกัดแทะ (รอยแหว่ง/ทางคดเคี้ยว)",
      "2. ขาดธาตุอาหาร (Nutrient Deficiency): ขาดแมกนีเซียม Mg (ใบแก่เหลืองระหว่างเส้นใบแต่เส้นใบยังเขียว), ขาดโพแทสเซียม K (ขอบใบแก่ไหม้แห้ง), ขาดเหล็ก Fe (ใบอ่อนเหลืองซีดแต่เส้นใบเขียว), ขาดสังกะสี Zn (ใบเล็กเรียวและเหลืองด่าง), ขาดไนโตรเจน N (ใบเหลืองซีดสม่ำเสมอทั้งใบ)",
      "3. สภาพแวดล้อมและสารเคมี (Abiotic / Environmental): ใบไหม้แดด (Sunburn — รอยไหม้แห้งฝั่งรับแดดจัดไม่มีจุดสปอร์), ใบไหม้ปุ๋ยหรือสารเคมี (Phytotoxicity — ปลายใบ/ขอบใบไหม้พร้อมกันหลังพ่นยา/ใส่ปุ๋ย), ขาดน้ำ/ดินเค็ม (ขอบใบแห้งกรอบ), ลมแรง/รอยฉีกขาดทางกายภาพ"
    ],
    urgentActions: [
      "พลิกดูใต้ใบและยอดอ่อนเพื่อตรวจหาตัวแมลง/ใยไรแดง/ปุยเพลี้ยไก่แจ้",
      "เช็กประวัติการใส่ปุ๋ย/พ่นยาล่าสุด และตรวจความชื้น/ค่า pH ดิน (ควรอยู่ 5.5–6.5)",
      "อย่าเพิ่งรีบพ่นยาฆ่าเชื้อราโดยไม่จำเป็น เพราะหากเป็นแมลงหรือขาดธาตุอาหารจะไม่หายและสิ้นเปลืองต้นทุน"
    ],
    management: {
      cultural: "หากขาดธาตุอาหารให้ตรวจ pH ดินและเสริมปุ๋ยทางใบธาตุรอง-เสริม; หากขอบใบไหม้จากแดด/ดินเค็มให้ปรับการให้น้ำและตรวจความเค็มน้ำ; หากอาการไม่ชัดและลามหลายต้น ให้เก็บใบตัวอย่างหลายระยะพร้อมถ่ายภาพทรงพุ่มและโคนต้นปรึกษาสำนักงานเกษตรอำเภอ",
      biological: "บำรุงดินด้วยอินทรียวัตถุและชีวภัณฑ์เสริมความแข็งแรงต้น",
      chemical: [
        "เฉพาะกรณีตรวจพบตัวแมลงจริงเท่านั้น: เลือกสารกำจัดแมลงตรงชนิดตามคำแนะนำกรมวิชาการเกษตร (เช่น อะบาเมกติน, อิมิดาคลอพริด, สไปโรเตตรามีต) โดยยึดอัตราตามฉลากและสลับกลุ่มสาร IRAC"
      ]
    },
    source: "กรมส่งเสริมการเกษตร (DOAE) และแนวทางอารักขาพืช กรมวิชาการเกษตร (DOA)"
  }
};

function buildKnowledgeContext(detectedLabels = []) {
  const uniqueKeys = new Set();
  for (const label of detectedLabels) {
    if (DISEASE_KB[label]) uniqueKeys.add(label);
  }
  // Always include Other so VLM can accurately separate Other vs target diseases
  uniqueKeys.add("Other");
  // If nothing detected, include all 7 classes compactly so VLM can reason across everything
  if (uniqueKeys.size <= 1) {
    Object.keys(DISEASE_KB).forEach((k) => uniqueKeys.add(k));
  }

  const sections = [];
  for (const key of uniqueKeys) {
    const item = DISEASE_KB[key];
    sections.push(
      `### CLASS: ${key} (${item.thaiName} / ${item.englishName})\n` +
      `- Pathogen/Cause: ${item.pathogen}\n` +
      `- Risk Factors: ${item.riskFactors.join("; ")}\n` +
      `- Key Symptoms: ${(item.symptoms || item.subcategories || []).join(" | ")}\n` +
      `- Urgent Actions: ${item.urgentActions.join(" | ")}\n` +
      `- Cultural Care: ${item.management.cultural}\n` +
      `- Biological Control: ${item.management.biological}\n` +
      `- Chemical Control (DOA/DOAE): ${item.management.chemical.join(" | ")}\n` +
      `- Official Source: ${item.source}`
    );
  }

  return `${SEVERITY_RUBRIC}\n${SAFETY_AND_PHI_RULES}\n\nOFFICIAL DOA/DOAE KNOWLEDGE BASE:\n${sections.join("\n\n")}`;
}

module.exports = {
  DISEASE_KB,
  SEVERITY_RUBRIC,
  SAFETY_AND_PHI_RULES,
  buildKnowledgeContext
};

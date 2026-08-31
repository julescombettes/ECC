// data.js — Portfolio content model (accents restored)
'use strict';

const meta = {
  house: 'Combettes Private Invest',
  mono: 'CPI',
  title: "Note d'allocation stratégique",
  subtitle: "Portefeuille thématique — goulots d'étranglement industriels mondiaux",
  date: '23 août 2026',
  dateShort: '23/08/2026',
  confidential: 'Confidentiel',
  nature: 'Document à caractère informatif',
  currency: 'EUR',
  riskFree: 2.5,
};

// Order used across matrices / charts
const order = ['Réseaux', 'Cuivre', 'Semi', 'Uranium', 'Métaux', 'Batteries', 'Eau', 'Défense', 'Or'];
const abbr = { 'Réseaux': 'Rés', 'Cuivre': 'Cu', 'Semi': 'Sem', 'Uranium': 'Ura', 'Métaux': 'Mét', 'Batteries': 'Bat', 'Eau': 'Eau', 'Défense': 'Déf', 'Or': 'Or' };

// Pillars: conviction, weight, CMA, reconciliation, risk contribution
const pillars = [
  { key: 'Réseaux',   name: 'Réseaux électriques',  inev: 5, mag: 5, risk: 2, bias: 'Surpondérer',  w: 20,
    bpa: 6.5, div: 2.0, rerate: 1.0, ret: 9.5,  vol: 25, sharpe: 0.27, lines: 5, volDiv: 25.5, volAvg: 28.1, rc: 22 },
  { key: 'Cuivre',    name: 'Cuivre',               inev: 5, mag: 4, risk: 2, bias: 'Surpondérer',  w: 16,
    bpa: 7.0, div: 1.8, rerate: 1.0, ret: 9.8,  vol: 28, sharpe: 0.26, lines: 2, volDiv: 27.9, volAvg: 29.5, rc: 19 },
  { key: 'Semi',      name: 'Semi-conducteurs',     inev: 4, mag: 5, risk: 3, bias: 'Neutre',       w: 14,
    bpa: 9.5, div: 1.0, rerate: 0.5, ret: 11.0, vol: 29, sharpe: 0.30, lines: 2, volDiv: 28.7, volAvg: 30.1, rc: 16 },
  { key: 'Uranium',   name: 'Nucléaire & uranium',  inev: 4, mag: 4, risk: 3, bias: 'Surpondérer',  w: 12,
    bpa: 9.0, div: 0.5, rerate: 1.0, ret: 10.5, vol: 33, sharpe: 0.24, lines: 2, volDiv: 33.5, volAvg: 35.3, rc: 15 },
  { key: 'Métaux',    name: 'Métaux critiques',     inev: 4, mag: 3, risk: 3, bias: 'Neutre',       w: 8,
    bpa: 7.5, div: 1.0, rerate: 0.3, ret: 8.7,  vol: 35, sharpe: 0.18, lines: 3, volDiv: 35.4, volAvg: 38.2, rc: 12 },
  { key: 'Batteries', name: 'Stockage & batteries', inev: 3, mag: 3, risk: 3, bias: 'Sous-pondérer',w: 8,
    bpa: 7.0, div: 0.5, rerate: 0.5, ret: 8.0,  vol: 31, sharpe: 0.18, lines: 1, volDiv: 31.0, volAvg: 31.0, rc: 10 },
  { key: 'Eau',       name: 'Eau',                  inev: 4, mag: 3, risk: 2, bias: 'Neutre',       w: 7,
    bpa: 4.5, div: 1.8, rerate: 0.5, ret: 6.8,  vol: 15, sharpe: 0.29, lines: 1, volDiv: 15.0, volAvg: 15.0, rc: 3 },
  { key: 'Défense',   name: 'Défense',              inev: 3, mag: 3, risk: 2, bias: 'Surpondérer',  w: 5,
    bpa: 6.5, div: 1.5, rerate: 1.0, ret: 9.0,  vol: 19, sharpe: 0.34, lines: 1, volDiv: 19.0, volAvg: 19.0, rc: 2 },
  { key: 'Or',        name: 'Or & monétaire',       inev: 0, mag: 0, risk: 1, bias: 'Neutre',       w: 10,
    bpa: 2.0, div: 1.5, rerate: 0.7, ret: 4.2,  vol: 11, sharpe: 0.16, lines: 2, volDiv: 10.7, volAvg: 10.8, rc: 1 },
];

const portfolioTotals = { w: 100, ret: 9.0, retNet: 8.7, vol: 20.0, volAvg: 27.4, lines: 19,
  sharpe: 0.31, sharpeGross: 0.32, diversification: 1.37, varCF: -29, ter: 0.28 };

// Correlation matrix (pillar order)
const corr = [
  [1.00, 0.62, 0.55, 0.48, 0.55, 0.58, 0.45, 0.40, 0.05],
  [0.62, 1.00, 0.50, 0.52, 0.68, 0.60, 0.38, 0.35, 0.12],
  [0.55, 0.50, 1.00, 0.45, 0.48, 0.55, 0.32, 0.40, 0.00],
  [0.48, 0.52, 0.45, 1.00, 0.50, 0.48, 0.30, 0.38, 0.08],
  [0.55, 0.68, 0.48, 0.50, 1.00, 0.62, 0.35, 0.34, 0.10],
  [0.58, 0.60, 0.55, 0.48, 0.62, 1.00, 0.33, 0.33, 0.05],
  [0.45, 0.38, 0.32, 0.30, 0.35, 0.33, 1.00, 0.40, 0.10],
  [0.40, 0.35, 0.40, 0.38, 0.34, 0.33, 0.40, 1.00, 0.06],
  [0.05, 0.12, 0.00, 0.08, 0.10, 0.05, 0.10, 0.06, 1.00],
];

const stress = [
  { regime: 'Base (hypothèses centrales)', vol: 20.0, sharpe: 0.32, var: -33, label: 'Base' },
  { regime: 'Stress modéré (+20 %)',       vol: 21.7, sharpe: 0.30, var: -36, label: 'Stress +20' },
  { regime: 'Stress sévère (+40 %)',       vol: 23.2, sharpe: 0.28, var: -38, label: 'Stress +40' },
  { regime: 'Crise (corrélation uniforme 0,85)', vol: 25.4, sharpe: 0.25, var: -42, label: 'Crise 0,85' },
];

const varMeasures = [
  { m: 'VaR 95 % paramétrique (Gauss)', v: -32.9, read: "Perte annuelle dépassée 1 an sur 20, sous loi normale (1,65 σ)." },
  { m: 'VaR 95 % Cornish-Fisher', v: -28.7, read: "Ajustée de l'asymétrie (−0,6) et de la kurtosis (4,5) : queue gauche épaisse." },
  { m: 'CVaR 95 % (Expected Shortfall)', v: -41.2, read: "Perte moyenne conditionnelle dans les 5 % de cas les plus défavorables." },
  { m: 'Repli maximal — scénario baissier', v: -34, read: "Drawdown de l'an 1 dans le scénario récession (section 15)." },
  { m: 'Repli maximal — backtest reconstitué', v: -24, read: "Pire recul pic-creux de la trajectoire reconstituée 2016–2025." },
];

const monteCarlo = { p5: -5.8, med: 6.6, mean: 6.5, q1: 1.7, q3: 11.6, p95: 18.4, probLoss: 18, paths: 20000 };

const backtest = {
  cpi:  { cagr: 10.7, vol: 15.7, dd: -24, sharpe: 0.52, final: 2.77 },
  ref:  { cagr: 7.4,  vol: 7.3,  dd: -16, sharpe: 0.67, final: 2.05 },
};

const scenarios = [
  { name: 'Baissier', full: 'Récession / derating', prob: 20, ret: -3.0, dd: -34,
    driver: "Récession mondiale, déception sur l'IA, compression des multiples ; corrélation des cycliques à 1." },
  { name: 'Central', full: 'Électrification ordonnée', prob: 55, ret: 9.0, dd: -18,
    driver: "Demande électrique et IA soutenues, résorption progressive des goulots ; matières premières fermes." },
  { name: 'Haussier', full: 'Supercycle IA + réseau', prob: 25, ret: 17.5, dd: -12,
    driver: "Pénuries physiques (cuivre, réseau, uranium) et boom du calcul ; re-rating des actifs de goulot." },
];

const feeLines = [
  { name: 'Global X Copper Miners', tk: 'COPG.L', w: 10, ter: 0.65, cost: 6.50 },
  { name: 'VanEck Semiconductor',   tk: 'SMGB.DE', w: 10, ter: 0.35, cost: 3.50 },
  { name: 'Global X Uranium',       tk: 'URNU.L', w: 8,  ter: 0.65, cost: 5.20 },
  { name: 'Global X Lithium & Battery', tk: 'LITU.L', w: 8, ter: 0.60, cost: 4.80 },
  { name: 'iShares Global Water',   tk: 'IH2O.L', w: 7,  ter: 0.65, cost: 4.55 },
  { name: 'VanEck Defense',         tk: 'DFNG.L', w: 5,  ter: 0.55, cost: 2.75 },
  { name: 'iShares Physical Gold',  tk: 'SGLN.L', w: 7,  ter: 0.12, cost: 0.84 },
  { name: 'Monétaire EUR',          tk: '—',      w: 3,  ter: 0.10, cost: 0.30 },
];

const context = [
  { seg: 'Réseaux électriques', kpi: '~550 Md$', read: "Investissement mondial 2026 [1] ; besoin de doubler vers 800+ Md$/an d'ici début 2030." },
  { seg: 'Cuivre', kpi: '−25 %', read: "Déficit d'offre projeté à 2035 [2] ; S&P Global proche de −30 %." },
  { seg: 'Semi-conducteurs', kpi: '1 500 Md$', read: "Marché mondial 2026 [3] ; ventes vers datacenters IA ×10, vers 1 200 Md$ d'ici 2028." },
  { seg: 'Uranium', kpi: '~88 $/lb', read: "Spot U₃O₈ août 2026 ; contrats long terme ~90 $/lb, plus haut depuis 2008." },
  { seg: 'Métaux critiques', kpi: '80–90 %', read: "Part de la Chine dans la capacité de raffinage mondiale [2] ; mur géopolitique plus que géologique." },
  { seg: 'Défense', kpi: '2 890 Md$', read: "Dépenses militaires mondiales 2025 [4] ; cible OTAN 5 % du PIB d'ici 2035." },
];

const chain = [
  { link: 'Calcul / IA', sup: 'Datacenters, GPU', dep: 'Électricité pilotable + semi-conducteurs' },
  { link: 'Électricité', sup: 'Réseau, transformateurs', dep: 'Cuivre + métaux + uranium / nucléaire' },
  { link: 'Cuivre & métaux', sup: 'Mines, raffinage', dep: 'Capex miniers + accès géopolitique (Chine 80–90 %)' },
  { link: 'Production pilotable', sup: 'Nucléaire, stockage', dep: 'Uranium + lithium + politique publique' },
];

const profile = [
  { c: 'Profil de risque', t: 'Dynamique à agressif', d: "Volatilité cible ~20 %, replis de 25–35 % possibles ; tolérance aux pertes temporaires indispensable." },
  { c: 'Horizon', t: '10 ans et plus', d: "La résorption des goulots est pluriannuelle ; l'horizon long amortit la volatilité et le risque de point d'entrée." },
  { c: 'Part du patrimoine', t: 'Poche satellite 5–15 %', d: "Exposition thématique de croissance, en complément d'un cœur diversifié (actions monde, obligations)." },
  { c: 'Liquidité', t: 'Élevée', d: "ETF UCITS et grandes capitalisations cotées ; sortie possible mais déconseillée en phase de repli." },
  { c: 'Connaissance', t: 'Intermédiaire à avertie', d: "Compréhension des thématiques matières / industrie et de la volatilité associée requise." },
  { c: 'Objectif', t: 'Croissance du capital', d: "Capter une prime de rareté physique ; pas d'objectif de revenu (rendement du dividende faible)." },
];

// Allocation grid (pillars -> lines)
const grid = [
  { key: 'Réseaux', w: 20, ret: 9.5, vol: 25, ter: 0.00,
    note: "Goulot le plus inévitable de la chaîne : sans renforcement du réseau, ni électrification ni datacenters IA. Délais de raccordement de 5 à 10 ans, carnets de transformateurs saturés.",
    lines: [
      { name: 'Schneider Electric', tk: 'SU.PA', type: 'Action', w: 5, ret: 9.0, vol: 24, dev: 'EUR', ter: null, role: "Gestion de l'énergie et automatisation, cœur du pilier." },
      { name: 'Siemens Energy', tk: 'ENR.DE', type: 'Action', w: 4, ret: 10.5, vol: 38, dev: 'EUR', ter: null, role: "Transformateurs et HVDC ; carnet record, plus volatil." },
      { name: 'Eaton', tk: 'ETN', type: 'Action', w: 4, ret: 9.5, vol: 26, dev: 'USD', ter: null, role: "Équipementier électrique US exposé aux datacenters." },
      { name: 'Prysmian', tk: 'PRY.MI', type: 'Action', w: 4, ret: 9.0, vol: 26, dev: 'EUR', ter: null, role: "Numéro un mondial du câble et des interconnexions." },
      { name: 'Quanta Services', tk: 'PWR', type: 'Action', w: 3, ret: 9.5, vol: 27, dev: 'USD', ter: null, role: "Construction et modernisation du réseau US." },
    ] },
  { key: 'Cuivre', w: 16, ret: 9.8, vol: 28, ter: 0.41,
    note: "Métal irremplaçable de l'électrification ; déficit d'offre structurel projeté (−25 à −30 % à 2035) faute d'ouverture de nouvelles mines.",
    lines: [
      { name: 'Global X Copper Miners', tk: 'COPG.L', type: 'ETF', w: 10, ret: 9.5, vol: 28, dev: 'USD', ter: 0.65, role: "Panier diversifié de mineurs de cuivre." },
      { name: 'Freeport-McMoRan', tk: 'FCX', type: 'Action', w: 6, ret: 10.3, vol: 32, dev: 'USD', ter: null, role: "Pure player cuivre, fort levier au prix spot." },
    ] },
  { key: 'Semi', w: 14, ret: 11.0, vol: 29, ter: 0.25,
    note: "Substrat du calcul IA ; demande datacenters ×10 d'ici 2028. Chaîne concentrée, barrières à l'entrée extrêmes.",
    lines: [
      { name: 'VanEck Semiconductor', tk: 'SMGB.DE', type: 'ETF', w: 10, ret: 10.7, vol: 29, dev: 'USD', ter: 0.35, role: "Exposition large aux leaders du secteur." },
      { name: 'ASML', tk: 'ASML.AS', type: 'Action', w: 4, ret: 11.8, vol: 33, dev: 'EUR', ter: null, role: "Monopole lithographie EUV, le goulot du goulot." },
    ] },
  { key: 'Uranium', w: 12, ret: 10.5, vol: 33, ter: 0.43,
    note: "Seule production pilotable bas-carbone scalable pour datacenters ; relance mondiale et déficit d'uranium primaire.",
    lines: [
      { name: 'Global X Uranium', tk: 'URNU.L', type: 'ETF', w: 8, ret: 10.0, vol: 34, dev: 'USD', ter: 0.65, role: "Mineurs d'uranium et technologies nucléaires." },
      { name: 'Cameco', tk: 'CCJ', type: 'Action', w: 4, ret: 11.5, vol: 38, dev: 'USD', ter: null, role: "Premier producteur occidental d'uranium." },
    ] },
  { key: 'Métaux', w: 8, ret: 8.7, vol: 35, ter: 0.00,
    note: "Terres rares et lithium ; mur géopolitique (raffinage chinois 80–90 %) plus que géologique. Pari sur les capacités hors Chine.",
    lines: [
      { name: 'MP Materials', tk: 'MP', type: 'Action', w: 3, ret: 9.0, vol: 40, dev: 'USD', ter: null, role: "Terres rares US, seul mineur intégré domestique." },
      { name: 'Lynas Rare Earths', tk: 'LYC.AX', type: 'Action', w: 3, ret: 8.8, vol: 38, dev: 'AUD', ter: null, role: "Premier producteur de terres rares hors Chine." },
      { name: 'Albemarle', tk: 'ALB', type: 'Action', w: 2, ret: 8.2, vol: 36, dev: 'USD', ter: null, role: "Lithium ; cycle des prix proche d'un point bas." },
    ] },
  { key: 'Batteries', w: 8, ret: 8.0, vol: 31, ter: 0.60,
    note: "Indispensable au lissage des renouvelables et du réseau ; surcapacité actuelle sur le lithium, pari contra-cyclique.",
    lines: [
      { name: 'Global X Lithium & Battery', tk: 'LITU.L', type: 'ETF', w: 8, ret: 8.0, vol: 31, dev: 'USD', ter: 0.60, role: "Chaîne lithium-batteries intégrée." },
    ] },
  { key: 'Eau', w: 7, ret: 6.8, vol: 15, ter: 0.65,
    note: "Stress hydrique croissant et besoins de refroidissement des datacenters ; actifs défensifs à faible bêta.",
    lines: [
      { name: 'iShares Global Water', tk: 'IH2O.L', type: 'ETF', w: 7, ret: 6.8, vol: 15, dev: 'USD', ter: 0.65, role: "Utilities et équipementiers de l'eau, stabilisateur." },
    ] },
  { key: 'Défense', w: 5, ret: 9.0, vol: 19, ter: 0.55,
    note: "Réarmement structurel (cible OTAN 5 % du PIB) ; demande visible et décorrélée du cycle industriel civil.",
    lines: [
      { name: 'VanEck Defense', tk: 'DFNG.L', type: 'ETF', w: 5, ret: 9.0, vol: 19, dev: 'EUR', ter: 0.55, role: "Grands maîtres d'œuvre de la défense mondiale." },
    ] },
  { key: 'Or', w: 10, ret: 4.2, vol: 11, ter: 0.11,
    note: "Coussin décorrélé : réserve de convexité et de liquidité pour renforcer les piliers en repli et amortir la VaR.",
    lines: [
      { name: 'iShares Physical Gold', tk: 'SGLN.L', type: 'ETF', w: 7, ret: 5.0, vol: 15, dev: 'USD', ter: 0.12, role: "Or physique, couverture de queue et géopolitique." },
      { name: 'Monétaire EUR', tk: '—', type: 'Cash', w: 3, ret: 2.4, vol: 1, dev: 'EUR', ter: 0.10, role: "Liquidité rémunérée, munitions de renfort." },
    ] },
];

const dca = [
  { m: 'M3', v: 17 }, { m: 'M6', v: 33 }, { m: 'M9', v: 50 },
  { m: 'M12', v: 67 }, { m: 'M15', v: 83 }, { m: 'M18', v: 100 },
];

const execution = [
  { t: 'Entrée progressive (DCA)', d: "Déploiement étalé sur 18 mois par tranches trimestrielles égales pour lisser le point d'entrée." },
  { t: 'Rebalancement', d: "Revue semestrielle vers les poids cibles ; bandes de tolérance ±3 points par pilier." },
  { t: 'Coussin actif', d: "Or / monétaire (10 %) mobilisé pour renforcer les piliers en repli de plus de 20 %." },
  { t: 'Couverture de change', d: "~50 % d'exposition USD non couverte ; couverture EUR optionnelle selon la vue devise." },
  { t: 'Coût total', d: "TER 0,10–0,65 % selon la ligne ; privilégier réplication physique et profondeur du sous-jacent." },
];

const fiscal = [
  { env: 'PEA', univ: 'ETF UCITS éligibles PEA uniquement', note: "Exonération d'impôt sur les plus-values après 5 ans (hors prélèvements sociaux 17,2 %). Univers limité : peu d'ETF thématiques et aucune action US éligible." },
  { env: 'Compte-titres (CTO)', univ: "Tout l'univers (ETF + actions US / monde)", note: "Flexibilité maximale. Fiscalité : PFU 30 % (flat tax) sur plus-values et dividendes. Véhicule naturel pour cette grille." },
  { env: 'Assurance-vie', univ: "ETF selon l'offre du contrat", note: "Cadre fiscal avantageux après 8 ans et transmission ; univers dépendant du contrat, souvent restreint et chargé en frais." },
  { env: 'PER', univ: "ETF selon l'offre", note: "Déduction à l'entrée, blocage jusqu'à la retraite ; adapté à une poche long terme non liquide." },
];

const esg = [
  { exp: 'Défense', enjeu: 'Exclusion fréquente des mandats ESG', trait: "Arme conventionnelle ; exposé au risque réputationnel et d'exclusion. Justifié par la thèse de réarmement structurel ; à arbitrer selon la charte de l'investisseur." },
  { exp: 'Mines & métaux', enjeu: 'Impact environnemental et social', trait: "Empreinte eau / carbone, conditions d'extraction. Préférer les opérateurs aux meilleures pratiques et hors juridictions à risque." },
  { exp: 'Uranium / nucléaire', enjeu: 'Débat sociétal, déchets', trait: "Faible intensité carbone mais acceptabilité variable ; classé vert dans la taxonomie UE sous conditions." },
  { exp: 'Semi-conducteurs', enjeu: 'Intensité énergétique, eau', trait: "Fabrication très consommatrice ; amélioration continue de l'efficience des fondeurs." },
  { exp: 'Transition (positif)', enjeu: 'Contribution climat', trait: "Réseaux, cuivre, eau, stockage sont des briques directes de la décarbonation : contribution positive nette à l'objectif de transition." },
];

const riskFactors = [
  { f: 'Facteur de risque unique', i: 3, d: "~70 % de l'exposition partage le moteur cycle industriel / matières ; corrélation des piliers ~0,5 (jusqu'à 0,85 en crise)." },
  { f: 'Calendrier / re-rating', i: 2, d: "Goulots avérés à 10 ans mais le marché peut différer la valorisation de 3–5 ans." },
  { f: 'Valorisation', i: 2, d: "Semi-conducteurs et uranium ont déjà fortement progressé ; risque d'entrée sur point haut." },
  { f: "Pari d'adoption", i: 2, d: "Les paris IA / nucléaire supposent la tenue des promesses ; déception pénalisante." },
  { f: 'Change EUR/USD', i: 2, d: "~50 % d'exposition USD non couverte ; effet réel sur l'horizon." },
  { f: 'Concentration géopolitique', i: 2, d: "Raffinage des métaux concentré en Chine ; risque de rupture ou de mesures de rétorsion." },
  { f: 'Liquidité / frais', i: 1, d: "ETF thématiques : TER élevés et profondeur variable des sous-jacents." },
];

const sources = [
  { ref: '1', src: 'AIE', pub: 'World Energy Investment 2026 ; Electricity 2026 (investissement réseaux).' },
  { ref: '2', src: 'AIE', pub: 'Global Critical Minerals Outlook 2026 (déficit cuivre, raffinage) ; complété par S&P Global.' },
  { ref: '3', src: 'WSTS', pub: 'World Semiconductor Trade Statistics 2026 (marché des semi-conducteurs).' },
  { ref: '4', src: 'SIPRI', pub: 'Military Expenditure Database 2025 (dépenses de défense mondiales).' },
];

const toc = [
  ['01', 'Résumé exécutif', "L'essentiel en une page"],
  ['02', "À qui s'adresse ce portefeuille", 'Profil, horizon et dimensionnement'],
  ['03', 'Synthèse stratégique', 'Convictions et positionnement'],
  ['04', 'Contexte de marché', 'Le mur physique commun'],
  ['05', 'Interdépendance des goulots', 'Chaîne de dépendances'],
  ['06', 'Hypothèses de marché (CMA)', 'Rendement attendu décomposé'],
  ['07', 'Réconciliation ligne / pilier', 'Cohérence quantitative'],
  ['08', 'Frontière efficiente', 'Positionnement rendement / risque'],
  ['09', 'Budget de risque & corrélations', 'Où se loge le risque'],
  ['10', 'Sensibilité & stress', 'Robustesse du budget de risque'],
  ['11', 'VaR, CVaR & pertes extrêmes', "Au-delà de l'écart-type"],
  ['12', 'Simulation Monte Carlo', 'Distribution à 10 ans'],
  ['13', 'Backtest reconstitué', 'Illustration face à un 60/40'],
  ['14', 'Rendement net de frais', "Impact des coûts sur l'horizon"],
  ['15', 'Analyse de scénarios', 'Distribution des résultats'],
  ['16', "Grille d'allocation détaillée", 'Lignes, poids, risque, frais'],
  ['17', 'Mise en œuvre & déploiement', "Du cadre à l'exécution"],
  ['18', 'Fiscalité & enveloppes', 'Optimiser le véhicule (France)'],
  ['19', 'ESG & controverses', 'Points de vigilance extra-financiers'],
  ['20', 'Facteurs de risque', 'Principaux risques et intensité'],
  ['21', 'Méthodologie & sources', 'Transparence'],
];

module.exports = {
  meta, order, abbr, pillars, portfolioTotals, corr, stress, varMeasures,
  monteCarlo, backtest, scenarios, feeLines, context, chain, profile, grid,
  dca, execution, fiscal, esg, riskFactors, sources, toc,
};

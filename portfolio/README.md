# Portefeuille — Note d'allocation stratégique (CPI)

Générateur de la note d'allocation stratégique **Combettes Private Invest** :
un document PDF de qualité institutionnelle (25 pages, A4) produit à partir
de HTML + CSS d'impression, rendu via Chromium headless.

Le livrable est [`PortefeuilleAnalyse.pdf`](./PortefeuilleAnalyse.pdf).

## Ce qui a été soigné

- **Typographie française complète** : accents restaurés, décimales à la
  virgule, espaces fines insécables pour les milliers et devant `%`, vrais
  signes moins `−`, tirets cadratins et demi-cadratins, symbole `×`.
- **Système typographique cohérent** : superfamille IBM Plex (Serif pour les
  titres, Sans pour le texte et les tableaux, Mono pour les chiffres et
  tickers), embarquée en `@font-face` (aucune dépendance réseau).
- **Palette « banque privée »** : papier chaud, structure bleu nuit, filet
  d'or comme signature ; poche or / monétaire mise en valeur.
- **Graphiques vectoriels reconstruits** : frontière efficiente (nuage calculé
  à partir de la covariance), matrice de corrélation, budget de risque,
  histogramme Monte Carlo, backtest cumulé, scénarios, stress, calendrier DCA.

## Structure

- `src/fmt.js` — helpers de typographie française + palette partagée
- `src/data.js` — modèle de données du portefeuille (accents restaurés)
- `src/charts.js` — générateurs de graphiques SVG
- `src/build.js` — assemblage du document HTML (CSS + polices + pages)
- `src/render.js` — rendu HTML → PDF (Playwright / Chromium)
- `src/shots.js` — capture de chaque page en PNG (contrôle visuel)
- `fonts/` — polices IBM Plex (woff2) embarquées dans le HTML

## Régénérer le PDF

Prérequis : Node.js >= 18 et Playwright (Chromium) disponible.

```bash
cd portfolio/src
node build.js          # écrit portfolio/portefeuille.html
node render.js         # écrit portfolio/PortefeuilleAnalyse.pdf
node shots.js          # optionnel : écrit portfolio/shots/p01.png … p25.png
```

Si Playwright est installé globalement, préfixer par
`NODE_PATH="$(npm root -g)"`.

## Avertissement

Document à caractère informatif. Il ne constitue ni un conseil en
investissement, ni une recommandation personnalisée, ni une sollicitation,
ni un conseil fiscal. Les hypothèses (CMA, corrélations, scénarios, Monte
Carlo, backtest) sont prospectives et le backtest est une reconstitution
stylisée, non une performance réalisée.

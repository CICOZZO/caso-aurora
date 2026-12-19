// Croquis em SVG (planta do canteiro e mapa de Wi-Fi)
(function(){
const base = (extra) => `<svg viewBox="0 0 640 440" xmlns="http://www.w3.org/2000/svg" font-family="Courier New, monospace" font-size="11">
<rect x="0" y="0" width="640" height="440" fill="#f4f0e4"/>
<!-- ruas -->
<rect x="0" y="0" width="640" height="34" fill="#cfc8b6"/><text x="320" y="22" text-anchor="middle" font-size="12">RUA ITAPICURU VELHA (fundos)</text>
<rect x="0" y="406" width="640" height="34" fill="#cfc8b6"/><text x="320" y="428" text-anchor="middle" font-size="12">RUA CORONEL ALBINO PRATES (frente)</text>
<!-- terreno -->
<rect x="30" y="44" width="580" height="352" fill="none" stroke="#333" stroke-width="2" stroke-dasharray="8 4"/>
<!-- portões -->
<rect x="60" y="38" width="70" height="10" fill="#8a2c1f"/><text x="95" y="62" text-anchor="middle" font-weight="bold">PORTÃO 2</text>
<rect x="500" y="392" width="70" height="10" fill="#8a2c1f"/><text x="535" y="386" text-anchor="middle" font-weight="bold">PORTÃO 1</text>
<!-- caçamba -->
<rect x="60" y="72" width="64" height="30" fill="#e07b2e" stroke="#333"/><text x="92" y="91" text-anchor="middle" fill="#fff" font-weight="bold">CAÇAMBA</text>
<!-- torre -->
<rect x="230" y="120" width="170" height="170" fill="#b9b4a8" stroke="#333" stroke-width="2"/>
<text x="315" y="200" text-anchor="middle" font-size="14" font-weight="bold">TORRE</text>
<text x="315" y="218" text-anchor="middle">17 pav. + cobertura</text>
<!-- elevador face norte -->
<rect x="300" y="96" width="30" height="24" fill="#4a6a8a" stroke="#333"/><text x="345" y="112">ELEVADOR</text><text x="345" y="124" font-size="9">(cremalheira)</text>
<!-- bandeja face norte -->
<rect x="230" y="108" width="62" height="8" fill="#777"/><text x="190" y="108" font-size="9">bandeja 4º</text>
<circle cx="262" cy="112" r="5" fill="none" stroke="#b00" stroke-width="2"/><text x="226" y="140" font-size="9" fill="#b00">projeção</text><text x="226" y="150" font-size="9" fill="#b00">da queda</text>
<line x1="124" y1="90" x2="256" y2="110" stroke="#b00" stroke-dasharray="4 3"/><text x="160" y="92" fill="#b00" font-size="10">≈ 45 m</text>
<!-- escada -->
<rect x="380" y="270" width="20" height="20" fill="#d8d2c4" stroke="#333"/><text x="410" y="285" font-size="9">escada</text>
<!-- container -->
<rect x="48" y="200" width="100" height="44" fill="#6b8f5e" stroke="#333"/><text x="98" y="220" text-anchor="middle" fill="#fff" font-weight="bold">CONTAINER</text><text x="98" y="234" text-anchor="middle" fill="#fff" font-size="9">escritório</text>
<!-- tenda -->
<rect x="440" y="110" width="150" height="150" fill="#fff" stroke="#333" stroke-dasharray="3 2"/><text x="515" y="178" text-anchor="middle" font-weight="bold">TENDA DA FESTA</text><text x="515" y="194" text-anchor="middle" font-size="9">bar · churrasqueira · palco</text>
<!-- stand -->
<rect x="470" y="300" width="110" height="60" fill="#c9a24a" stroke="#333"/><text x="525" y="330" text-anchor="middle" font-weight="bold">STAND</text><text x="525" y="344" text-anchor="middle" font-size="9">de vendas</text>
${extra||''}
<!-- norte -->
<g transform="translate(600,70)"><polygon points="0,-16 6,4 0,0 -6,4" fill="#333"/><text x="0" y="18" text-anchor="middle" font-weight="bold">N</text></g>
</svg>`;
window.SVG_PLANTA = base('');
window.SVG_WIFI = base(`
<circle cx="525" cy="330" r="110" fill="rgba(40,120,220,.18)" stroke="#2878dc" stroke-dasharray="5 3"/>
<text x="430" y="236" fill="#1d5fb0" font-weight="bold">AURORA_STAND</text><text x="430" y="248" fill="#1d5fb0" font-size="9">alcance ~25 m — só térreo</text>
<circle cx="98" cy="222" r="70" fill="rgba(60,160,80,.16)" stroke="#3a9a50" stroke-dasharray="5 3"/>
<text x="40" y="310" fill="#2c7a3c" font-weight="bold">AURORA_OBRA</text><text x="40" y="322" fill="#2c7a3c" font-size="9">só térreo</text>
<text x="315" y="262" text-anchor="middle" fill="#900" font-size="10">TORRE: sem Wi-Fi acima do 2º pav.</text>`);
})();

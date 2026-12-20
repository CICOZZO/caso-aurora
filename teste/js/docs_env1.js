window.ENV1 = [
{ id:"E1-01", kind:"oficio", title:"Ofício — O bolo desaparecido", tag:"Delegacia",
 html:`<div class="hdr"><b>CASO TESTE</b> — Delegacia da Copa</div>
<p>Equipe,</p><p>Hoje, às 15h30, o bolo de aniversário da Dona Rosa sumiu da copa do haras. Sobrou só o prato. A festa era às 16h.</p>
<p>Este é um caso de treino, para vocês aprenderem a usar o mural. Leiam os documentos, preguem no mural, liguem as pistas com fios e respondam no terminal:</p>
<ol><li>O bolo foi levado da copa ou comido ali mesmo?</li><li>A que horas a porta da copa foi aberta?</li><li>A porta foi aberta com crachá?</li></ol>
<p class="sign">Delegada de Treino</p>` },
{ id:"E1-02", kind:"ficha", title:"Ficha — Dona Rosa (cozinheira)", tag:"Pessoas", img:"img/retrato_rosa.jpg",
 html:`<table class="kv"><tr><th>Função</th><td>Cozinheira</td></tr><tr><th>Crachá da copa</th><td>Sim</td></tr></table><p>Fez o bolo de chocolate com chantilly de manhã.</p>` },
{ id:"E1-03", kind:"ficha", title:"Ficha — Juninho (cavalariço)", tag:"Pessoas", img:"img/retrato_juninho.jpg",
 html:`<table class="kv"><tr><th>Função</th><td>Cavalariço</td></tr><tr><th>Crachá da copa</th><td>Sim</td></tr></table><p>Adora chocolate. Diz que estava na cocheira a tarde toda.</p>` },
{ id:"E1-04", kind:"photo", title:"Thor, o cachorro do haras", tag:"Pessoas", img:"img/h_thor.jpg",
 html:`<p>Thor, pastor-alemão. Não tem crachá, obviamente.</p>` },
{ id:"E1-05", kind:"log", title:"Registro da porta da copa", tag:"Registros",
 html:`<div class="hdr mono">PORTA DA COPA — 19/12</div>
<table class="log mono"><tr><th>HORA</th><th>EVENTO</th><th>CRACHÁ</th></tr>
<tr><td>11:10</td><td>Aberta</td><td>ROSA</td></tr>
<tr><td>11:25</td><td>Fechada</td><td>—</td></tr>
<tr class="hl"><td>15:02</td><td>Aberta</td><td><b>nenhum</b> (aberta por empurrão)</td></tr>
<tr><td>15:30</td><td>Aberta</td><td>ROSA</td></tr></table>
<p class="small mono">Nota da manutenção: o trinco da copa está com defeito; empurrando com força, a porta abre sem crachá.</p>` },
{ id:"E1-06", kind:"laudo", title:"Relatório do local", tag:"Perícia",
 html:`<p>Prato vazio sobre a mesa baixa da copa, <b>completamente lambido</b>. Muitas migalhas de chocolate no chão, ao redor da mesa. Nenhuma migalha no corredor nem fora da copa.</p>` },
{ id:"E1-07", kind:"depo", title:"Depoimento — Dona Rosa", tag:"Depoimentos", img:"img/retrato_rosa.jpg",
 html:`<p><b>R:</b> Deixei o bolo na mesinha baixa às onze e vinte e fechei a porta. Às três e meia voltei e só tinha o prato. Limpinho, como se tivessem lavado!</p>` },
{ id:"E1-08", kind:"depo", title:"Depoimento — Juninho", tag:"Depoimentos", img:"img/retrato_juninho.jpg",
 html:`<p><b>R:</b> Eu? Tava escovando cavalo a tarde inteira. Se eu tivesse entrado, ia aparecer meu crachá, né? E outra: eu teria levado o bolo inteiro pra cocheira!</p>` }
];

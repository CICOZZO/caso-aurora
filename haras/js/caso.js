window.CASO = {
  id: 'haras', prefixo: 'haras-', env2: 'js/env2.enc.js?v=4',
  perguntas1: [
    { tipo:'select', rotulo:'Quem tirou o Relâmpago da baia?', opcoes:[['f','Fábio Sampaio, o apostador'],['j','Juninho, o cavalariço'],['a','Ademir, o próprio treinador'],['c','Cláudio Brandão, o vizinho'],['m','Marta, a esposa do treinador']] },
    { tipo:'select', rotulo:'Como o cavalariço foi dopado?', opcoes:[['g','O Fábio pôs algo na garrafa d\'água dele'],['m','Sedativo só na marmita dele, posto dentro da casa'],['p','Ele tomou remédio para dormir por conta própria'],['t','Toda a dobradinha da casa estava batizada']] },
    { tipo:'select', rotulo:'O que matou Ademir Cunha?', opcoes:[['b','Um golpe com barra de ferro'],['k','Um coice do cavalo'],['q','Uma queda na baixada escorregadia'],['f','Uma facada com o bisturi']] },
    { tipo:'select', rotulo:'Para que serviam a vela, a lanterna e o bisturi?', opcoes:[['d','Para se defender de um ladrão'],['p','Para procurar o cavalo fugido no escuro'],['f','Para ferir o cavalo escondido, longe da casa'],['v','Para fazer um curativo no cavalo machucado']] }
  ],
  checa1: v => [v[0]==='a', v[1]==='m', v[2]==='k', v[3]==='f'],
  senha: () => ['BAI','XADA'].join(''),
  msgOk1: 'É isso. O próprio treinador dopou o cavalariço, levou o cavalo para a baixada e tomou um coice. O cachecol do Fábio foi plantado. Vou soltar o rapaz.',
  dicas1: [
    'O cachorro latiu às 21h02. E à 01h08, quando a porta foi aberta?',
    'Para quem o Thor não late? E quem sabe o código mestre da cocheira?',
    'A panela da casa estava limpa. Quem mexeu na marmita do Juninho antes de ela sair da cozinha?',
    'Olhem o formato do ferimento na testa no laudo do IML.',
    'O cachecol estava seco. A que horas choveu?'
  ]
};

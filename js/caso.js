window.CASO = {
  id: 'aurora', prefixo: '', env2: 'js/env2.enc.js?v=4',
  perguntas1: [
    { tipo:'select', rotulo:'Foi acidente ou crime?', opcoes:[['a','Acidente: ele subiu sozinho e caiu'],['s','Ele se jogou'],['c','Crime: alguém estava com ele']] },
    { tipo:'time', rotulo:'Por volta de que horas Henrique caiu?' },
    { tipo:'number', rotulo:'Quanto pesa, aproximadamente, a pessoa que estava com ele? (kg)', ph:'kg' },
    { tipo:'select', rotulo:'Quem escreveu a mensagem das 22h31?', opcoes:[['h','O próprio Henrique'],['b','A Beatriz, para se dar um álibi'],['o','Outra pessoa, com o celular do Henrique'],['d','O Diego']] }
  ],
  checa1: v => { const m = v[1] ? (+v[1].slice(0,2))*60 + (+v[1].slice(3,5)) : -1, kg = parseFloat(v[2]);
    return [v[0]==='c', m>=1312 && m<=1321, kg>=75 && kg<=83, v[3]==='o']; },
  senha: () => ['CREMA','LHEIRA'].join(''),
  msgOk1: 'Era isso. Homicídio. Ele subiu com alguém às 21h52, caiu antes das 22h01, e a pessoa desceu sozinha. A mensagem das 22h31 foi forjada.',
  dicas1: [
    'Quem podia operar o elevador naquela noite? O Henrique podia subir sozinho?',
    'Comparem os pesos do log do elevador com o laudo do IML.',
    'Onde estava o Diego às 21h52? Olhem as fotos do sorteio.',
    'Leiam as mensagens antigas do Henrique para a filha. Como ele escreve?',
    'O celular estava a 45 metros do ponto da queda. Ele chegou lá sozinho?'
  ]
};

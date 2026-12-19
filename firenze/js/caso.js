window.CASO = {
  id: 'firenze', prefixo: 'firenze-', env2: 'js/env2.enc.js?v=5',
  chefe: 'COMMISSARIA RINALDI', terminal: 'INVESTIGADORA-CHEFE', pede: 'A comissária quer',
  perguntas1: [
    { tipo:'select', rotulo:'Foi acidente ou crime?', opcoes:[['a','Acidente: caiu da escada tentando pegar o pote'],['m','Mal súbito (vertigem) e queda'],['c','Crime: alguém o golpeou e montou a cena']] },
    { tipo:'time', rotulo:'Por volta de que horas Lorenzo foi atacado?' },
    { tipo:'select', rotulo:'O quadro no cavalete é o original?', opcoes:[['s','Sim, é o original'],['n','Não, é uma cópia'],['d','É o original, mas danificado']] },
    { tipo:'select', rotulo:'Como o assassino entrou na bottega?', opcoes:[['p','Pela porta do pátio, com a chave do pátio'],['s','Com o código da Sofia'],['o','Com o código OSPITE, criado para a retirada'],['l','O próprio Lorenzo abriu a porta para ele'],['t','Com o código antigo do Tommaso']] }
  ],
  checa1: v => { const m = v[1] ? (+v[1].slice(0,2))*60 + (+v[1].slice(3,5)) : -1;
    return [v[0]==='c', m>=29 && m<=55, v[2]==='n', v[3]==='o']; },
  senha: () => ['CERA','LACCA'].join(''),
  msgOk1: 'Esatto. Ele foi golpeado entre 00h31 e 00h52 por alguém que entrou com o código OSPITE. E o quadro no cavalete é falso: o verso não tem o remendo nem o lacre. O original sumiu. Suspendo o leilão agora mesmo.',
  dicas1: [
    'A autópsia descreve uma ferida circular de 9 cm. O que na oficina tem esse formato?',
    'Lorenzo tinha vertigem e os óculos estavam no bolso. Ele subiria numa escada para pegar um pote?',
    'Cruzem a mensagem das 00h29, o alarme e o datalogger. Quando a porta da rua abriu e fechou?',
    'Comparem o verso do quadro no cavalete (Foto P4) com a foto anexa ao relatório de restauro do Lorenzo.',
    'Quais códigos existiam? Qual deles foi usado à noite, e para que tinha sido criado?'
  ]
};

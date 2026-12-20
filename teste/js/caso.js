window.CASO = {
  id: 'teste', prefixo: 'teste-', env2: 'js/env2.enc.js?v=2', chefe: 'DELEGADA DE TREINO', pede: 'A delegada de treino quer',
  perguntas1: [
    { tipo:'select', rotulo:'O bolo foi levado da copa ou comido ali mesmo?', opcoes:[['l','Levado para fora'],['c','Comido ali mesmo']] },
    { tipo:'time', rotulo:'A que horas a porta da copa foi aberta?' },
    { tipo:'select', rotulo:'A porta foi aberta com crachá?', opcoes:[['r','Sim, com o da Dona Cida'],['j','Sim, com o do Léo'],['n','Não, sem crachá (empurrada)']] }
  ],
  checa1: v => { const m = v[1] ? (+v[1].slice(0,2))*60 + (+v[1].slice(3,5)) : -1; return [v[0]==='c', m>=895 && m<=910, v[2]==='n']; },
  senha: () => 'MIGALHA',
  msgOk1: 'Isso! Comido ali, às 15h02, por alguém sem crachá. Abrindo o envelope 2.',
  dicas1: ['Olhem onde estão as migalhas.', 'O registro da porta mostra um horário sem crachá.', 'Quem não usa crachá?']
};

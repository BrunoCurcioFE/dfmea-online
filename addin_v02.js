'use strict';
const CRITERIOS = {
  8: {nome:'Severidade',aba:'(S) - SEVERIDADE',instrucoes:['Identifique o efeito mais grave do modo de falha.','Atribua a nota conforme os critérios do Apêndice (S).','Considere impactos na segurança, no produto e no usuário.','Avalie sem considerar ocorrência ou detecção.']},
  9: {nome:'Ocorrência',aba:'(O) OCORRÊNCIA',instrucoes:['No DFMEA, estime a chance de cada causa ocorrer na vida útil de projeto do produto.','Considere controles preventivos, histórico similar e alterações de projeto.','Use o Apêndice (O).','Ignore severidade e detecção.']},
  10:{nome:'Detecção',aba:'(D) DETECÇÃO',instrucoes:['No DFMEA, avalie se ensaios ou simulações detectam a falha ou sua causa antes da produção.','Considere a eficácia do método e quando é aplicado.','Atribua a nota pela escala de detecção.','Sem controle, use nota 10 e recomende uma ação.']}
};
const GUIAS = {
  1: {nome:'Função',instrucoes:[
    'Identifique o que o item faz e como interage com outros componentes.',
    'Escreva cada função utilizando verbo de ação + substantivo mensurável.',
    'Registre em linhas separadas as funções que possam apresentar falhas distintas.'
  ]},
  2: {"nome": "Requisitos", "instrucoes": ["Identifique o parâmetro a verificar.", "Informe valor, unidade e tolerância.", "Para sistemas, avalie o desempenho; para peças, as características técnicas e geométricas.", "Consulte desenhos e especificações técnicas."]},
  3: {"nome": "Modos de Falha Potenciais", "introducao": "Para cada modo de falha, informe:", "instrucoes": ["O que ocorre no conjunto;", "Como afeta o produto;", "O que o usuário percebe."], "observacao": "Destaque riscos à segurança ou à legislação. Se desconhecido, descreva o impacto na função ou especificação da peça."},
  4: {"nome": "Efeito Potencial da Falha", "instrucoes": ["Identifique o que a falha provoca no conjunto.", "Registre o impacto no produto final e o que o usuário percebe.", "Destaque riscos à segurança ou à legislação.", "Se desconhecido, descreva o impacto na função da peça."]},
  5: {"nome": "Causas Potenciais de Falha", "instrucoes": ["Para cada modo de falha, pergunte “por quê?” até identificar a causa-raiz.", "Descreva a deficiência de projeto que pode ser corrigida.", "Identifique o mecanismo físico da falha, se possível.", "Registre cada causa separadamente."]},
  6: {"nome": "Controles Atuais de Prevenção", "instrucoes": ["Liste ações ou métodos que previnem a falha ou sua causa.", "Descreva como o controle atua.", "Considere controles existentes ou planejados.", "Cite documentos de referência, se houver.", "Use projetos herdados somente com histórico comprovado."]},
  7: {nome:'Controles Atuais de Detecção',instrucoes:[
    'Liste ensaios ou análises que detectam a falha ou sua causa antes da liberação do projeto.',
    'Indique como o controle identifica a falha.',
    'Cite nome, código e etapa do procedimento.',
    'Não inclua inspeções ou testes do processo produtivo.'
  ]}
};
const ABA='DFMEA', ABA_IDENTIFICACAO='IDENTIFICAÇÃO E CONTROLE', PRIMEIRA=8, ULTIMA=999, LINHA_CABECALHO=7;
const $=id=>document.getElementById(id);
let alvo=null, nota=null, fila=Promise.resolve();
function status(t,erro=false){$('status').textContent=t;$('status').dataset.error=String(erro);}
function enfileirar(fn){fila=fila.then(fn).catch(e=>status(e.message||String(e),true));return fila;}
function limpar(){$('tutorialMetodologia').hidden=true;$('tutorial').hidden=true;$('tutorialEquipe').hidden=true;$('configuracao').hidden=false;alvo=null;nota=null;$('painel').hidden=true;$('confirmar').disabled=true;$('titulo').textContent='Guia de preenchimento · DFMEA';$('alvo').textContent='Selecione TUTORIAL na aba IDENTIFICAÇÃO E CONTROLE ou uma célula de instruções na aba DFMEA.';$('classificacao').hidden=true;$('guiaAviso').hidden=true;}
function celulaUnicaValida(r){return r.rowCount===1&&r.columnCount===1&&r.rowIndex>=PRIMEIRA&&r.rowIndex<=ULTIMA;}
function elegivel(r){return celulaUnicaValida(r)&&!!CRITERIOS[r.columnIndex];}
function elegivelPainel(r){
  if(r.rowCount!==1||r.columnCount!==1||r.rowIndex>ULTIMA)return false;
  return r.rowIndex>=LINHA_CABECALHO && !!(GUIAS[r.columnIndex] || CRITERIOS[r.columnIndex]);
}
function elegivelTutorial(r){
  return r.rowCount>0 && r.columnCount>0 && r.rowIndex>=3 && r.columnIndex>=3 &&
    r.rowIndex+r.rowCount<=7 && r.columnIndex+r.columnCount<=5;
}
function elegivelTutorialEquipe(r){
  return r.rowIndex===9 && r.rowCount===1 && r.columnCount>0 &&
    r.columnIndex>=3 && r.columnIndex+r.columnCount<=5;
}
function dentroDoIntervalo(r,linha,coluna,linhas,colunas){
  return r.rowCount>0 && r.columnCount>0 && r.rowIndex>=linha && r.columnIndex>=coluna &&
    r.rowIndex+r.rowCount<=linha+linhas && r.columnIndex+r.columnCount<=coluna+colunas;
}
function elegivelMetodologia(aba,r){
  return (aba===ABA_IDENTIFICACAO && dentroDoIntervalo(r,0,2,1,3)) ||
    (aba===ABA && dentroDoIntervalo(r,0,5,2,19));
}
function mostrarMetodologia(){
  alvo=null;nota=null;
  $('configuracao').hidden=true;$('painel').hidden=true;$('classificacao').hidden=true;
  $('confirmar').disabled=true;$('tutorial').hidden=true;$('tutorialEquipe').hidden=true;
  $('tutorialMetodologia').hidden=false;
  $('titulo').textContent='Metodologia DFMEA';
}
function mostrarTutorialEquipe(){
  $('tutorialMetodologia').hidden=true;
  alvo=null;nota=null;
  $('configuracao').hidden=true;$('painel').hidden=true;$('classificacao').hidden=true;
  $('confirmar').disabled=true;$('tutorial').hidden=true;$('tutorialEquipe').hidden=false;
  $('titulo').textContent='Seleção da Equipe Multidisciplinar';
}
function mostrarTutorial(){
  $('tutorialMetodologia').hidden=true;
  $('tutorialEquipe').hidden=true;
  alvo=null;nota=null;
  $('configuracao').hidden=true;$('painel').hidden=true;$('classificacao').hidden=true;
  $('confirmar').disabled=true;$('tutorial').hidden=false;
  $('titulo').textContent='Tipos de DFMEA e hierarquia da análise';
}
function instrucoes(lista){$('instrucoes').replaceChildren(...lista.map(t=>{const li=document.createElement('li');li.textContent=t;return li;}));}
function textoOpcional(id,valor){const el=$(id);el.textContent=valor||'';el.hidden=!valor;}
function mostrarGuia(a,guia,cabecalho=false){
  $('tutorialMetodologia').hidden=true;
  $('tutorial').hidden=true;$('tutorialEquipe').hidden=true;
  $('configuracao').hidden=true;
  alvo=null;nota=null;$('confirmar').disabled=true;$('classificacao').hidden=true;
  $('painel').hidden=false;$('guiaAviso').hidden=cabecalho;
  $('titulo').textContent=guia.nome;$('alvo').textContent=a.address;
  textoOpcional('guiaIntro',guia.introducao);
  instrucoes(guia.instrucoes);
  textoOpcional('guiaObs',guia.observacao);
}
function mostrar(a,criterio,dados){$('tutorialMetodologia').hidden=true;$('tutorial').hidden=true;$('tutorialEquipe').hidden=true;$('configuracao').hidden=true;alvo=a;nota=null;$('painel').hidden=false;$('classificacao').hidden=false;$('guiaAviso').hidden=true;$('titulo').textContent='Classificação de '+criterio.nome;$('alvo').textContent=a.address;textoOpcional('guiaIntro','');textoOpcional('guiaObs','');instrucoes(criterio.instrucoes);$('notas').replaceChildren(...dados.map(([n,_,d])=>{const b=document.createElement('button');b.type='button';b.textContent=String(n);b.setAttribute('aria-pressed','false');b.onclick=()=>{nota=n;for(const item of $('notas').children)item.setAttribute('aria-pressed',String(item===b));$('descricao').textContent=String(d);$('confirmar').disabled=false;};return b;}));$('descricao').textContent='Selecione uma nota.';$('confirmar').disabled=true;}
async function carregar(){await Excel.run(async c=>{const s=c.workbook.worksheets.getActiveWorksheet(),r=c.workbook.getSelectedRange();s.load('name');r.load('rowIndex,columnIndex,rowCount,columnCount,address');await c.sync();if(elegivelMetodologia(s.name,r)){mostrarMetodologia();return;}if(s.name===ABA_IDENTIFICACAO&&elegivelTutorialEquipe(r)){mostrarTutorialEquipe();return;}if(s.name===ABA_IDENTIFICACAO&&(elegivelTutorial(r)||elegivelTutorialEquipe(r))){mostrarTutorial();return;}if(s.name!==ABA||!elegivelPainel(r)){limpar();return;}if(r.rowIndex===LINHA_CABECALHO){mostrarGuia({address:r.address},GUIAS[r.columnIndex]||CRITERIOS[r.columnIndex],true);return;}if(GUIAS[r.columnIndex]){mostrarGuia({address:r.address},GUIAS[r.columnIndex]);return;}const criterio=CRITERIOS[r.columnIndex],tab=c.workbook.worksheets.getItem(criterio.aba).getRange('A4:C13');tab.load('values');await c.sync();mostrar({row:r.rowIndex,col:r.columnIndex,address:r.address},criterio,tab.values);});}
// Keep the runtime active and show the panel for an eligible cell or the tutorial area.
async function selecaoAutomatica(){
  const valido=await Excel.run(async c=>{
    const s=c.workbook.worksheets.getActiveWorksheet(),r=c.workbook.getSelectedRange();
    s.load('name');r.load('rowIndex,columnIndex,rowCount,columnCount');await c.sync();
    return elegivelMetodologia(s.name,r)||(s.name===ABA&&elegivelPainel(r))||(s.name===ABA_IDENTIFICACAO&&(elegivelTutorial(r)||elegivelTutorialEquipe(r)));
  });
  if(!valido){limpar();return;}
  await carregar();
  if(Office.context.requirements.isSetSupported('SharedRuntime','1.1')){
    await Office.addin.showAsTaskpane();
  }
}
async function ativarInicializacao(){
  if(!Office.context.requirements.isSetSupported('SharedRuntime','1.1')){
    status('Shared Runtime indisponível neste Excel.',true);return;
  }
  await Office.addin.setStartupBehavior(Office.StartupBehavior.load);
  status('Inicialização automática configurada para este arquivo. Salve e reabra para testar.');
}
async function ajustar(c,s,ini,fim){if(ini>fim)return;const used=s.getUsedRange();used.load('columnIndex,columnCount');await c.sync();for(let start=ini;start<=fim;start+=100){const ranges=[];for(let i=start;i<=Math.min(start+99,fim);i++){const r=s.getRangeByIndexes(i,used.columnIndex,1,used.columnCount);r.format.verticalAlignment='Distributed';r.format.autofitRows();r.format.load('rowHeight');ranges.push(r);}await c.sync();for(const r of ranges){if(typeof r.format.rowHeight==='number')r.format.rowHeight=Math.min(409,r.format.rowHeight+10);}await c.sync();}}
async function alteracao(e){if(e.source==='Remote')return;await Excel.run(async c=>{const s=c.workbook.worksheets.getItem(ABA),r=s.getRange(e.address);r.load('rowIndex,columnIndex,rowCount,columnCount,values,valueTypes');await c.sync();const ini=Math.max(PRIMEIRA,r.rowIndex),fim=Math.min(ULTIMA,r.rowIndex+r.rowCount-1);if(ini>fim)return;let aviso='';if(elegivel(r)){const v=r.values[0][0];if(typeof v==='string'&&v!==''&&r.valueTypes[0][0]!=='Error'&&!/^[-+]?\d+(?:[.,]\d+)?$/.test(v.trim())){const criterio=CRITERIOS[r.columnIndex],tab=c.workbook.worksheets.getItem(criterio.aba).getRange('A4:C13');tab.load('values');await c.sync();const item=tab.values.find(x=>String(x[2]).toLocaleLowerCase('pt-BR')===v.toLocaleLowerCase('pt-BR'));if(item){c.runtime.enableEvents=false;await c.sync();try{r.values=[[item[0]]];await c.sync();}finally{c.runtime.enableEvents=true;await c.sync();}}else{aviso='Valor não encontrado. Coluna: '+(r.columnIndex+1)+'\nQuantidade de caracteres: '+v.length+'\nValor selecionado: '+v+'\nAba consultada: '+criterio.aba;}}}await ajustar(c,s,ini,fim);if(aviso)status(aviso,true);});}
async function confirmar(a,n){await Excel.run(async c=>{const s=c.workbook.worksheets.getItem(ABA),r=s.getCell(a.row,a.col);c.runtime.enableEvents=false;await c.sync();try{r.values=[[n]];await c.sync();await ajustar(c,s,a.row,a.row);}finally{c.runtime.enableEvents=true;await c.sync();}});limpar();status('Classificação registrada em '+a.address+'.');}
Office.onReady(info=>{if(info.host!==Office.HostType.Excel){status('Abra este suplemento no Excel.',true);return;}if(!Office.context.requirements.isSetSupported('ExcelApi','1.8')){status('Este ambiente não oferece ExcelApi 1.8.',true);return;}enfileirar(async()=>{await Excel.run(async c=>{const s=c.workbook.worksheets.getItem(ABA);s.onChanged.add(e=>enfileirar(()=>alteracao(e)));s.onSelectionChanged.add(()=>enfileirar(selecaoAutomatica));const entrada=c.workbook.worksheets.getItemOrNullObject(ABA_IDENTIFICACAO);await c.sync();if(!entrada.isNullObject){entrada.onSelectionChanged.add(()=>enfileirar(selecaoAutomatica));await c.sync();}});$('reler').disabled=false;$('ativarAuto').disabled=false;status('Suplemento ativo.');await carregar();});});
$('reler').onclick=()=>enfileirar(carregar);$('cancelar').onclick=()=>{limpar();status('Seleção cancelada. Nenhum valor alterado.');};$('confirmar').onclick=()=>{if(!alvo||nota===null)return;const a={...alvo},n=nota;$('confirmar').disabled=true;enfileirar(()=>confirmar(a,n));};

$('ativarAuto').onclick=()=>enfileirar(ativarInicializacao);

// Royal Barbershop: serviços, horários, agendamento e links de WhatsApp
// Edite os dados abaixo; o restante da página se atualiza sozinho.

const WHATSAPP = '5592986269030'; // (92) 98626-9030

// Endereço final do site. Se mudar, troque também canonical e og:url no <head>.
const SITE_URL = 'https://royalbarber.com.br/';

// Link do botão "Avalie no Google". Quando tiver o Place ID do perfil, troque por:
// https://search.google.com/local/writereview?placeid=SEU_PLACE_ID (abre direto a tela de avaliar)
const LINK_AVALIAR = 'https://www.google.com/maps/search/?api=1&query=Royal+Barbearia+%26+Shop+Av.+Maneca+Marques+443+Manaus';

// Nota no Google, usada nos números da seção "Sobre" e na seção de avaliações.
const NOTA_GOOGLE = '5,0';

// Preços em reais, só o número (40 = R$ 40; 89.9 = R$ 89,90).
const SERVICOS = [
  { nome: 'Corte social', preco: 40 },
  { nome: 'Corte degradê', preco: 45 },
  { nome: 'Corte na tesoura', preco: 50 },
  { nome: 'Corte militar', preco: 35 },
  { nome: 'Corte + barba', preco: 75 },
  { nome: 'Corte + barba + sobrancelha', preco: 85 },
  { nome: 'Barba', preco: 40 },
  { nome: 'Barboterapia', preco: 50 },
  { nome: 'Hidratação', preco: 35 },
  { nome: 'Acabamento', preco: 20 }
];

// Planos de assinatura. destaque: true pinta o card de creme. etiqueta é opcional.
// O menor preço daqui aparece em "Planos a partir de". Se mudar, atualize também o og:description no <head>.
const PLANOS = [
  {
    nome: 'Plano VIP',
    dias: 'Segunda, terça e quarta',
    itens: [{ nome: 'Corte', preco: 89.9 }, { nome: 'Corte + barba', preco: 129.9 }],
    origem: 'plano_vip'
  },
  {
    nome: 'Plano Royal',
    dias: 'Segunda a sábado',
    etiqueta: 'Todos os dias',
    destaque: true,
    itens: [{ nome: 'Corte', preco: 109.9 }, { nome: 'Corte + barba', preco: 189.9 }],
    origem: 'plano_royal'
  }
];

// Horário de funcionamento por dia da semana (0 = domingo … 6 = sábado). null = fechado.
// abre/fecha em horas cheias. confirmar: true mostra "a confirmar" na tabela de horários.
// A CONFIRMAR COM O DONO: quinta fecha às 19h (Google) ou 20h (Instagram)? Sábado abaixo é provisório.
// A agenda, a tabela de horários, o "Atendimento Seg–Sáb" e os dados para o Google saem daqui.
const HORARIO = {
  0: null,
  1: { abre: 9, fecha: 18 },
  2: { abre: 9, fecha: 18 },
  3: { abre: 9, fecha: 18 },
  4: { abre: 9, fecha: 20 },
  5: { abre: 9, fecha: 20 },
  6: { abre: 9, fecha: 18, confirmar: true }
};

const PAUSA = [12, 13];      // horas sem atendimento (almoço)
const DIAS_NA_AGENDA = 7;    // quantos dias abertos aparecem para escolher
const ANTECEDENCIA_MIN = 60; // hoje, só horários com pelo menos 60 min de antecedência

const NOMES_DIA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const CURTO_DIA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

const escolha = { servico: null, dia: null, hora: null };

// ---------- utilidades ----------

const linkWhats = (texto) =>
  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`${texto} (pelo site)`)}`;

// 40 → "R$ 40"; 89.9 → "R$ 89,90"
const reais = (valor) => `R$ ${valor.toLocaleString('pt-BR', {
  minimumFractionDigits: Number.isInteger(valor) ? 0 : 2,
  maximumFractionDigits: 2
})}`;

const doisDigitos = (n) => String(n).padStart(2, '0');
const chaveData = (d) => `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}-${doisDigitos(d.getDate())}`;
const dataCurta = (d) => `${doisDigitos(d.getDate())}/${doisDigitos(d.getMonth() + 1)}`;

// Envia o evento ao Google Analytics e ao Pixel da Meta, se estiverem instalados no <head>.
function registrar(evento, detalhes = {}) {
  if (typeof window.gtag === 'function') window.gtag('event', evento, detalhes);
  if (typeof window.fbq === 'function') window.fbq('trackCustom', evento, detalhes);
}

// ---------- dias e horários ----------

function proximosDias() {
  const dias = [];
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  for (let i = 0; dias.length < DIAS_NA_AGENDA && i < 21; i++) {
    const d = new Date(hoje);
    d.setDate(hoje.getDate() + i);
    if (HORARIO[d.getDay()] && horariosDoDia(d).length) dias.push(d);
  }
  return dias;
}

function horariosDoDia(data) {
  const h = HORARIO[data.getDay()];
  if (!h) return [];
  const limite = new Date(Date.now() + ANTECEDENCIA_MIN * 60000);
  const lista = [];
  for (let hora = h.abre; hora < h.fecha; hora++) {
    if (PAUSA.includes(hora)) continue;
    const inicio = new Date(data);
    inicio.setHours(hora, 0, 0, 0);
    if (inicio < limite) continue;
    lista.push(`${doisDigitos(hora)}:00`);
  }
  return lista;
}

function rotuloDia(d) {
  const hoje = new Date();
  const amanha = new Date();
  amanha.setDate(hoje.getDate() + 1);
  if (chaveData(d) === chaveData(hoje)) return `Hoje · ${dataCurta(d)}`;
  if (chaveData(d) === chaveData(amanha)) return `Amanhã · ${dataCurta(d)}`;
  return `${CURTO_DIA[d.getDay()]} · ${dataCurta(d)}`;
}

// ---------- montagem da página ----------

function criarCards() {
  const alvo = document.getElementById('cards');
  SERVICOS.forEach((s) => {
    const card = document.createElement('article');
    card.className = 'card';
    card.innerHTML = `
      <div class="foto card__foto">
        <p class="foto__aviso">[FOTO]</p>
        <span class="card__preco">${reais(s.preco)}</span>
      </div>
      <div class="card__corpo">
        <h3 class="card__nome">${s.nome}</h3>
        <a href="#agendar" class="btn">ESCOLHER</a>
      </div>`;
    card.querySelector('a').addEventListener('click', () => selecionar('servico', s.nome));
    alvo.appendChild(card);
  });
}

function criarBotao(alvo, chave, valor, texto) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'opcao';
  b.textContent = texto;
  b.dataset.chave = chave;
  b.dataset.valor = valor;
  b.addEventListener('click', () => selecionar(chave, valor));
  alvo.appendChild(b);
}

function criarServicos() {
  const alvo = document.getElementById('opcoes-servico');
  SERVICOS.forEach((s) => criarBotao(alvo, 'servico', s.nome, s.nome));
}

let diasDisponiveis = [];

function criarDias() {
  const alvo = document.getElementById('opcoes-dia');
  diasDisponiveis = proximosDias();
  diasDisponiveis.forEach((d) => criarBotao(alvo, 'dia', chaveData(d), rotuloDia(d)));
}

function criarHoras() {
  const alvo = document.getElementById('opcoes-hora');
  alvo.innerHTML = '';
  const dia = diasDisponiveis.find((d) => chaveData(d) === escolha.dia);
  if (!dia) {
    alvo.innerHTML = '<p class="opcoes__dica">Escolha um dia para ver os horários livres.</p>';
    return;
  }
  const horas = horariosDoDia(dia);
  if (!horas.includes(escolha.hora)) escolha.hora = null;
  horas.forEach((h) => criarBotao(alvo, 'hora', h, h));
}

// Tabela de horários do contato, agrupando dias seguidos com o mesmo horário.
function criarTabelaHorario() {
  const alvo = document.getElementById('horario-linhas');
  if (!alvo) return;
  const ordem = [1, 2, 3, 4, 5, 6, 0];
  const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const grupos = [];
  ordem.forEach((dia) => {
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && igual(HORARIO[ultimo.dias[0]], HORARIO[dia])) ultimo.dias.push(dia);
    else grupos.push({ dias: [dia] });
  });
  alvo.innerHTML = '';
  grupos.forEach(({ dias }) => {
    const h = HORARIO[dias[0]];
    const primeiro = NOMES_DIA[dias[0]];
    const ultimo = NOMES_DIA[dias[dias.length - 1]].toLowerCase();
    let nome = primeiro;
    if (dias.length === 2) nome = `${primeiro} e ${ultimo}`;
    if (dias.length > 2) nome = `${primeiro} a ${ultimo}`;
    let valor = '<span class="apagado">Fechado</span>';
    if (h && h.confirmar) valor = '<span class="ouro">[A CONFIRMAR]</span>';
    else if (h) valor = `<span>${h.abre}h às ${h.fecha}h</span>`;
    alvo.insertAdjacentHTML('beforeend', `<div class="horario__linha"><span>${nome}</span>${valor}</div>`);
  });
}

function criarPlanos() {
  const alvo = document.getElementById('planos-lista');
  if (!alvo) return;
  alvo.innerHTML = '';
  PLANOS.forEach((p) => {
    const nome = `<h3 class="plano__nome">${p.nome}</h3>`;
    const topo = p.etiqueta
      ? `<div class="plano__topo">${nome}<span class="etiqueta">${p.etiqueta.toUpperCase()}</span></div>`
      : nome;
    const itens = p.itens.map((i) =>
      `<div class="plano__item"><span>${i.nome}</span><span class="plano__preco">${reais(i.preco)}<small>/mês</small></span></div>`
    ).join('');
    alvo.insertAdjacentHTML('beforeend', `
      <div class="plano${p.destaque ? ' plano--destaque' : ''}">
        ${topo}
        <p class="plano__dias">${p.dias.toUpperCase()}</p>
        ${itens}
        <a class="btn ${p.destaque ? 'btn--escuro' : 'btn--contorno'}" href="#"
          data-whats="Olá, Royal! Tenho interesse no ${p.nome}." data-evento="clique_whatsapp" data-origem="${p.origem}">
          QUERO O ${p.nome.toUpperCase()}</a>
      </div>`);
  });
}

// Dias abertos em sequência, ex.: "Seg–Sáb".
function diasDeAtendimento() {
  const abertos = [1, 2, 3, 4, 5, 6, 0].filter((d) => HORARIO[d]);
  if (!abertos.length) return '';
  const primeiro = CURTO_DIA[abertos[0]];
  const ultimo = CURTO_DIA[abertos[abertos.length - 1]];
  return abertos.length === 1 ? primeiro : `${primeiro}–${ultimo}`;
}

// Preenche os textos marcados com data-dado="…" a partir dos dados do topo do arquivo.
function preencherDados() {
  const menorPlano = Math.min(...PLANOS.flatMap((p) => p.itens.map((i) => i.preco)));
  const dados = {
    nota: NOTA_GOOGLE,
    'planos-a-partir': reais(menorPlano),
    atendimento: diasDeAtendimento()
  };
  document.querySelectorAll('[data-dado]').forEach((el) => {
    if (dados[el.dataset.dado]) el.textContent = dados[el.dataset.dado];
  });
}

// Dados da barbearia no formato que o Google lê (JSON-LD), montados a partir de HORARIO e SERVICOS.
// Dias com confirmar: true ficam de fora até o horário ser confirmado.
function criarDadosGoogle() {
  const NOMES_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const grupos = {};
  [1, 2, 3, 4, 5, 6, 0].forEach((d) => {
    const h = HORARIO[d];
    if (!h || h.confirmar) return;
    const chave = `${doisDigitos(h.abre)}:00-${doisDigitos(h.fecha)}:00`;
    (grupos[chave] = grupos[chave] || []).push(NOMES_EN[d]);
  });
  const precos = SERVICOS.map((s) => s.preco);
  const dados = {
    '@context': 'https://schema.org',
    '@type': 'HairSalon',
    name: 'Royal Barbershop',
    alternateName: 'Royal Barbearia & Shop',
    description: 'Barbearia no Parque 10, Manaus: corte masculino, degradê, barba e planos de assinatura.',
    url: SITE_URL,
    telephone: `+${WHATSAPP.slice(0, 2)}-${WHATSAPP.slice(2, 4)}-${WHATSAPP.slice(4, 9)}-${WHATSAPP.slice(9)}`,
    priceRange: `${reais(Math.min(...precos))} a ${reais(Math.max(...precos))}`,
    currenciesAccepted: 'BRL',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Av. Maneca Marques, 443, Parque Dez de Novembro',
      addressLocality: 'Manaus',
      addressRegion: 'AM',
      postalCode: '69055-021',
      addressCountry: 'BR'
    },
    hasMap: 'https://www.google.com/maps/search/?api=1&query=Royal+Barbearia+Av.+Maneca+Marques+443+Manaus',
    openingHoursSpecification: Object.entries(grupos).map(([chave, dias]) => {
      const [opens, closes] = chave.split('-');
      return { '@type': 'OpeningHoursSpecification', dayOfWeek: dias, opens, closes };
    }),
    sameAs: ['https://www.instagram.com/royalbarber.oficial/']
  };
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(dados);
  document.head.appendChild(script);
}

// ---------- estado do agendamento ----------

function selecionar(chave, valor) {
  escolha[chave] = valor;
  if (chave === 'dia') criarHoras();
  atualizar();
}

function faltando() {
  const falta = [];
  if (!escolha.servico) falta.push('serviço');
  if (!escolha.dia) falta.push('dia');
  if (!escolha.hora) falta.push('horário');
  return falta;
}

function textoDia() {
  const d = diasDisponiveis.find((x) => chaveData(x) === escolha.dia);
  return d ? `${NOMES_DIA[d.getDay()].toLowerCase()} (${dataCurta(d)})` : '';
}

function atualizar() {
  document.querySelectorAll('.opcao').forEach((b) => {
    b.setAttribute('aria-pressed', String(escolha[b.dataset.chave] === b.dataset.valor));
  });
  const resumo = document.getElementById('resumo');
  const botao = document.getElementById('btn-confirmar');
  const falta = faltando();
  if (falta.length) {
    resumo.textContent = `Falta escolher: ${falta.join(', ')}`;
    resumo.classList.add('agenda__resumo--pendente');
    botao.setAttribute('aria-disabled', 'true');
    botao.removeAttribute('target');
    botao.href = '#agendar';
    return;
  }
  const { servico, hora } = escolha;
  resumo.textContent = `${servico} · ${textoDia()} · ${hora}`;
  resumo.classList.remove('agenda__resumo--pendente');
  botao.removeAttribute('aria-disabled');
  botao.target = '_blank';
  botao.href = linkWhats(`Olá, Royal! Quero agendar: ${servico}, ${textoDia()} às ${hora}.`);
}

function ligarConfirmar() {
  document.getElementById('btn-confirmar').addEventListener('click', (e) => {
    const falta = faltando();
    if (!falta.length) {
      registrar('clique_whatsapp', { origem: 'agendamento', servico: escolha.servico });
      return;
    }
    e.preventDefault();
    const grupo = { 'serviço': 'opcoes-servico', dia: 'opcoes-dia', 'horário': 'opcoes-hora' }[falta[0]];
    const primeiro = document.querySelector(`#${grupo} .opcao`);
    if (primeiro) primeiro.focus();
  });
}

// ---------- links e medição ----------

function ligarBotoesWhats() {
  document.querySelectorAll('[data-whats]').forEach((a) => {
    a.href = linkWhats(a.dataset.whats);
    a.target = '_blank';
    a.rel = 'noopener';
  });
  document.querySelectorAll('[data-avaliar]').forEach((a) => { a.href = LINK_AVALIAR; });
}

// Qualquer link com data-evento é contado ao ser clicado (data-origem diz de onde veio).
function ligarMedicao() {
  document.addEventListener('click', (e) => {
    const alvo = e.target.closest('[data-evento]');
    if (alvo) registrar(alvo.dataset.evento, { origem: alvo.dataset.origem || '' });
  });
}

// Botão flutuante: aparece depois do topo da página e some na seção de agendamento.
function ligarFlutuante() {
  const botao = document.querySelector('.whats-flutuante');
  if (!botao || !('IntersectionObserver' in window)) return;
  const visiveis = new Set();
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((en) => (en.isIntersecting ? visiveis.add(en.target.id) : visiveis.delete(en.target.id)));
    botao.classList.toggle('whats-flutuante--visivel', visiveis.size === 0);
  });
  ['inicio', 'agendar'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) observador.observe(el);
  });
}

// Menu: marca a seção que está na tela enquanto o cliente rola a página.
function ligarMenuAtivo() {
  const links = [...document.querySelectorAll('.menu a[href^="#"]')];
  if (!links.length || !('IntersectionObserver' in window)) return;
  const marcar = (id) => links.forEach((a) => {
    const ativo = a.getAttribute('href') === `#${id}`;
    a.classList.toggle('ativo', ativo);
    if (ativo) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
  // Conta como "na tela" a seção que cruza uma faixa no terço de cima da janela.
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((en) => { if (en.isIntersecting) marcar(en.target.id); });
  }, { rootMargin: '-30% 0px -65% 0px' });
  // Observa todas as seções: nas que não estão no menu (início, agendar) nenhum item fica marcado.
  document.querySelectorAll('main section[id]').forEach((secao) => observador.observe(secao));
}

// Menu do celular: o botão abre e fecha; tocar num item ou apertar Esc fecha.
function ligarMenuCelular() {
  const topo = document.querySelector('.topo');
  const botao = document.querySelector('.menu-botao');
  if (!topo || !botao) return;
  const abrir = (sim) => {
    topo.classList.toggle('topo--aberto', sim);
    botao.setAttribute('aria-expanded', String(sim));
    botao.setAttribute('aria-label', sim ? 'Fechar menu' : 'Abrir menu');
  };
  botao.addEventListener('click', () => abrir(!topo.classList.contains('topo--aberto')));
  document.querySelectorAll('.menu a').forEach((a) => a.addEventListener('click', () => abrir(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && topo.classList.contains('topo--aberto')) { abrir(false); botao.focus(); }
  });
}

// Setas dos serviços (computador): andam dois cards por vez e se apagam no começo e no fim.
function ligarSetas() {
  const trilho = document.getElementById('cards');
  const setas = document.querySelectorAll('.seta');
  if (!trilho || !setas.length) return;
  const passo = () => {
    const card = trilho.querySelector('.card');
    return card ? (card.getBoundingClientRect().width + 18) * 2 : trilho.clientWidth * 0.8;
  };
  const conferir = () => {
    const fim = trilho.scrollWidth - trilho.clientWidth - 2;
    setas[0].disabled = trilho.scrollLeft <= 2;
    setas[1].disabled = trilho.scrollLeft >= fim;
  };
  setas.forEach((s) => s.addEventListener('click', () => {
    trilho.scrollBy({ left: passo() * Number(s.dataset.direcao) });
  }));
  trilho.addEventListener('scroll', conferir, { passive: true });
  window.addEventListener('resize', conferir);
  conferir();
}

criarCards();
criarPlanos();
preencherDados();
criarDadosGoogle();
criarServicos();
criarDias();
criarHoras();
criarTabelaHorario();
ligarBotoesWhats();
ligarConfirmar();
ligarMedicao();
ligarFlutuante();
ligarMenuAtivo();
ligarMenuCelular();
ligarSetas();
atualizar();

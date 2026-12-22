// Contato
const numero = CONTATO.whatsapp.replace(/\D/g, "");
const acoes = document.getElementById("contato-acoes");

function criar(tag, props) {
  return Object.assign(document.createElement(tag), props);
}

if (numero) {
  const link = `https://wa.me/${numero}?text=${encodeURIComponent(CONTATO.mensagem)}`;
  document.querySelectorAll("[data-whatsapp]").forEach((a) => { a.href = link; });
  acoes.children[0].replaceWith(criar("a", { className: "botao botao-claro", href: link, textContent: "Falar no WhatsApp" }));
}
if (CONTATO.email) {
  acoes.children[1].replaceWith(criar("a", { href: `mailto:${CONTATO.email}`, textContent: CONTATO.email }));
} else if (numero) {
  acoes.children[1].remove(); // sem e-mail ainda: fica só o WhatsApp
}

// Projetos: a mensagem de lista vazia some quando existe pelo menos um
if (PROJETOS.length) {
  const lista = criar("ul", { className: "grade-projetos" });
  for (const p of PROJETOS) {
    const item = criar("li", {});
    const titulo = criar("h3", {});
    titulo.append(p.link ? criar("a", { href: p.link, textContent: p.nome }) : p.nome);
    item.append(
      criar("img", { src: p.imagem, alt: `Tela do projeto ${p.nome}`, loading: "lazy", width: 1200, height: 900 }),
      titulo,
      criar("p", { textContent: [p.tipo, p.descricao].filter(Boolean).join(". ") })
    );
    lista.append(item);
  }
  document.getElementById("projetos").classList.add("com-projetos");
  document.getElementById("lista-projetos").replaceChildren(lista);
}

const anima = document.documentElement.classList.contains("anima");
const CURVA = "cubic-bezier(.22, 1, .36, 1)";

// Porta: vazia na entrada, mostra o exemplo quando a pessoa desce e esvazia se ela volta
const porta = document.querySelector(".porta");
const telaLarga = matchMedia("(min-width: 60.01rem)");
let vigia;

function vigiarPorta() {
  vigia?.disconnect();
  // Na tela larga, espera o texto do exemplo; na estreita, espera a base da porta
  const alvo = telaLarga.matches ? document.getElementById("exemplo") : porta.querySelector(".porta-luz");
  vigia = new IntersectionObserver(([e]) => {
    porta.classList.toggle("aberta", e.isIntersecting || e.boundingClientRect.top < 0);
  }, { rootMargin: telaLarga.matches ? "0px 0px -30% 0px" : "0px" });
  vigia.observe(alvo);
}
porta.classList.remove("aberta");
telaLarga.addEventListener("change", vigiarPorta);
vigiarPorta();

// Ao escolher um horário, a bicicleta sai por um lado e chega pelo outro
const horas = document.querySelectorAll(".porta [data-hora]");
const bici = document.querySelector(".bicicleta .bici");
const rodas = bici.querySelectorAll(".roda");

function pedalar() {
  if (!anima) return;
  const tempo = { duration: 1100 };
  bici.getAnimations().forEach((a) => a.cancel());
  bici.animate([
    { transform: "translateX(0)", easing: "cubic-bezier(.5, 0, .9, .6)" },
    { transform: "translateX(240px)", offset: .45 },
    { transform: "translateX(-240px)", offset: .4501, easing: CURVA },
    { transform: "translateX(0)" }
  ], tempo);
  rodas.forEach((r) => {
    r.getAnimations().forEach((a) => a.cancel());
    r.animate([{ transform: "rotate(0)" }, { transform: "rotate(720deg)" }], { ...tempo, easing: "ease-in-out" });
  });
}

horas.forEach((botao) => {
  botao.addEventListener("click", () => {
    horas.forEach((b) => b.setAttribute("aria-pressed", String(b === botao)));
    document.getElementById("oficina-aviso").textContent = `Site de exemplo. Escolhido: ${botao.dataset.hora}`;
    pedalar();
  });
});

// Telas: cada parte do site desliza da posição antiga para a nova
const janela = document.getElementById("janela");
const fundo = janela.querySelector(".janela-fundo");
const partes = janela.querySelectorAll("[data-move]");
const modos = document.querySelectorAll("[data-modo]");
const medir = (el) => ({ caixa: el.getBoundingClientRect(), letra: parseFloat(getComputedStyle(el).fontSize) });

function trocarTela(modo, comMovimento) {
  if (janela.dataset.tela === modo) return;
  const antes = [fundo, ...partes].map(medir);
  janela.dataset.tela = modo;
  modos.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.modo === modo)));
  if (!comMovimento) return;

  janela.getAnimations({ subtree: true }).forEach((a) => a.cancel());
  const tempo = { duration: 800, easing: CURVA };
  [fundo, ...partes].forEach((el, n) => {
    const a = antes[n];
    const d = medir(el);
    const mover = `translate(${a.caixa.left - d.caixa.left}px, ${a.caixa.top - d.caixa.top}px)`;
    const largura = a.caixa.width / d.caixa.width;
    const escala = el === fundo ? `scale(${largura}, ${a.caixa.height / d.caixa.height})`
      : `scale(${el.matches("svg") ? largura : a.letra / d.letra})`;
    el.animate([{ transform: `${mover} ${escala}` }, { transform: "none" }], tempo);
  });
  janela.querySelector(".j-menu").animate([{ opacity: 0 }, { opacity: 0, offset: .5 }, { opacity: 1 }], tempo);
}

let escolheu = false;
modos.forEach((b) => b.addEventListener("click", () => {
  escolheu = true;
  trocarTela(b.dataset.modo, anima);
}));

if (anima) {
  // Começa no celular e abre para o computador quando a pessoa chega
  trocarTela("celular", false);
  new IntersectionObserver(([e], obs) => {
    if (!e.isIntersecting) return;
    obs.disconnect();
    setTimeout(() => { if (!escolheu) trocarTela("computador", true); }, 600);
  }, { threshold: .6 }).observe(janela);

  const entradas = new IntersectionObserver((itens) => {
    for (const e of itens) {
      if (!e.isIntersecting) continue;
      e.target.classList.add("visto");
      entradas.unobserve(e.target);
    }
  }, { threshold: .3 });
  document.querySelectorAll("[data-entra]").forEach((el) => entradas.observe(el));
}

// Menu do celular: fecha ao escolher um destino
const menu = document.getElementById("menu");
menu.addEventListener("click", (e) => {
  if (e.target.closest("a") && menu.matches(":popover-open")) menu.hidePopover();
});

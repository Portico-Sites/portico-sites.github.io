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

if (numero) {
  // 5513999998888 aparece como (13) 99999-8888
  const visivel = numero.replace(/^55(\d{2})(\d{4,5})(\d{4})$/, "($1) $2-$3");
  acoes.firstElementChild.after(criar("a", { href: `tel:+${numero}`, textContent: visivel }));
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
requestAnimationFrame(() => requestAnimationFrame(() => porta.classList.add("pronta")));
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

// Telas: cada parte do site desliza da posição em que está para a nova.
// Se a pessoa clica no meio do caminho, o movimento continua dali.
const janela = document.getElementById("janela");
const fundo = janela.querySelector(".janela-fundo");
const menuExemplo = janela.querySelector(".j-menu");
const horasExemplo = [...janela.querySelectorAll(".j-horas span")];
const pecas = [fundo, ...janela.querySelectorAll("[data-move]")];
const modos = document.querySelectorAll("[data-modo]");
const IDA_VOLTA = "cubic-bezier(.77, 0, .175, 1)";
let troca;

function medir(el) {
  const estilo = getComputedStyle(el);
  const escala = new DOMMatrix(estilo.transform).a; // conta também o tamanho no meio do movimento
  return { caixa: el.getBoundingClientRect(), letra: parseFloat(estilo.fontSize) * escala, opaco: Number(estilo.opacity) };
}
const deslocar = (a, d) => `translate(${a.caixa.left - d.caixa.left}px, ${a.caixa.top - d.caixa.top}px)`;

function deslizar(modo) {
  const antes = pecas.map(medir);
  const menuAntes = medir(menuExemplo);
  const horasAntes = horasExemplo.map((h) => Number(getComputedStyle(h).opacity));
  const emLinha = () => horasExemplo[0].offsetTop === horasExemplo[2].offsetTop;
  const linhaAntes = emLinha();
  janela.getAnimations({ subtree: true }).forEach((a) => a.cancel());
  janela.dataset.tela = modo;
  const depois = pecas.map(medir);
  const menuDepois = medir(menuExemplo);

  const tempo = { duration: 850, easing: IDA_VOLTA };
  pecas.forEach((el, n) => {
    const a = antes[n], d = depois[n];
    const x = a.caixa.width / d.caixa.width, y = a.caixa.height / d.caixa.height;
    if (el === fundo || el.matches("i")) {
      // Caixas esticam; o canto é compensado para não deformar
      const raio = parseFloat(getComputedStyle(el).borderTopLeftRadius);
      el.animate([
        { transform: `${deslocar(a, d)} scale(${x}, ${y})`, borderRadius: `${raio / x}px / ${raio / y}px` },
        { transform: "none", borderRadius: `${raio}px / ${raio}px` }
      ], tempo);
    } else {
      const escala = el.matches("svg") ? x : a.letra / d.letra;
      el.animate([{ transform: `${deslocar(a, d)} scale(${escala})` }, { transform: "none" }], tempo);
    }
  });

  // Os dois últimos horários mudam de linha: somem de leve no trajeto para não passar por cima dos outros
  if (emLinha() !== linhaAntes) {
    [2, 3].forEach((n) => horasExemplo[n].animate([
      { opacity: horasAntes[n], easing: "ease" }, { opacity: 0, offset: .3 }, { opacity: 0, offset: .62, easing: "ease" }, { opacity: 1 }
    ], tempo.duration));
  }

  const volta = modo === "computador" ? 360 : -360;
  janela.querySelectorAll(".roda").forEach((r) => r.animate([{ transform: "rotate(0)" }, { transform: `rotate(${volta}deg)` }], tempo));

  if (modo === "computador") {
    menuExemplo.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, delay: 500, easing: "ease", fill: "backwards" });
  } else if (menuAntes.caixa.width) {
    const lugar = `${deslocar(menuAntes, menuDepois)} scale(${menuAntes.letra / menuDepois.letra})`;
    menuExemplo.animate([
      { opacity: menuAntes.opaco, visibility: "visible", transform: lugar },
      { opacity: 0, visibility: "visible", transform: lugar }
    ], { duration: 200, easing: "ease" });
  }
}

// Para quem pede menos movimento: nada se desloca, uma tela dá lugar à outra
async function esmaecer(modo) {
  const minha = troca = {};
  const saida = janela.animate({ opacity: 0 }, { duration: 180, easing: "ease", fill: "forwards" });
  await saida.finished.catch(() => {});
  if (minha !== troca) return;
  janela.dataset.tela = modo;
  janela.getAnimations().forEach((a) => a.cancel());
  janela.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: "ease" });
}

let telaEscolhida = janela.dataset.tela;
function trocarTela(modo) {
  if (telaEscolhida === modo) return;
  telaEscolhida = modo;
  modos.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.modo === modo)));
  if (anima) deslizar(modo);
  else esmaecer(modo);
}

let escolheu = false;
modos.forEach((b) => b.addEventListener("click", () => {
  escolheu = true;
  trocarTela(b.dataset.modo);
}));

if (anima) {
  // Começa no celular e abre para o computador quando a pessoa chega
  trocarTela("celular");
  janela.getAnimations({ subtree: true }).forEach((a) => a.finish());
  new IntersectionObserver(([e], obs) => {
    if (!e.isIntersecting) return;
    obs.disconnect();
    setTimeout(() => { if (!escolheu) trocarTela("computador"); }, 600);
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

/* =========================================================================
   Biblioteca do Bairro — comportamento da página
   DOM do Zero (exercícios 05, 07, 09, 10, 11, 12, 13, 14, 15)
   + localStorage (temas, ficha do leitor, lista de leitura, pesquisas)
   ========================================================================= */

// ---------------------------------------------------------------- 0. chaves
const CHAVES = {
    tema: "biblioteca:tema",
    favoritos: "biblioteca:favoritos",
    leitor: "biblioteca:leitor",
    leitura: "biblioteca:leitura",
    pesquisas: "biblioteca:pesquisas",
    visitas: "biblioteca:visitas",
    aviso: "biblioteca:aviso-fechado",
};

const PREFIXO = "biblioteca:";
const SETE_DIAS = 7 * 24 * 60 * 60 * 1000;

const $ = (seletor) => document.querySelector(seletor);
const $$ = (seletor) => [...document.querySelectorAll(seletor)];

// --------------------------------------------------- 1. ler / guardar (JSON)
function ler(chave, porOmissao) {
    try {
        const texto = localStorage.getItem(chave);
        return texto === null ? porOmissao : JSON.parse(texto);
    } catch {
        return porOmissao;          // JSON estragado não rebenta a página
    }
}

function guardar(chave, valor) {
    try {
        localStorage.setItem(chave, JSON.stringify(valor));
        return true;
    } catch (erro) {
        toast(`Não foi possível guardar (${erro.name}).`, "!");
        return false;
    }
}

// ------------------------------------------------------------- 2. toasts
function toast(texto, icone = "✓") {
    const caixa = $("#toasts");
    const el = document.createElement("div");
    el.className = "toast";

    const marca = document.createElement("span");
    marca.className = "icone";
    marca.textContent = icone;

    const corpo = document.createElement("span");
    corpo.textContent = texto;

    el.append(marca, corpo);
    caixa.append(el);

    setTimeout(() => {
        el.classList.add("sai");
        el.addEventListener("animationend", () => el.remove(), { once: true });
    }, 3200);
}

// -------------------------------------------------- 3. menu (exercício 09)
const botaoMenu = $("#abrir-menu");
const navPrincipal = $("#nav-principal");

function fecharMenu() {
    navPrincipal.classList.remove("aberto");
    botaoMenu.setAttribute("aria-expanded", "false");
}

botaoMenu.addEventListener("click", () => {
    const aberto = navPrincipal.classList.toggle("aberto");
    botaoMenu.setAttribute("aria-expanded", String(aberto));
});

navPrincipal.addEventListener("click", (evento) => {
    if (evento.target.closest("a")) fecharMenu();   // ao escolher uma secção, fecha
});

// ------------------------------------------- 4. tema (claro / escuro / sistema)
const botoesTema = $$(".tema button");
const sistemaEscuro = matchMedia("(prefers-color-scheme: dark)");

function modoGuardado() {
    const guardado = ler(CHAVES.tema, "sistema");
    return guardado === "claro" || guardado === "escuro" ? guardado : "sistema";
}

function aplicarTema() {
    const modo = modoGuardado();
    const efetivo = modo === "sistema" ? (sistemaEscuro.matches ? "escuro" : "claro") : modo;

    document.documentElement.dataset.tema = efetivo;
    for (const botao of botoesTema) {
        botao.setAttribute("aria-pressed", String(botao.dataset.modo === modo));
    }

    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = efetivo === "escuro" ? "#101820" : "#f7f1e6";
}

for (const botao of botoesTema) {
    botao.addEventListener("click", () => {
        const modo = botao.dataset.modo;
        if (modo === "sistema") {
            localStorage.removeItem(CHAVES.tema);
            toast("A seguir o tema do sistema.", "🖥");
        } else {
            guardar(CHAVES.tema, modo);
            toast(modo === "escuro" ? "Modo escuro ligado." : "Modo claro ligado.",
                  modo === "escuro" ? "🌙" : "☀");
        }
        aplicarTema();
    });
}

sistemaEscuro.addEventListener("change", () => {
    if (modoGuardado() === "sistema") aplicarTema();
});

// ------------------------------------------------ 5. contador de visitas
function contarVisita() {
    const visitas = Number(localStorage.getItem(CHAVES.visitas)) + 1;
    localStorage.setItem(CHAVES.visitas, visitas);

    $("#stat-visitas").textContent = visitas;
    $("#texto-visitas").textContent = visitas === 1 ? "primeira visita" : "visitas tuas";
    return visitas;
}

$("#recomecar").addEventListener("click", () => {
    localStorage.removeItem(CHAVES.visitas);
    contarVisita();
    toast("Contador de visitas reposto.", "↺");
});

// ------------------------------------------------- 6. ficha do leitor
const formLeitor = $("#form-leitor");

function desenharLeitor() {
    const leitor = ler(CHAVES.leitor, null);
    const topo = $("#leitor-topo");
    const generos = $("#leitor-generos");

    generos.replaceChildren();

    if (!leitor) {
        topo.hidden = true;
        generos.hidden = true;
        return;
    }

    topo.hidden = false;
    generos.hidden = false;
    $("#leitor-inicial").textContent = leitor.nome.trim().charAt(0).toUpperCase() || "?";
    $("#leitor-nome").textContent = `Olá, ${leitor.nome}`;
    $("#leitor-cartao").textContent = leitor.cartao ? `Cartão ${leitor.cartao}` : "Sem cartão registado";

    for (const genero of leitor.generos) {
        const etiqueta = document.createElement("span");
        etiqueta.textContent = genero;
        generos.append(etiqueta);
    }
}

formLeitor.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const nome = formLeitor.nome.value.trim();

    if (nome === "") {
        toast("O nome não pode ficar vazio.", "!");
        formLeitor.nome.focus();
        return;
    }

    guardar(CHAVES.leitor, {
        nome,
        cartao: formLeitor.cartao.value.trim(),
        generos: formLeitor.generos.value.split(",").map((g) => g.trim()).filter(Boolean),
    });

    formLeitor.reset();
    desenharLeitor();
    toast(`Ficha de ${nome} guardada.`, "👤");
});

$("#esquecer-leitor").addEventListener("click", () => {
    localStorage.removeItem(CHAVES.leitor);
    desenharLeitor();
    toast("Ficha apagada.", "🗑");
});

// ------------------------------- 7. lista de leitura (12 + 13, por delegação)
let leitura = ler(CHAVES.leitura, []);
let filtroLista = "todos";

function criarItemLeitura(item, indice) {
    const li = document.createElement("li");
    li.dataset.indice = indice;
    if (item.lido) li.classList.add("lido");

    const marcar = document.createElement("button");
    marcar.type = "button";
    marcar.className = "marcador";
    marcar.dataset.acao = "ler";
    marcar.textContent = item.lido ? "✓" : "";
    marcar.setAttribute("aria-label", item.lido ? "Marcar como por ler" : "Marcar como lido");
    marcar.setAttribute("aria-pressed", String(item.lido));

    const titulo = document.createElement("button");
    titulo.type = "button";
    titulo.className = "titulo-item";
    titulo.dataset.acao = "ler";               // clicar no título também marca
    titulo.textContent = item.titulo;

    const acoes = document.createElement("span");
    acoes.className = "acoes-item";

    for (const [acao, simbolo, etiqueta] of [
        ["subir", "↑", "Subir"],
        ["descer", "↓", "Descer"],
        ["remover", "✕", "Remover"],
    ]) {
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "acao-item" + (acao === "remover" ? " remover" : "");
        botao.dataset.acao = acao;
        botao.textContent = simbolo;
        botao.setAttribute("aria-label", `${etiqueta} ${item.titulo}`);
        acoes.append(botao);
    }

    li.append(marcar, titulo, acoes);
    return li;
}

function desenharLeitura() {
    const lista = $("#lista-leitura");
    lista.replaceChildren();

    const lidos = leitura.filter((l) => l.lido).length;
    const total = leitura.length;
    const percentagem = total === 0 ? 0 : Math.round((lidos / total) * 100);

    $("#anel").style.setProperty("--p", percentagem);
    $("#anel-texto").textContent = `${lidos}/${total}`;
    $("#resumo-leitura").textContent = total === 0
        ? "Ainda não tens livros na lista."
        : `${lidos} de ${total} lidos (${percentagem}%)`;
    $("#contador-leitura").textContent = total === 1 ? "1 livro" : `${total} livros`;

    const visiveis = leitura.filter((item) => {
        if (filtroLista === "lidos") return item.lido;
        if (filtroLista === "porLer") return !item.lido;
        return true;
    });

    if (visiveis.length === 0) {
        const vazio = document.createElement("li");
        vazio.className = "vazio-grande";
        vazio.textContent = total === 0
            ? "Junta o primeiro livro para começares a lista."
            : "Nada neste filtro.";
        lista.append(vazio);
        return;
    }

    const fragmento = document.createDocumentFragment();
    for (const item of visiveis) fragmento.append(criarItemLeitura(item, leitura.indexOf(item)));
    lista.append(fragmento);            // uma só alteração à página
}

function atualizarLeitura() {
    guardar(CHAVES.leitura, leitura);
    desenharLeitura();
    atualizarEstatisticas();
}

// um só ouvinte, para os livros que já existem e para os que vierem depois
$("#lista-leitura").addEventListener("click", (evento) => {
    const alvo = evento.target.closest("[data-acao]");
    const li = evento.target.closest("li");
    if (!alvo || !li) return;

    const indice = Number(li.dataset.indice);
    const item = leitura[indice];
    if (!item) return;

    switch (alvo.dataset.acao) {
        case "ler":
            item.lido = !item.lido;
            break;
        case "remover":
            leitura.splice(indice, 1);
            toast(`«${item.titulo}» saiu da lista.`, "🗑");
            break;
        case "subir":
            if (indice === 0) return;
            leitura.splice(indice - 1, 0, leitura.splice(indice, 1)[0]);
            break;
        case "descer":
            if (indice === leitura.length - 1) return;
            leitura.splice(indice + 1, 0, leitura.splice(indice, 1)[0]);
            break;
        default:
            return;
    }

    atualizarLeitura();
});

$("#form-leitura").addEventListener("submit", (evento) => {
    evento.preventDefault();
    const campo = evento.target.querySelector("[name='titulo']");
    const titulo = campo.value.trim();
    if (titulo === "") return;          // nem vazio nem só espaços

    leitura.push({ titulo, lido: false });
    evento.target.reset();
    atualizarLeitura();
    toast(`«${titulo}» juntado à lista.`, "📖");
});

$("#limpar-lista").addEventListener("click", () => {
    if (leitura.length === 0) return;
    leitura = [];
    atualizarLeitura();
    toast("Lista esvaziada.", "🧹");
});

for (const botao of $$("[data-filtro]")) {
    botao.addEventListener("click", () => {
        filtroLista = botao.dataset.filtro;
        $$("[data-filtro]").forEach((b) => b.setAttribute("aria-pressed", String(b === botao)));
        desenharLeitura();
    });
}

// -------------------------------------- 8. progresso do livro (exercício 10)
const rangeProgresso = $("#progresso");
const barraProgresso = $("#barra-progresso");

rangeProgresso.addEventListener("input", () => {
    const valor = Number(rangeProgresso.value);
    barraProgresso.style.width = `${valor}%`;      // valor calculado → style
    $("#texto-progresso").textContent = `${valor}% lido`;
    barraProgresso.classList.toggle("completo", valor === 100);  // estado → classe
});

// ------------------------------------------ 9. últimas pesquisas
let temporizador;

function lerPesquisas() {
    const caixa = ler(CHAVES.pesquisas, null);
    if (!caixa || caixa.versao !== 1) return [];
    if (Date.now() - caixa.guardadoEm > SETE_DIAS) return [];   // velhas: ignorar
    return caixa.dados;
}

function registarPesquisa(termo) {
    const limpo = termo.trim();
    if (limpo.length < 2) return;

    clearTimeout(temporizador);
    temporizador = setTimeout(() => {
        const antigas = lerPesquisas().filter((t) => t !== limpo);
        const dados = [limpo, ...antigas].slice(0, 5);
        guardar(CHAVES.pesquisas, { versao: 1, guardadoEm: Date.now(), dados });
        desenharPesquisas();
    }, 600);
}

function desenharPesquisas() {
    const caixa = $("#ultimas-pesquisas");
    caixa.replaceChildren();
    const pesquisas = lerPesquisas();

    if (pesquisas.length === 0) {
        const vazio = document.createElement("span");
        vazio.className = "vazio";
        vazio.textContent = "As tuas últimas pesquisas aparecem aqui.";
        caixa.append(vazio);
        return;
    }

    const fragmento = document.createDocumentFragment();
    for (const termo of pesquisas) {
        const botao = document.createElement("button");
        botao.type = "button";
        botao.textContent = termo;
        botao.addEventListener("click", () => {
            $("#pesquisa").value = termo;
            filtrarCatalogo();
            fecharMenu();
        });
        fragmento.append(botao);
    }
    caixa.append(fragmento);
}

$("#limpar-pesquisas").addEventListener("click", () => {
    localStorage.removeItem(CHAVES.pesquisas);
    desenharPesquisas();
    toast("Pesquisas apagadas.", "🗑");
});

// ------------------------------- 10. catálogo (template + array + pesquisa)
let catalogo = [];
let favoritos = ler(CHAVES.favoritos, []);
let soDisponiveis = false;

const moldeLivro = $("#tpl-livro");

function normalizar(texto) {
    return String(texto)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

function matiz(titulo) {
    let soma = 0;
    for (const letra of titulo) soma = (soma * 31 + letra.charCodeAt(0)) % 360;
    return soma;
}

// alterna entre o azul e o laranja do tema
function corDaCapa(titulo) {
    return matiz(titulo) % 2 === 0
        ? "linear-gradient(155deg, #2f6da4, #1a3a5c)"
        : "linear-gradient(155deg, #c2691f, #8f4413)";
}

const PALAVRAS_VAZIAS = new Set(["o", "a", "os", "as", "de", "do", "da", "dos", "das", "e", "em", "no", "na", "um", "uma"]);

function iniciais(titulo) {
    const palavras = titulo
        .split(/\s+/)
        .filter((p) => p.length > 1 && !PALAVRAS_VAZIAS.has(p.toLowerCase()));

    return palavras.slice(0, 2).map((p) => p.charAt(0).toUpperCase()).join("")
        || titulo.charAt(0).toUpperCase();
}

function dataCurta(iso) {
    const [ano, mes, dia] = String(iso).split("-");
    return `${dia}/${mes}`;
}

function cartaoLivro(livro) {
    const fragmento = moldeLivro.content.cloneNode(true);
    const artigo = fragmento.querySelector(".livro");

    // data-* : os dados ficam no HTML e leem-se com dataset
    artigo.dataset.id = livro.id;
    artigo.dataset.titulo = livro.titulo;
    artigo.dataset.estado = livro.disponivel ? "disponivel" : "emprestado";
    if (livro.devolucao) artigo.dataset.devolucao = livro.devolucao;

    const lombada = fragmento.querySelector(".lombada");
    lombada.textContent = iniciais(livro.titulo);
    lombada.style.background = corDaCapa(livro.titulo);

    fragmento.querySelector(".livro-titulo").textContent = livro.titulo;
    fragmento.querySelector(".livro-meta").textContent = `${livro.autor} · ${livro.ano}`;
    fragmento.querySelector(".livro-estado").textContent = livro.disponivel ? "disponível" : "emprestado";

    if (!livro.disponivel) artigo.classList.add("indisponivel");

    const emprestar = fragmento.querySelector(".btn-emprestar");
    if (livro.disponivel) {
        emprestar.addEventListener("click", () => {
            livro.disponivel = false;
            livro.devolucao = "2026-12-03";
            desenharCatalogo();
            atualizarEstatisticas();
            toast(`«${livro.titulo}» emprestado. Devolve até 03/12.`, "📚");
        });
    } else {
        // se está emprestado, o botão diz quando volta e fica desativado
        emprestar.disabled = true;
        emprestar.textContent = livro.devolucao
            ? `Disponível a ${dataCurta(livro.devolucao)}`
            : "Indisponível";
    }

    const ehFavorito = favoritos.includes(livro.titulo);
    const favorito = fragmento.querySelector(".btn-favorito");
    favorito.textContent = ehFavorito ? "★ guardado" : "☆ guardar";
    if (ehFavorito) favorito.classList.add("guardado");
    favorito.setAttribute("aria-pressed", String(ehFavorito));
    favorito.addEventListener("click", () => {
        favoritos = ehFavorito
            ? favoritos.filter((t) => t !== livro.titulo)
            : [...favoritos, livro.titulo];
        guardar(CHAVES.favoritos, favoritos);
        desenharCatalogo();
        toast(ehFavorito ? "Removido dos favoritos." : "Guardado nos favoritos.", "★");
    });

    return fragmento;
}

function livrosVisiveis() {
    const termo = normalizar($("#pesquisa").value);
    return catalogo.filter((livro) => {
        const corresponde = normalizar(`${livro.titulo} ${livro.autor}`).includes(termo);
        const passaFiltro = !soDisponiveis || livro.disponivel;
        return corresponde && passaFiltro;
    });
}

function desenharCatalogo() {
    const grelha = $("#lista-livros");
    grelha.replaceChildren();
    const visiveis = livrosVisiveis();
    const termo = $("#pesquisa").value.trim();

    $("#total-catalogo").textContent = catalogo.length;
    $("#estado-catalogo").textContent = catalogo.length === 0
        ? ""
        : `${visiveis.length} ${visiveis.length === 1 ? "livro encontrado" : "livros encontrados"}`
          + (termo ? ` para «${termo}»` : "");

    if (visiveis.length === 0) {
        const vazio = document.createElement("p");
        vazio.className = "vazio-grande";
        vazio.textContent = catalogo.length === 0
            ? "Não foi possível carregar o catálogo."
            : "Nenhum livro encontrado para esta pesquisa.";
        grelha.append(vazio);
        return;
    }

    const fragmento = document.createDocumentFragment();
    for (const livro of visiveis) fragmento.append(cartaoLivro(livro));
    grelha.append(fragmento);
}

function filtrarCatalogo() {
    desenharCatalogo();
    registarPesquisa($("#pesquisa").value);
}

$("#pesquisa").addEventListener("input", () => {
    desenharCatalogo();
    registarPesquisa($("#pesquisa").value);
});

// Escape limpa a pesquisa e volta a mostrar tudo
$("#pesquisa").addEventListener("keydown", (evento) => {
    if (evento.key !== "Escape") return;
    evento.target.value = "";
    evento.target.dispatchEvent(new Event("input"));
});

$("#so-disponiveis").addEventListener("click", () => {
    soDisponiveis = !soDisponiveis;
    $("#so-disponiveis").setAttribute("aria-pressed", String(soDisponiveis));
    desenharCatalogo();
});

async function carregarCatalogo() {
    const grelha = $("#lista-livros");
    for (let i = 0; i < 6; i++) {
        const esqueleto = document.createElement("div");
        esqueleto.className = "esqueleto";
        grelha.append(esqueleto);
    }

    try {
        const resposta = await fetch("livros.json");
        if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
        catalogo = await resposta.json();
        desenharCatalogo();
        atualizarEstatisticas();
    } catch (erro) {
        console.warn("Catálogo indisponível:", erro);
        grelha.replaceChildren();
        const vazio = document.createElement("p");
        vazio.className = "vazio-grande";
        vazio.textContent = "Não foi possível carregar o catálogo (livros.json).";
        grelha.append(vazio);
    }
}

// --------------------------------------------------- 11. estatísticas do hero
function atualizarEstatisticas() {
    $("#stat-livros").textContent = catalogo.length || "—";
    $("#stat-disponiveis").textContent = catalogo.filter((l) => l.disponivel).length || "—";
    $("#stat-lista").textContent = leitura.length;
}

// ------------------------------------------------ 12. aviso por visita
const faixa = $("#faixa-aviso");
if (sessionStorage.getItem(CHAVES.aviso) !== "sim") faixa.hidden = false;

$("#fechar-aviso").addEventListener("click", () => {
    faixa.hidden = true;
    sessionStorage.setItem(CHAVES.aviso, "sim");
    toast("Aviso fechado só nesta visita.", "👋");
});

// --------------------------------- 13. inscrição no clube (exercício 14)
const formClube = $("#form-clube");
const resumoClube = $("#resumo-clube");

formClube.nome.addEventListener("input", (evento) => {
    const partes = evento.target.value.trim().split(/\s+/);
    const msg = evento.target.value.trim() !== "" && partes.length < 2
        ? "Escreve o nome e o apelido."
        : "";
    evento.target.setCustomValidity(msg);
});

formClube.addEventListener("submit", (evento) => {
    evento.preventDefault();

    const dados = new FormData(formClube);
    const primeiro = String(dados.get("nome")).trim().split(/\s+/)[0];
    const clube = dados.get("clube");

    resumoClube.textContent = `Obrigado, ${primeiro}! Inscrição no clube ${clube}.`;

    formClube.reset();
    formClube.nome.setCustomValidity("");
    formClube.nome.focus();                 // o foco volta ao primeiro campo
});

// ------------------------------ 14. sugestões com contador (exercício 07)
const sugestao = $("#sugestao");
const contadorSugestao = $("#contador-sugestao");

sugestao.addEventListener("input", () => {
    const n = sugestao.value.length;
    contadorSugestao.textContent = `${n}/200`;
    contadorSugestao.classList.toggle("limite", n > 180);
});

// ------------------------------------------- 15. os meus dados (modal + JSON)
function chavesGuardadas() {
    return Object.keys(localStorage).filter((c) => c.startsWith(PREFIXO)).sort();
}

function abrirDados() {
    const corpo = $("#corpo-dados");
    corpo.replaceChildren();
    const chaves = chavesGuardadas();

    if (chaves.length === 0) {
        const vazio = document.createElement("p");
        vazio.className = "sem-dados";
        vazio.textContent = "Ainda não há nada guardado neste browser.";
        corpo.append(vazio);
    } else {
        const tabela = document.createElement("table");

        const cabecalho = document.createElement("thead");
        for (const titulo of ["Chave", "Valor", "Bytes", ""]) {
            const th = document.createElement("th");
            th.textContent = titulo;
            cabecalho.append(th);
        }

        const corpoTabela = document.createElement("tbody");
        for (const chave of chaves) {
            const valor = localStorage.getItem(chave) ?? "";
            const linha = document.createElement("tr");

            const c1 = document.createElement("td");
            c1.textContent = chave;

            const c2 = document.createElement("td");
            const codigo = document.createElement("code");
            codigo.textContent = valor;
            c2.append(codigo);

            const c3 = document.createElement("td");
            c3.textContent = valor.length;

            const c4 = document.createElement("td");
            const apagar = document.createElement("button");
            apagar.type = "button";
            apagar.className = "botao botao--mini botao--perigo";
            apagar.textContent = "apagar";
            apagar.addEventListener("click", () => {
                localStorage.removeItem(chave);
                abrirDados();
                desenharTudo();
                toast("Chave apagada.", "🗑");
            });
            c4.append(apagar);

            linha.append(c1, c2, c3, c4);
            corpoTabela.append(linha);
        }

        tabela.append(cabecalho, corpoTabela);
        corpo.append(tabela);
    }

    const bytes = chaves.reduce((soma, c) => soma + (localStorage.getItem(c) || "").length, 0);
    $("#total-dados").textContent = `${chaves.length} chaves · ${bytes} bytes`;
    $("#modal-dados").showModal();
}

$("#abrir-dados").addEventListener("click", abrirDados);
$("#fechar-modal").addEventListener("click", () => $("#modal-dados").close());
$("#fechar-modal-2").addEventListener("click", () => $("#modal-dados").close());

$("#apagar-tudo").addEventListener("click", () => {
    for (const chave of chavesGuardadas()) localStorage.removeItem(chave);
    sessionStorage.removeItem(CHAVES.aviso);
    $("#modal-dados").close();
    desenharTudo();
    contarVisita();
    toast("Todos os dados deste site foram apagados.", "🧹");
});

$("#exportar").addEventListener("click", () => {
    const dados = {};
    for (const chave of chavesGuardadas()) dados[chave] = localStorage.getItem(chave);

    const blob = new Blob([JSON.stringify(dados, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const ligacao = document.createElement("a");
    ligacao.href = url;
    ligacao.download = "biblioteca-dados.json";
    ligacao.click();
    URL.revokeObjectURL(url);
    toast("Dados exportados para JSON.", "⬇");
});

// ------------------------------------- 16. sincronização entre separadores
window.addEventListener("storage", (evento) => {
    if (evento.key === CHAVES.leitura || evento.key === null) {
        leitura = ler(CHAVES.leitura, []);
        desenharLeitura();
    }
    if (evento.key === CHAVES.tema || evento.key === null) aplicarTema();
    if (evento.key === CHAVES.pesquisas) desenharPesquisas();
    if (evento.key === CHAVES.favoritos) {
        favoritos = ler(CHAVES.favoritos, []);
        desenharCatalogo();
    }
});

// --------------------------------------------- 17. animações e progresso
const observador = new IntersectionObserver((entradas) => {
    for (const entrada of entradas) {
        if (entrada.isIntersecting) {
            entrada.target.classList.add("visivel");
            observador.unobserve(entrada.target);
        }
    }
}, { threshold: 0.12 });

for (const elemento of $$(".revelar")) observador.observe(elemento);

addEventListener("scroll", () => {
    const altura = document.documentElement.scrollHeight - innerHeight;
    const progresso = altura > 0 ? (scrollY / altura) * 100 : 0;
    $(".progresso-leitura").style.width = `${progresso}%`;
}, { passive: true });

// ------------------------------------------------------------- 18. arranque
function desenharTudo() {
    desenharLeitor();
    leitura = ler(CHAVES.leitura, []);
    desenharLeitura();
    desenharPesquisas();
    desenharCatalogo();
    atualizarEstatisticas();
}

// Escape fecha o menu, em qualquer ponto da página
document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape") fecharMenu();
});

aplicarTema();
contarVisita();
desenharTudo();
carregarCatalogo();

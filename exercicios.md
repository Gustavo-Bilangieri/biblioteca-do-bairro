# DOM do Zero — exercícios

Ficha de Linguagens de Programação I aplicada ao site da Biblioteca do Bairro.
Aqui ficam as respostas dos exercícios que se fazem no papel ou na consola, e o
sítio do código onde está cada um dos outros.

## Onde está cada exercício no código

| Exercício | Onde |
|---|---|
| 05 — O livro em destaque | `app.js`, função `cartaoLivro()` (título, capa, `data-estado`) |
| 06 — A ficha do livro | `cartaoLivro()`: `dataset` e o botão «Disponível a 03/12» |
| 07 — Os primeiros eventos | pesquisa, `#sugestao` com contador e tecla Escape |
| 09 — Menu e modo escuro | `#abrir-menu` + `aria-expanded`, e o tema com `data-tema` |
| 10 — Progresso de leitura | `#progresso` → `barra.style.width` e a classe `completo` |
| 11 — Catálogo a partir de dados | `<template id="tpl-livro">` + `carregarCatalogo()` |
| 12 — A lista de leitura | `#form-leitura`, `#limpar-lista`, `#contador-leitura` |
| 13 — Lista de leitura 2.0 | um só `addEventListener` em `#lista-leitura`, com `data-acao` |
| 14 — Inscrição no clube | `#form-clube` com `FormData` e `setCustomValidity` |
| 15 — Pesquisa em direto | `desenharCatalogo()` + `#estado-catalogo` com `role="status"` |

---

## Exercício 01 — Explorar a biblioteca

1. Abrir `index.html` e as DevTools com **F12** (ou ⌥⌘I no Mac).
2. Separador **Elementos**: abrir `<div id="lista-livros">` e ver os `<article class="livro">` lá dentro.
3. Duplo clique num título muda o texto **na página**, mas **não no ficheiro**. Ao recarregar, volta ao original — o browser mudou a cópia que tem em memória, não o HTML em disco.
4. Com a lista selecionada, `$0.children` devolve os cartões (uma `HTMLCollection`).
5. `document.title = "Biblioteca · teste"` muda o texto do separador.

## Exercício 02 — Desenhar a árvore

```
main
├─ h2  «Eventos»
├─ article.evento
│  ├─ h3  «Hora do conto»
│  └─ p
│     ├─ «Sábado, »
│     └─ strong «11h»
└─ article.evento
   └─ h3  «Clube de leitura»
```

1. O pai de `strong` é o `p`.
2. `main` tem **3** filhos: o `h2` e os dois `article`.
3. Os irmãos de `h2` são os dois `article.evento`.
4. Dentro de `p` há dois nós de texto: «Sábado, » e, dentro do `strong`, «11h».

## Exercício 03 — Selecionar na biblioteca

```js
document.querySelector("h1");                                  // o título principal
document.querySelectorAll("#lista-livros .livro").length;      // quantos livros
document.querySelector(".livro.indisponivel");                 // o primeiro emprestado
document.querySelectorAll('.livro[data-estado="emprestado"]'); // todos os emprestados
document.querySelector('input[type="search"]');                // o campo de pesquisa
```

## Exercício 04 — Prevê o resultado

```js
querySelector("#menu li").textContent                 // "Início"
querySelectorAll("#menu a").length                    // 3
querySelector(".ativo a").getAttribute("href")        // "/"
querySelector("#menu .inativo")                       // null
querySelectorAll("li")[2].textContent                 // "Eventos"
```

## Exercício 08 — Corrigir os eventos

Os quatro erros:

1. `addEventListener("click", reservar())` chama a função logo. Passa-se a função: `reservar`.
2. `"onchange"` não é um tipo de evento — é `"input"` (ou `"change"`).
3. Dentro do ouvinte, `e` é o evento: o texto está em `e.target.value`.
4. `preventDefault()` tem de ser chamado no evento: `evento.preventDefault()`.

```js
botao.addEventListener("click", reservar);
campo.addEventListener("input", (e) => { resultado.textContent = e.target.value; });
link.addEventListener("click", (evento) => { evento.preventDefault(); abrirDetalhes(); });
```

## Exercício 16 — Encontrar os problemas

1. O script está no `<head>` sem `defer` — corre antes de existir `<body>`: `document.querySelector(".remover")` dá `null`.
2. `querySelector` devolve **um** elemento e não tem `forEach`: era `querySelectorAll` (ou `[...botoes]`).
3. Os botões existem depois, e apagar com `innerHTML = ""` destrói também o ouvinte. Usa-se **delegação** na lista e `closest("li").remove()`.
4. `innerHTML` com `prompt()` mete texto do utilizador dentro do HTML — usa-se `textContent`.
5. Cores no JavaScript (`style.color = "red"`) — a cor deve vir de uma classe no CSS.

```js
lista.addEventListener("click", (evento) => {
    const botao = evento.target.closest(".remover");
    if (botao) botao.closest("li").remove();
});

const titulo = document.querySelector("h1");
titulo.textContent = prompt("Nome do clube?") ?? "";
titulo.classList.add("destaque");
```

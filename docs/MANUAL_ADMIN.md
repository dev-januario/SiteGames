# Manual do Administrador

Este é o seu manual. Ele ensina, **passo por passo**, como cuidar da loja: entrar
no painel, cadastrar jogos, colocar imagens, definir preços, acompanhar pedidos,
entregar os códigos e mudar a cara da loja.

> Foi escrito para ser entendido por qualquer pessoa, mesmo sem experiência.
> Leia devagar e vá fazendo. Nada aqui é difícil.

---

## Índice

1. [Como entrar no painel](#1-como-entrar-no-painel)
2. [O que tem dentro do painel](#2-o-que-tem-dentro-do-painel)
3. [Cadastrar um jogo novo](#3-cadastrar-um-jogo-novo)
4. [Colocar imagens no jogo](#4-colocar-imagens-no-jogo)
5. [Definir os preços](#5-definir-os-preços)
6. [Editar ou apagar um jogo](#6-editar-ou-apagar-um-jogo)
7. [Criar e apagar categorias](#7-criar-e-apagar-categorias)
8. [Acompanhar pedidos e entregar o código](#8-acompanhar-pedidos-e-entregar-o-código)
9. [Mudar o nome, o logo e as cores da loja](#9-mudar-o-nome-o-logo-e-as-cores-da-loja)
10. [Perguntas frequentes](#10-perguntas-frequentes)

---

## 1. Como entrar no painel

1. Abra a loja no navegador (no seu computador: **http://localhost:5173**).
2. Clique em **Entrar** no canto de cima, à direita.
3. Digite:
   - **E-mail/login:** `admin_games_shop`
   - **Senha:** `games_shop#33`
4. Clique em **Entrar**.
5. Agora aparece um botão com **ícone de escudo** e a palavra **Admin** no topo.
   Clique nele.
6. Você está no painel!

> 💡 Atalho: você pode ir direto para **http://localhost:5173/admin**.

> ⚠️ **Troque a senha** antes de colocar a loja no ar. Veja a
> [pergunta frequente](#10-perguntas-frequentes) sobre isso.

---

## 2. O que tem dentro do painel

Ao entrar como administrador, você cai na **página inicial do painel**, com a
mensagem *"Você está logado como administrador"* e **quatro cards**. Cada card é
um dos quatro "setores" da loja:

| Card | O que você faz ali |
|---|---|
| **Produtos** | Cadastra, edita e apaga os jogos (com imagem e preço). |
| **Categorias** | Cria e apaga as categorias (PS4, PS5, etc.). |
| **Pedidos** | Vê os pedidos e **libera os códigos** dos clientes. |
| **Configurações** | Muda nome, logo, cores, telefone e e-mail da loja — e também os **seus dados de acesso**. |

> ℹ️ O administrador **não tem** histórico de compras. Na sua conta, aparece só os seus dados e um aviso de que você é administrador.

> 🛑 **Enquanto estiver logado como administrador, você não navega nem compra na
> loja.** O cabeçalho mostra apenas a **logo**, o botão de **tema (claro/escuro)**
> e o botão **Sair**; qualquer página da loja redireciona para o painel. Para
> comprar como cliente, clique em **Sair** e entre com uma conta de cliente.

---

## 3. Cadastrar um jogo novo

1. No painel, clique em **Produtos**.
2. Clique no botão **+ Novo produto** (canto de cima, à direita).
3. Vai abrir um formulário. Preencha assim:

| Campo | O que escrever | Exemplo |
|---|---|---|
| **Título** | O nome do jogo | `Battlefield 6 \| PlayStation 5` |
| **Slug (URL)** | O "endereço" do jogo. **Deixe vazio** e o sistema cria sozinho. | `battlefield-6-playstation-5` |
| **Categoria** | Escolha na lista (PS4, PS5...) | `PlayStation 5` |
| **Disponibilidade** | Uma palavrinha que o cliente vê | `Imediata` |
| **Preço "de"** | O preço antigo (aparece riscado) | `349,90` |
| **Preço "por"** | O preço de venda (aparece grande) | `89,57` |
| **Desconto no Pix (%)** | Desconto extra se pagar no Pix | `0` (ou `5` para 5%) |
| **Parcelamento** | Em quantas vezes pode dividir | `12` |
| **Imagem de capa (URL)** | O endereço da foto principal | veja a [seção 4](#4-colocar-imagens-no-jogo) |
| **Galeria (URLs)** | Mais fotos, **uma por linha** | veja a [seção 4](#4-colocar-imagens-no-jogo) |
| **Descrição** | Detalhes do jogo | "Produto original, resgatado na PS Store..." |

4. Marque as caixinhas:
   - **Licença Primária** — o cliente joga na conta dele.
   - **Licença Secundária** — o cliente joga numa conta que você envia.
   - **Destacar na home** — o jogo aparece na seção "Destaques" da página
     inicial.
5. Clique em **Criar produto**. Pronto! O jogo já está na loja.

> 💡 **Dica:** quando você coloca a URL da imagem de capa, aparece uma
> **prévia** (uma fotinho) do lado do botão. Se aparecer a foto certa, está tudo
> bem.

---

## 4. Colocar imagens no jogo

Aqui vai uma explicação importante: **você não "envia" a imagem pelo site**.
Você **cola o endereço (link) da imagem**. É parecido com mandar o link de um
vídeo do YouTube em vez do arquivo do vídeo.

### Como conseguir o link de uma imagem

1. Suba (hospede) a imagem em um site de imagens. Exemplos: **Imgur**,
   **ImgBB**, **Cloudinary**.
2. Copie o **endereço direto** da imagem. Ele **precisa terminar** com
   `.jpg`, `.png` ou `.webp`.
   - ✅ **Certo:** `https://i.imgur.com/AbC123.jpg`
   - ❌ **Errado:** `https://imgur.com/gallery/AbC123` (isso é a página, não a
     imagem)
3. Cole esse endereço no campo **Imagem de capa (URL)**.

> 🔎 **Como saber se o link está certo?** Cole o link numa aba nova do
> navegador e aperte Enter. Se aparecer **a imagem sozinha** (sem o resto do
> site em volta), o link está correto.

### Mais de uma foto (a galeria)

No campo **Galeria**, cole **uma URL por linha**:

```
https://i.imgur.com/foto1.jpg
https://i.imgur.com/foto2.jpg
https://i.imgur.com/foto3.jpg
```

A **primeira** foto da galeria é a que aparece como principal.

### Dica de tamanho

Use imagens **quadradas** (por exemplo, **600 x 600 pixels**). Assim os cards da
loja ficam alinhadinhos.

### Onde cada imagem aparece

| Imagem | Onde aparece |
|---|---|
| **Imagem de capa** | No card da loja (home e listas). |
| **Galeria** | Na página do jogo (o cliente clica e troca a foto principal). |

> Se você deixar a capa vazia, o card usa uma imagem de exemplo automaticamente.

---

## 5. Definir os preços

Os preços são digitados **em reais**, com **vírgula** para os centavos.

- **Preço "de"** (`349,90`) → aparece **riscado**, mostrando o valor antigo.
- **Preço "por"** (`89,57`) → é o **preço de venda**, mostrado em destaque.
- **Desconto no Pix (%)** → um desconto extra para quem paga no Pix.
  Exemplo: se o "por" é `100,00` e você põe `5`, o Pix fica `95,00`.
- **Parcelamento** → quantas vezes mostrar. Exemplo: `12` mostra
  "12x de R$ X".

**O selo de desconto (tipo "-74%") é calculado sozinho**, comparando o "de" com
o "por". Você **não** precisa preencher.

**Formas de digitar que funcionam:** `89,57`, `1.234,56`, `349.90`.

---

## 6. Editar ou apagar um jogo

- **Editar:** na lista de **Produtos**, clique em **Editar** ao lado do jogo. O
  formulário abre já preenchido. Mude o que quiser e clique em
  **Salvar alterações**.
- **Apagar:** clique em **Excluir**. O jogo sai da loja.

> ⚠️ Apagar é **para sempre**. Se quiser só "esconder" o jogo, deixe ele fora
> dos Destaques.

---

## 7. Criar e apagar categorias

1. No painel, clique em **Categorias**.
2. Preencha:
   - **Nome:** por exemplo `Nintendo Switch`.
   - **Slug:** por exemplo `nintendo-switch` (sem espaços, tudo minúsculo).
3. Clique em **Criar**.
4. Para apagar, clique em **Excluir** ao lado da categoria.

As categorias aparecem **automaticamente no menu do topo** da loja.

---

## 8. Acompanhar pedidos e entregar o código

**Esta é a parte mais importante.** É aqui que o cliente recebe o código do jogo.

1. No painel, clique em **Pedidos**.
2. Você vê todos os pedidos: valor, forma de pagamento e status.
3. Quer ver só um tipo? Use a caixinha de filtro no topo.

### Os status (do começo ao fim)

| Status | O que significa |
|---|---|
| **Aguardando pagamento** | O pedido foi criado, mas o cliente ainda não pagou. |
| **Em análise** | Você está conferindo o pagamento. |
| **Pagamento confirmado** | O dinheiro entrou; liberando o produto. |
| **Pagamento concluído** | ✅ **Fim da linha: aqui o código é liberado!** |
| **Cancelado** | O pedido foi cancelado. |
| **Reembolsado** | O dinheiro foi devolvido ao cliente. |

### Como mudar o status

Ao lado de cada pedido tem uma **listinha (menu suspenso)**. Clique nela e
escolha o novo status. Salva na hora.

### O que acontece quando você muda o status

1. O cliente recebe uma **notificação** no sino 🔔 (em tempo real).
2. Quando você escolhe **Pagamento concluído**, o sistema **cria o código de
   ativação** de cada jogo do pedido. O cliente passa a ver esse código na
   página do pedido, com um botão **Copiar**.

> ⚠️ **Regra de ouro:** o cliente **só vê o código** quando o pedido está em
> **Pagamento concluído**. Antes disso, aparece um cadeado escrito "Código
> disponível após a confirmação do pagamento".

---

## 9. Mudar o nome, o logo e as cores da loja

1. No painel, clique em **Configurações**.
2. Mude o que quiser:

| Campo | Para que serve |
|---|---|
| **Nome da loja** | Aparece no topo e no rodapé do site. |
| **URL do logo** | O endereço da imagem do logo (mesmas regras da seção 4). Se ficar vazio, usa um ícone padrão. |
| **Cor preto** | Cor do fundo. Ex.: `#0B0B0F` |
| **Cor laranja** | Cor principal (botões e preços). Ex.: `#FF6A00` |
| **Cor azul** | Cor secundária. Ex.: `#1E90FF` |
| **Telefone** | Seu telefone de contato (aparece no rodapé). |
| **E-mail** | Seu e-mail de contato (aparece no rodapé). |
| **Texto do rodapé** | Uma frase curta no rodapé. |

3. Clique em **Salvar**. A loja muda na hora.

> 💡 **Cores:** sempre começam com `#` e têm 6 caracteres (números de 0 a 9 e
> letras de A a F). Exemplo: `#FF6A00`.

### Trocar o seu login, nome e senha (Acesso do administrador)

Na **mesma página** de Configurações, mais abaixo, tem a seção **"Acesso do
administrador"**:

1. **Nome:** escreva o seu nome (aparece no topo do site).
2. **Login (usuário ou e-mail):** troque o seu usuário. Ex.: de
   `admin_games_shop` para `dono_da_loja`.
3. **Senha:** para trocar a senha, preencha **Senha atual** e **Nova senha**
   (mínimo de 6 caracteres). Se não quiser trocar a senha, deixe os dois campos
   **vazios**.
4. Clique em **Salvar acesso**.

> 🔐 **Atenção:** depois de trocar o login, use **o novo** para entrar da próxima
> vez. Se você trocar a senha, precisa informar a senha atual — é uma proteção.
> Se a senha atual estiver errada, aparece a mensagem "Senha atual incorreta".

---

## 10. Perguntas frequentes

**Como troco a senha do administrador?**
Entre no painel, vá em **Configurações → Acesso do administrador**, preencha
**Senha atual** e **Nova senha** e clique em **Salvar acesso**.

**Mudei o login e agora não consigo entrar.**
Use **o novo login** que você definiu (não o antigo). Se você trocou o login e a
senha juntos, use os dois novos.

**Por que a minha conta de administrador não mostra histórico de compras?**
Porque o administrador não é um cliente — ele não faz pedidos. A sua conta
mostra só os seus dados e o aviso de que você gerencia a loja.

**A imagem não aparece. O que eu errei?**
Quase sempre é o link. Ele precisa ser o **link direto da imagem** e terminar em
`.jpg`, `.png` ou `.webp`. Teste colar o link numa aba nova: se a imagem abrir
sozinha, está certo.

**Cadastrei um preço errado. E agora?**
Vá em **Produtos → Editar**, corrija o preço e salve.

**O cliente disse que não recebeu o código.**
Confira o status do pedido. O código só é liberado quando o status está em
**Pagamento concluído**.

**Posso ter várias fotos por jogo?**
Pode! Use o campo **Galeria**, com uma URL por linha.

**Onde vejo a lista de clientes?**
Os clientes aparecem nos pedidos (nome, e-mail e telefone).

---

Precisa de ajuda técnica? Veja o **[README](../README.md)** (como ligar a loja),
o **[gateway.md](../gateway.md)** (pagamento) e o
**[integration.md](../integration.md)** (parte técnica do pagamento).
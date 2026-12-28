# Admindek Analytics • Especificação visual para homologação

**Referência de 28/12/2026** · [Dashboard Analytics](https://admindek-next.dashboardpack.com/dashboard/analytics) · Chrome no Windows · zoom padrão · escala de 1 pixel físico por pixel CSS · idioma inglês · direção LTR · layout fluido com menu lateral.

Este guia documenta a aparência observada e permite comparar implementações em outros sistemas. A parte inicial descreve a composição. As tabelas seguintes registram as medidas do navegador. O exemplo de CSS e o mapeamento para Active Directory são propostas de implementação.

## Como reconstruir a tela

1. Carregue Inter antes de medir o layout. Configure a raiz em 16 px, o corpo em Inter 14/21, peso 400, cor #888 e suavização antialiased. A referência usa Inter também nas classes de fonte monoespaçada. Use a escala de títulos do catálogo apenas em conteúdo editorial. O título da página usa 16/24 e o do cartão usa 14/14.
2. Aplique as variáveis da tabela **Variáveis CSS calculadas no body** no escopo do sistema. Use a coluna clara por padrão e substitua os valores diferentes no tema escuro. Conserve as funções semânticas mesmo quando dois tokens tiverem o mesmo valor.
3. Monte barra fixa, cabeçalho sticky e área de trabalho. Depois monte as seis linhas de cartões. Confirme primeiro as coordenadas em 1440 × 900. Só então ajuste estados, gráficos e traduções.
4. Use medidas de largura e altura das tabelas como resultados de teste. Evite fixar dimensões determinadas pelo conteúdo. Comprimento de nomes, tamanho de números e quebra de linhas alteram as alturas.

### Estrutura e navegação

- A barra ocupa 100vh e começa no lado inicial da janela. No desktop, largura de 264 px ou 80 px recolhida. O conteúdo acompanha essa largura. No celular, use gaveta de 264 px fora do fluxo, deslocada em 100% da própria largura quando fechada. Inverta o sentido em RTL. Ordem de empilhamento de baixo para cima, cabeçalho 30, barra 40 e gaveta 50.
- A marca ocupa 150 × 35. Agrupe links sob legendas em caixa alta. Um item de nível superior usa padding de 10 px na vertical e 20 px na horizontal. No grupo ativo ou sob o ponteiro, aplique filete inicial de 3 px da cor sidebar-primary, fundo preto a 10%, texto branco e peso 500. No submenu, destaque o link atual com a cor primária e peso 500. Recuo inicial de 60 px e final de 30 px.
- Cabeçalho com 74 px, fundo da página a 70% e desfoque de 7 px. À esquerda, controle da barra e busca com atalho. À direita, alternância de tema, ações, notificações e avatar. Controles circulares de 44 px, avatar de 36 px com gradiente diagonal e contador de 16 px. O hover do avatar usa anel de 2 px no primário a 20% com afastamento de 2 px.
- Título seguido de 8 px de intervalo e caminho de navegação com 4 px entre itens. Altura total de 52 px. Margem inferior de 24 px. Em 1440 px, o título começa em (288, 98) e o primeiro indicador em (288, 174).
- Ícones Lucide em SVG, contorno de 2 unidades numa caixa 24 × 24, pontas arredondadas. Use 24 px para o menu, 18 px em grupos e resumos, 12 px para setas de tendência com 4 px de separação.

### Grade e pontos de quebra

Abaixo de 640 px, use recuo de 16 px. A partir de 640 px, use 24 px. A partir de 768 px, ative 12 colunas com intervalos de 24 px. A partir de 1024 px, reserve espaço para a barra. Há também regras de 1280 e 1536 px no CSS. A grade principal continua fluida nesses dois limites.

Para largura útil W, um bloco de n colunas mede n × (W + 24) / 12 − 24. Em 1440 px, W = 1440 − 264 − 48 = 1128. Com a barra recolhida, W sobe para 1312. A passagem de 1023 para 1024 reduz a área disponível. Verifique especificamente títulos longos nesse ponto.

| Linha em 1440 × 900 | Y | Altura | Composição, da esquerda para a direita |
|---|---:|---:|---|
| 1 | 174 | 144 | Quatro indicadores de 3 colunas, 264 px cada |
| 2 | 342 | 545 | Análise em tempo real com dois resumos e série temporal, 8 colunas. Distribuição por dispositivo com três barras, 4 colunas |
| 3 | 911 | 486 | Mapa com quatro totais, 8 colunas. Sentimento e desempenho do servidor empilhados, 4 colunas |
| 4 | 1421 | 531 | Transações com cinco registros, 8 colunas. Atividade com cinco eventos, 4 colunas |
| 5 | 1976 | 254 | Quatro cartões de desempenho centralizados, 3 colunas cada |
| 6 | 2254 | 628 | Tendências, 8 colunas. Regiões e metas empilhadas, 4 colunas |

### Cartões e visualização de dados

**Indicadores coloridos.** Fundo por posição em tema claro, #4680ff, #2ca87f, #e58a00 e #04a9f5. O primeiro acompanha o primário do tema. Padding de 24 px, raio de 4 px. Texto à esquerda e gráfico à direita alinhados ao centro. Rótulo branco a 80%, intervalo de 8 px, valor branco de peso 300 e variação a 60% com margem superior de 4 px. A variação pode ocupar duas linhas. Ao passar o ponteiro, a opacidade do bloco inteiro cai para 90%.

**Cartões comuns.** A regra final de data-slot elimina o raio e a borda, mesmo quando as classes sugerem cantos arredondados. Sombra 0 1px 3px #455a6408. Cabeçalho, corpo e rodapé têm padding de 25 px, inclusive no topo do corpo após o cabeçalho. O divisor inferior do cabeçalho mede 1 px em #0000000f. Um cartão de 744 px deixa 694 px internos. No resumo duplo, o intervalo de 16 px deixa 339 px por bloco. Cada bloco usa 12 px entre ícone e texto.

**Gráficos.** Medidas do canvas e cores opacas amostradas em 1440 px, tema claro. As cores são amostras dos pixels renderizados. Interpolação, antialiasing e transparência podem produzir outras tonalidades.

| Posição | Canvas em px | Cores observadas |
|---|---|---|
| Indicadores 1 a 4 | 80 × 50 cada | Branco, com transparência variável |
| Tempo real | 694 × 350 | #4680ff e preenchimento azul translúcido |
| Dispositivos | 310 × 200 | #4680ff, #2ca87f, #e58a00 e branco |
| CPU e memória | 147 × 80 cada | #dc2626 e #e58a00 sobre #eef0f3 |
| Desempenho, satisfação e disponibilidade | 214 × 160 cada | #4680ff, #2ca87f e #e58a00 respectivamente |
| Resposta da API | 140 × 80 | #04a9f5 |
| Tendências | 694 × 300 | #4680ff, #2ed8b6 e #ffb64d |

### Interação e formulários

| Elemento | Comportamento a reproduzir |
|---|---|
| Barra e gaveta | Transição de largura ou transform em 300 ms, ease-in-out |
| Links de navegação | 80 ms, cubic-bezier(.37,.24,.53,.99) |
| Indicadores e ações | 150 ms, opacidade ou cor. Nos cartões comuns a sombra usa 200 ms |
| Busca | Diálogo de 512 px na medição desktop, campo de 48 px. A altura depende dos resultados |
| Notificações e perfil | Contêineres de posicionamento com 320 e 224 px de largura. As medidas do contêiner não determinam o fundo do painel interno |
| Alerta | Filete inicial de 3 px, fundo da cor de estado a 10%, texto na cor de estado, padding 12 × 16. O filete unilateral é descrito aqui separadamente |
| Selo | Altura 22 px, raio 4 px ou pílula. O amarelo da tabela leva texto escuro, enquanto a amostra de selo do catálogo usa branco |
| Entrada básica | Altura 36 px, raio 4 px. Foco com borda primária e anel externo de 3 px no primário a 50%. Os exemplos de tamanhos 30, 38 e 50 px são outra família |
| Diretório | Busca, filtro por escritório, escolha de colunas e exportação acima da grade. Cabeçalho ordenável de 40 px, linhas de 37 px, seletor de quantidade e paginação abaixo |

### CSS inicial para outros sistemas

Exemplo independente para o layout fluido. Aplique a classe portal ao contêiner externo e a classe recolhida nesse mesmo elemento quando necessário. Coloque topo e main dentro de area. Use linha para cada grupo e defina --n em cada filho como 3, 4 ou 8. Carregue as demais variáveis do catálogo para controles e gráficos.

~~~css
.portal {
  --background: #f4f7fa;
  --card: #fff;
  --foreground: #262626;
  --primary: #4680ff;
  --sidebar: #263544;
  --lateral: 264px;
  --recuo: 16px;
  font: 400 14px/1.5 Inter, sans-serif;
  background: var(--background);
  color: #888;
  min-height: 100vh;
}
.portal.dark {
  --background: #212224;
  --sidebar: #1a1b1d;
  --card: #2a2b2e;
  --foreground: #d3d5d9;
  --primary: #5a8eff;
}
.portal, .portal * { box-sizing: border-box }
.portal .nav-lateral {
  position: fixed; inset-block-start: 0; inset-inline-start: 0;
  width: var(--lateral); height: 100vh; overflow-y: auto;
  z-index: 50; background: var(--sidebar); transform: translateX(-100%);
  transition: transform .3s ease-in-out, width .3s ease-in-out;
}
.portal .nav-lateral.aberta { transform: none }
.portal .topo {
  position: sticky; top: 0; z-index: 30; height: 74px;
  display: flex; align-items: center; justify-content: space-between;
  padding-inline: var(--recuo); backdrop-filter: blur(7px);
  background: color-mix(in oklab, var(--background) 70%, transparent);
}
.portal main { padding: var(--recuo) }
.portal .linha { display: grid; grid-template-columns: minmax(0,1fr); gap: 24px }
.portal .linha + .linha { margin-top: 24px }
.portal .linha > * { min-width: 0 }
.portal .cartao {
  background: var(--card); color: var(--foreground);
  border: 0; border-radius: 0; box-shadow: 0 1px 3px #455a6408;
}
.portal .cartao > :is(header,section,footer) { padding: 25px }
.portal .cartao > header { border-bottom: 1px solid #0000000f }
.portal .kpi {
  padding: 24px; border-radius: 4px; color: white;
  background: var(--cor, var(--primary)); transition: opacity .15s;
}
.portal .kpi:hover { opacity: .9 }
@media (min-width: 40rem) { .portal { --recuo: 24px } }
@media (min-width: 48rem) {
  .portal .linha { grid-template-columns: repeat(12,minmax(0,1fr)) }
  .portal .linha > * { grid-column: span var(--n,12) }
}
@media (min-width: 64rem) {
  .portal.recolhida { --lateral: 80px }
  .portal .nav-lateral { transform: none; z-index: 40; box-shadow: 1px 0 20px #263544 }
  .portal .area { margin-inline-start: var(--lateral); transition: margin .3s ease-in-out }
}
~~~

## Aplicação proposta à gestão do Active Directory

| Padrão | Uso sugerido | Critério de homologação |
|---|---|---|
| Quatro indicadores | Contas ativas, criadas no período, solicitações pendentes e bloqueios | Informar período e origem. Mostrar indisponibilidade separadamente de zero |
| Área 8 + 4 | Evolução de solicitações e distribuição por estado | Usar o mesmo período nos dois cartões e fornecer alternativa textual ao gráfico |
| Diretório | Nome e login na mesma célula, unidade, estado e ações | Testar nomes compostos, acentos e logins longos. Manter ações acessíveis por teclado |
| Atividade | Eventos recentes com horário e resultado | Usar dados sintéticos na homologação. Limitar detalhes à permissão do operador |
| Aprovação | Diálogo com ação, conta afetada, consequência e confirmação explícita | Separar exclusão de ações comuns. Testar cancelamento, processamento e falha sem duplicar a solicitação |

## Validação de fidelidade

- [ ] Comparar na mesma largura e altura, com Inter carregada, dados idênticos e animações concluídas. Para o teste visual, congelar dados variáveis e comparar gráficos separadamente.
- [ ] Conferir as onze larguras da primeira tabela. Como tolerância proposta, aceitar até 1 px de diferença por arredondamento nas bordas da grade. Conferir cores sólidas diretamente pelo estilo calculado.
- [ ] Conferir a passagem 639/640, 767/768 e 1023/1024. Em 768 e 1024, procurar sobreposição entre texto e gráfico mesmo que a página inteira caiba na janela.
- [ ] Alternar barra, gaveta, busca, tema, menus e foco por teclado. Verificar retorno de foco, Escape e ordem de tabulação. Testar também com zoom de 200% e movimento reduzido.
- [ ] Testar contraste dos textos pequenos sobre cor, sobretudo branco translúcido e cinza #888. Registrar eventuais ajustes de acessibilidade como variantes do sistema de destino.
- [ ] Verificar lista vazia, carregamento, falha, acesso negado e sucesso. Esses estados são requisitos sugeridos de homologação, sem medição correspondente na página Analytics.

## Como ler o inventário

Coleta por inspeção do DOM renderizado, estilos calculados, retângulos de layout e amostragem de canvas. Foram usadas janelas com 900 px de altura. Os catálogos complementares foram medidos em 1440 px. CSS de referência identificado pelos arquivos 7a4eb207bb920ea8.css e 10e83e2f21bee032.css. Alterações futuras no site podem mudar as medidas.

Fontes complementares do mesmo produto, [tipografia](https://admindek-next.dashboardpack.com/elements/typography), [componentes](https://admindek-next.dashboardpack.com/elements/components), [formulários](https://admindek-next.dashboardpack.com/forms/form-elements) e [tabela de dados](https://admindek-next.dashboardpack.com/tables/data-tables).

- Valores em px, exceto onde a unidade está indicada. Tipo = tamanho/altura de linha · peso · espaçamento entre letras quando definido. Padding segue a ordem CSS. O ponto separa padding e gap. A borda resumida registra a largura geral. Divisores de um só lado estão descritos no texto.
- Transparente deixa ver o fundo ancestral. A barra após uma cor indica opacidade. Integral indica raio de pílula ou círculo. O traço representa propriedade ausente ou sem efeito. Sombras transparentes auxiliares foram omitidas.
- Rótulos em inglês identificam controles da demonstração. Linhas repetidas com medidas diferentes representam variantes. Os catálogos agrupam exemplos por elemento e classes. Os tamanhos dos controles invisíveis auxiliares não servem como dimensões dos alvos de clique.
- O inventário cobre a configuração padrão fluida e amostras do tema escuro. Não foram validados todos os temas laterais, modos compactos, RTL, mensagens de validação, algoritmos de desenho dos gráficos e estados transitórios. As medidas permitem reconstrução e comparação. A equivalência pixel a pixel depende de validar uma implementação com os mesmos dados, fontes e ativos.

## Geometria por largura

| Janela | X main | Recuo | X, Y do KPI | Grade | KPI 1 | Análise / dispositivos | L página | A página |
|---|---|---|---|---|---|---|---|---|
| 360 | 0 | 16px | 16, 166 | 328 | 328 × 128 | 328 / 328 | 360 | 5979 |
| 390 | 0 | 16px | 16, 166 | 358 | 358 × 128 | 358 / 358 | 390 | 5960 |
| 639 | 0 | 16px | 16, 166 | 607 | 607 × 128 | 607 / 607 | 639 | 5949 |
| 640 | 0 | 24px | 24, 174 | 592 | 592 × 128 | 592 / 592 | 640 | 5958 |
| 767 | 0 | 24px | 24, 174 | 719 | 719 × 128 | 719 / 719 | 767 | 6014 |
| 768 | 0 | 24px | 24, 174 | 720 | 162 × 144 | 472 / 224 | 768 | 3050 |
| 1023 | 0 | 24px | 24, 174 | 975 | 225.75 × 144 | 642 / 309 | 1023 | 2945 |
| 1024 | 264 | 24px | 288, 174 | 712 | 160 × 144 | 466.65625 / 221.328125 | 1024 | 3070 |
| 1280 | 264 | 24px | 288, 174 | 968 | 224 × 144 | 637.328125 / 306.671875 | 1280 | 2943 |
| 1440 | 264 | 24px | 288, 174 | 1128 | 264 × 144 | 744 / 360 | 1440 | 2906 |
| 1920 | 264 | 24px | 288, 174 | 1608 | 384 × 128 | 1064 / 520 | 1920 | 3030 |

## Analytics em 1440 × 900

| Elemento | L × A | Padding · gap | Tipo | Texto → fundo | Raio · borda | Opacidade, sombra, duração ou gradiente |
|---|---|---|---|---|---|---|
| Corpo | 1440.0 × 2905.6 | 0 · – | 14/21 · 400 | #888888 → #f4f7fa | 0 · – | – |
| Barra lateral | 264.0 × 900.0 | 0 · – | 14/21 · 400 | #888888 → #263544 | 0 · – | #263544 1px 0px 20px 0px · 0.3s |
| Marca | 150.0 × 35.0 | 0 · – | 14/21 · 400 | #888888 → transp. | 0 · – | – |
| Legenda | 264.0 × 34.5 | 10 23 8 · – | 11/16.5 · 600 · 1.1 | #e8edf7 → transp. | 0 · – | – |
| Grupo aberto | 264.0 × 44.0 | 10 20 · – | 14/20 · 500 | #ffffff → oklab(0 0 0 / 0.1) | 0 · – | 0.08s |
| Link atual | 264.0 × 34.0 | 7 30 7 60 · – | 14/20 · 500 | #4680ff → transp. | 0 · – | 0.08s |
| Link inativo | 264.0 × 34.0 | 7 30 7 60 · – | 14/20 · 400 | #a9b7d0 → transp. | 0 · – | 0.08s |
| Ícone de grupo | 18.0 × 18.0 | 0 · – | 14/20 · 500 | #ffffff → transp. | 0 · – | – |
| Cabeçalho | 1176.0 × 74.0 | 0 24 · – | 14/21 · 400 | #888888 → oklab(0.974709 -0.00188816 -0.00473416 / 0.7) | 0 · – | – |
| Menu | 44.0 × 44.0 | 0 · – | 14/21 · 400 | #888888 → transp. | integral · – | 0.15s |
| Busca | 80.5 × 44.0 | 0 10 · 6 | 14/21 · 400 | #888888 → transp. | integral · – | 0.15s |
| Atalho | 30.5 × 21.0 | 2 6 · – | 10/15 · 500 | #888888 → #f4f7fa | 4 · 1 #dbe0e5 | – |
| Ícone | 24.0 × 24.0 | 0 · – | 14/21 · 400 | #888888 → transp. | 0 · – | – |
| Contador | 16.0 × 16.0 | 0 · – | 9/12.8571 · 700 | #ffffff → #2ca87f | integral · – | – |
| Avatar | 36.0 × 36.0 | 0 · – | 11/16.5 · 700 | #ffffff → transp. | integral · – | 0.15s · linear-gradient(to right bottom, oklab(0.629113 -0.0230344 -0.19751 / 0.8) 0px, #4680ff 100%) |
| Título | 1128.0 × 24.0 | 0 · – | 16/24 · 600 | #262626 → transp. | 0 · – | – |
| Caminho | 39.2 × 20.0 | 0 · – | 14/20 · 400 | #888888 → transp. | 0 · – | – |
| KPI | 264.0 × 144.0 | 24 · – | 14/21 · 400 | #888888 → #4680ff | 4 · – | 0.15s |
| Variação do KPI | 136.0 × 32.0 | 0 · – | 12/16 · 400 | rgb(255 255 255 / 0.6) → transp. | 0 · – | – |
| Valor | 136.0 × 32.0 | 0 · – | 24/32 · 300 | #ffffff → transp. | 0 · – | – |
| Minigráfico | 80.0 × 50.0 | 0 · – | 14/21 · 400 | #888888 → transp. | 0 · – | – |
| Cartão | 744.0 × 545.0 | 0 · – | 14/21 · 400 | #262626 → #ffffff | 0 · – | #455a64 / 0.03 0px 1px 3px 0px · 0.2s |
| Topo | 744.0 × 77.0 | 25 · – | 14/21 · 400 | #262626 → transp. | 0 · – | – |
| Título do cartão | 125.5 × 14.0 | 0 · – | 14/14 · 600 · -0.35 | #262626 → transp. | 0 · – | – |
| Ação | 35.7 × 26.0 | 4 10 · – | 12/16 · 500 | #888888 → transp. | 4 · 1 #dbe0e5 | 0.15s |
| Corpo do cartão | 744.0 × 468.0 | 25 · – | 14/21 · 400 | #262626 → transp. | 0 · – | – |
| Resumo | 339.0 × 48.0 | 0 · 12 | 14/21 · 400 | #262626 → transp. | 0 · – | – |
| Ícone do resumo | 40.0 × 40.0 | 0 · – | 14/21 · 400 | #262626 → #4680ff | integral · – | – |
| Cabeçalho da tabela | 214.4 × 32.5 | 0 0 12 · – | 14/20 · 500 | #888888 → transp. | 0 · – | – |
| Célula | 214.4 × 61.0 | 12 0 · – | 14/20 · 400 | #262626 → transp. | 0 · – | – |
| Nome | 111.7 × 17.5 | 0 · – | 14/17.5 · 500 | #262626 → transp. | 0 · – | – |
| Complemento | 111.7 × 16.0 | 0 · – | 12/16 · 400 | #888888 → transp. | 0 · – | – |

## Variações e sobreposições

| Elemento | L × A | Padding · gap | Tipo | Texto → fundo | Raio · borda | Opacidade, sombra, duração ou gradiente |
|---|---|---|---|---|---|---|
| Menu com ponteiro | 44.0 × 44.0 | 0 · – | 14/21 · 400 | #262626 → #f3f5f7 | integral · – | 0.15s |
| Barra recolhida | 80.0 × 900.0 | 0 · – | 14/21 · 400 | #888888 → #263544 | 0 · – | #263544 1px 0px 20px 0px · 0.3s |
| Grade recolhida | 1312.0 × 128.0 | 0 · 24 | 14/21 · 400 | #888888 → transp. | 0 · – | – |
| Search | 512.0 × 350.0 | 0 · 16 | 14/21 · 400 | #888888 → #f4f7fa | 4 · 1 #dbe0e5 | #000000 / 0.1 0px 10px 15px -3px, #000000 / 0.1 0px 4px 6px -4px · 0.2s |
| Search · campo | 462.0 × 48.0 | 12 0 · – | 14/20 · 400 | #262626 → transp. | 4 · – | – |
| Notifications | 320.0 × 323.5 | 0 · – | 14/21 · 400 | #888888 → transp. | 0 · – | – |
| User menu | 224.0 × 174.0 | 0 · – | 14/21 · 400 | #888888 → transp. | 0 · – | – |
| Cartão escuro | 744.0 × 545.0 | 0 · – | 14/21 · 400 | #d3d5d9 → #2a2b2e | 0 · – | #455a64 / 0.03 0px 1px 3px 0px · 0.2s |
| Header escuro | 1176.0 × 74.0 | 0 24 · – | 14/21 · 400 | #888888 → oklab(0.251717 -0.000375964 -0.00401384 / 0.7) | 0 · – | – |
| Menu móvel | 264.0 × 900.0 | 0 · – | 14/21 · 400 | #888888 → #263544 | 0 · – | #000000 / 0.1 0px 10px 15px -3px, #000000 / 0.1 0px 4px 6px -4px · 0.3s |
| Fundo móvel | 390.0 × 900.0 | 0 · – | 14/21 · 400 | #888888 → oklab(0 0 0 / 0.5) | 0 · – | – |

## Variáveis CSS calculadas no body

| Propriedade | Claro | Escuro |
|---|---|---|
| `--accent` | #f3f5f7 | #333538 |
| `--accent-foreground` | #262626 | #d3d5d9 |
| `--background` | #f4f7fa | #212224 |
| `--border` | #dbe0e5 | #3e4249 |
| `--card` | #fff | #2a2b2e |
| `--card-foreground` | #262626 | #d3d5d9 |
| `--chart-1` | #4680ff | #5a8eff |
| `--chart-2` | #1abc9c | idem |
| `--chart-3` | #e58a00 | idem |
| `--chart-4` | #7c4dff | #9775ff |
| `--chart-5` | #3ebfea | idem |
| `--default-transition-duration` | .15s | idem |
| `--default-transition-timing-function` | cubic-bezier(.4,0,.2,1) | idem |
| `--destructive` | #dc2626 | idem |
| `--destructive-foreground` | #fff | #d3d5d9 |
| `--foreground` | #262626 | #d3d5d9 |
| `--header-height` | 74px | idem |
| `--input` | #dbe0e5 | #3e4249 |
| `--muted` | #f3f5f7 | #2f3033 |
| `--muted-foreground` | #888 | #8996a4 |
| `--popover` | #fff | #2a2b2e |
| `--popover-foreground` | #262626 | #d3d5d9 |
| `--primary` | #4680ff | #5a8eff |
| `--primary-foreground` | #fff | idem |
| `--radius` | .25rem | idem |
| `--radius-xs` | .125rem | idem |
| `--ring` | #4680ff | #5a8eff |
| `--secondary` | #f3f5f7 | #2f3033 |
| `--secondary-foreground` | #262626 | #d3d5d9 |
| `--shadow-2xl` | 0 25px 50px -12px #00000040 | idem |
| `--shadow-lg` | 0 10px 15px -3px #0000001a,0 4px 6px -4px #0000001a | idem |
| `--shadow-md` | 0 4px 6px -1px #0000001a,0 2px 4px -2px #0000001a | idem |
| `--shadow-sm` | 0 1px 3px 0 #0000001a,0 1px 2px -1px #0000001a | idem |
| `--shadow-xl` | 0 20px 25px -5px #0000001a,0 8px 10px -6px #0000001a | idem |
| `--sidebar` | #263544 | #1a1b1d |
| `--sidebar-accent` | #0000001a | #ffffff0f |
| `--sidebar-accent-foreground` | #fff | idem |
| `--sidebar-border` | #ffffff14 | #ffffff0f |
| `--sidebar-caption` | #e8edf7 | idem |
| `--sidebar-collapsed-width` | 80px | idem |
| `--sidebar-foreground` | #a9b7d0 | idem |
| `--sidebar-primary` | #4680ff | #5a8eff |
| `--sidebar-primary-foreground` | #fff | idem |
| `--sidebar-ring` | #4680ff | #5a8eff |
| `--sidebar-shadow` | 1px 0 20px 0 #263544 | idem |
| `--sidebar-width` | 264px | idem |
| `--spacing` | .25rem | idem |
| `--success` | #2ca87f | idem |
| `--success-foreground` | #fff | #212224 |
| `--tracking-tight` | -.025em | idem |
| `--tracking-wide` | .025em | idem |
| `--tracking-wider` | .05em | idem |
| `--tracking-widest` | .1em | idem |
| `--warning` | #e58a00 | idem |
| `--warning-foreground` | #262626 | #212224 |

## Tipografia · elements/typography

| Elemento | L × A | Padding · gap | Tipo | Texto → fundo | Raio · borda | Opacidade, sombra, duração ou gradiente |
|---|---|---|---|---|---|---|
| h5 Typography | 1128.0 × 24.0 | 0 · – | 16/24 · 600 | #262626 → transp. | 0 · – | – |
| span / | 5.0 × 20.0 | 0 · – | 14/20 · 400 | oklab(0.62675 0.0000285208 0.0000125766 / 0.5) → transp. | 0 · – | – |
| span Elements | 60.5 × 20.0 | 0 · – | 14/20 · 400 | #888888 → transp. | 0 · – | – |
| h1 h1. Heading | 178.9 × 40.0 | 0 · – | 32/40 · 600 | #262626 → transp. | 0 · – | – |
| span 2rem | 34.0 × 20.0 | 0 · – | 14/20 · 400 | #888888 → transp. | 0 · – | – |
| h2 h2. Heading | 139.9 × 30.0 | 0 · – | 24/30 · 600 | #262626 → transp. | 0 · – | – |
| h3 h3. Heading | 116.4 × 25.0 | 0 · – | 20/25 · 600 | #262626 → transp. | 0 · – | – |
| h4 h4. Heading | 93.4 × 20.0 | 0 · – | 16/20 · 600 | #262626 → transp. | 0 · – | – |
| h5 h5. Heading | 81.1 × 17.5 | 0 · – | 14/17.5 · 600 | #262626 → transp. | 0 · – | – |
| h6 h6. Heading | 69.8 × 15.0 | 0 · – | 12/15 · 600 | #262626 → transp. | 0 · – | – |
| span Display 1 | 195.3 × 60.0 | 0 · – | 48/60 · 300 | #262626 → transp. | 0 · – | – |
| span Display 2 | 154.4 × 45.0 | 0 · – | 36/45 · 300 | #262626 → transp. | 0 · – | – |
| span Display 3 | 128.4 × 37.5 | 0 · – | 30/37.5 · 300 | #262626 → transp. | 0 · – | – |
| span Display 4 | 103.3 × 30.0 | 0 · – | 24/30 · 300 | #262626 → transp. | 0 · – | – |

## Componentes · elements/components

| Elemento | L × A | Padding · gap | Tipo | Texto → fundo | Raio · borda | Opacidade, sombra, duração ou gradiente |
|---|---|---|---|---|---|---|
| h5 Components | 1128.0 × 24.0 | 0 · – | 16/24 · 600 | #262626 → transp. | 0 · – | – |
| span / | 5.0 × 20.0 | 0 · – | 14/20 · 400 | oklab(0.62675 0.0000285208 0.0000125766 / 0.5) → transp. | 0 · – | – |
| span Elements | 60.5 × 20.0 | 0 · – | 14/20 · 400 | #888888 → transp. | 0 · – | – |
| span Primary! This is | 308.5 × 20.0 | 0 · – | 14/20 · 400 | #4680ff → transp. | 0 · – | – |
| button | 20.0 × 20.0 | 2 · – | 14/20 · 400 | #4680ff → transp. | 4 · – | 0.15s |
| button Primary | 84.1 × 36.0 | 8 16 · – | 14/20 · 500 | #ffffff → #4680ff | 4 · – | 0.15s |
| button Success | 88.9 × 36.0 | 8 16 · – | 14/20 · 500 | #ffffff → #2ca87f | 4 · – | 0.15s |
| button Danger | 80.8 × 36.0 | 8 16 · – | 14/20 · 500 | #ffffff → #dc2626 | 4 · – | 0.15s |
| button Warning | 87.9 × 36.0 | 8 16 · – | 14/20 · 500 | #ffffff → #e58a00 | 4 · – | 0.15s |
| button Info | 57.6 × 36.0 | 8 16 · – | 14/20 · 500 | #ffffff → #3ebfea | 4 · – | 0.15s |
| button Dark | 63.5 × 36.0 | 8 16 · – | 14/20 · 500 | #ffffff → #1d2630 | 4 · – | 0.15s |
| button Secondary | 104.5 × 36.0 | 8 16 · – | 14/20 · 500 | #ffffff → #5b6b79 | 4 · – | 0.15s |
| button Primary | 86.1 × 38.0 | 8 16 · – | 14/20 · 500 | #4680ff → #ffffff | 4 · 1 #4680ff | 0.15s |
| button Success | 90.9 × 38.0 | 8 16 · – | 14/20 · 500 | #2ca87f → #ffffff | 4 · 1 #2ca87f | 0.15s |
| button Danger | 82.8 × 38.0 | 8 16 · – | 14/20 · 500 | #dc2626 → #ffffff | 4 · 1 #dc2626 | 0.15s |
| button Warning | 89.9 × 38.0 | 8 16 · – | 14/20 · 500 | #e58a00 → #ffffff | 4 · 1 #e58a00 | 0.15s |
| button Info | 59.6 × 38.0 | 8 16 · – | 14/20 · 500 | #3ebfea → #ffffff | 4 · 1 #3ebfea | 0.15s |
| button Dark | 65.5 × 38.0 | 8 16 · – | 14/20 · 500 | #1d2630 → #ffffff | 4 · 1 #1d2630 | 0.15s |
| button Secondary | 106.5 × 38.0 | 8 16 · – | 14/20 · 500 | #5b6b79 → #ffffff | 4 · 1 #5b6b79 | 0.15s |
| button Go somewhere | 110.3 × 28.0 | 6 12 · – | 12/16 · 500 | #ffffff → #4680ff | 4 · – | 0.15s |
| button Action | 62.9 × 30.0 | 6 12 · – | 12/16 · 500 | #ffffff → transp. | 4 · 1 #ffffff | 0.15s |
| button Tab 1 | 66.3 × 38.0 | 8 16 · – | 14/20 · 500 | #4680ff → transp. | 0 · – | 0.15s |
| button Tab 2 | 69.1 × 38.0 | 8 16 · – | 14/20 · 500 | #888888 → transp. | 0 · – | 0.15s |
| button Acordeão | 500.0 × 44.0 | 12 16 · – | 14/20 · 500 | #262626 → transp. | 0 · – | 0.15s |
| Primeiro botão com ponteiro | 20.0 × 20.0 | 2 · – | 14/20 · 400 | #4680ff → oklab(0 0 0 / 0.1) | 4 · – | 0.15s |

## Formulários · forms/form-elements

| Elemento | L × A | Padding · gap | Tipo | Texto → fundo | Raio · borda | Opacidade, sombra, duração ou gradiente |
|---|---|---|---|---|---|---|
| h5 Form Elements | 1128.0 × 24.0 | 0 · – | 16/24 · 600 | #262626 → transp. | 0 · – | – |
| span / | 5.0 × 20.0 | 0 · – | 14/20 · 400 | oklab(0.62675 0.0000285208 0.0000125766 / 0.5) → transp. | 0 · – | – |
| span Forms | 41.3 × 20.0 | 0 · – | 14/20 · 400 | #888888 → transp. | 0 · – | – |
| label Full Name | 529.0 × 14.0 | 0 · 8 | 14/14 · 500 | #262626 → transp. | 0 · – | – |
| input | 529.0 × 36.0 | 4 12 · – | 14/20 · 400 | #262626 → transp. | 4 · 1 #dbe0e5 | #000000 / 0.05 0px 1px 2px 0px · 0.15s |
| textarea | 529.0 × 100.0 | 8 12 · – | 14/20 · 400 | #262626 → transp. | 4 · 1 #dbe0e5 | #000000 / 0.05 0px 1px 2px 0px · 0.15s |
| button button combobox Select a country | 529.0 × 36.0 | 8 12 · 8 | 14/20 · 400 | #888888 → transp. | 4 · 1 #dbe0e5 | #000000 / 0.05 0px 1px 2px 0px · 0.15s |
| span Select a country | 107.9 × 20.0 | 0 · 8 | 14/20 · 400 | #888888 → transp. | 0 · – | – |
| select Países | 1.0 × 1.0 | 0 · – | 14/normal · 400 | #262626 → transp. | 0 · – | – |
| label Large input | 502.0 × 20.0 | 0 · – | 14/20 · 500 | #262626 → transp. | 0 · – | – |
| input text | 502.0 × 50.0 | 12 · – | 16/24 · 400 | #262626 → #f4f7fa | 4 · 1 #dbe0e5 | – |
| input text | 502.0 × 38.0 | 8 12 · – | 14/20 · 400 | #262626 → #f4f7fa | 4 · 1 #dbe0e5 | – |
| input text | 502.0 × 30.0 | 6 12 · – | 12/16 · 400 | #262626 → #f4f7fa | 4 · 1 #dbe0e5 | – |
| button button checkbox | 16.0 × 16.0 | 0 · – | 14/21 · 400 | #262626 → transp. | 4 · 1 #dbe0e5 | #000000 / 0.05 0px 1px 2px 0px · 0.15s |
| input checkbox | 16.0 × 16.0 | 0 · – | 14/21 · 400 | #262626 → transp. | 0 · – | α 0 |
| label Newsletter | 71.3 × 14.0 | 0 · 8 | 14/14 · 400 | #262626 → transp. | 0 · – | – |
| button button checkbox inativo | 16.0 × 16.0 | 0 · – | 14/21 · 400 | #ffffff → #4680ff | 4 · 1 #4680ff | α 0.5 · #000000 / 0.05 0px 1px 2px 0px · 0.15s |
| input checkbox inativo | 16.0 × 16.0 | 0 · – | 14/21 · 400 | #262626 → transp. | 0 · – | α 0 |
| label Disabled | 57.5 × 14.0 | 0 · 8 | 14/14 · 400 | #888888 → transp. | 0 · – | α 0.5 |
| button button radio | 16.0 × 16.0 | 0 · – | 14/21 · 400 | #4680ff → transp. | integral · 1 #dbe0e5 | #000000 / 0.05 0px 1px 2px 0px · 0.15s |
| label Male | 32.1 × 14.0 | 0 · 8 | 14/14 · 400 | #262626 → transp. | 0 · – | – |
| span @ | 38.5 × 36.0 | 0 12 · – | 14/20 · 400 | #888888 → #f3f5f7 | 4 0 0 4 · 1 0 1 1 #dbe0e5 | – |
| input | 463.5 × 36.0 | 4 12 · – | 14/20 · 400 | #262626 → transp. | 0 4 4 0 · 1 #dbe0e5 | #000000 / 0.05 0px 1px 2px 0px · 0.15s |
| input text | 455.7 × 38.0 | 8 12 · – | 14/20 · 400 | #262626 → #f4f7fa | 4 0 0 4 · 1 #dbe0e5 | – |
| span .00 | 46.3 × 38.0 | 0 12 · – | 14/20 · 400 | #888888 → #f3f5f7 | 0 4 4 0 · 1 1 1 0 #dbe0e5 | – |
| button button switch | 32.0 × 18.4 | 0 · – | 14/21 · 400 | #262626 → #dbe0e5 | integral · 1 transp. | #000000 / 0.05 0px 1px 2px 0px · 0.15s |
| button button switch inativo | 32.0 × 18.4 | 0 · – | 14/21 · 400 | #262626 → #dbe0e5 | integral · 1 transp. | α 0.5 · #000000 / 0.05 0px 1px 2px 0px · 0.15s |
| input text | 241.0 × 36.0 | 4 12 · – | 14/20 · 400 | #262626 → #f3f5f7 | 4 · 1 #dbe0e5 | #000000 / 0.05 0px 1px 2px 0px · 0.15s |
| input text inativo | 241.0 × 36.0 | 4 12 · – | 14/20 · 400 | #262626 → transp. | 4 · 1 #dbe0e5 | α 0.5 · #000000 / 0.05 0px 1px 2px 0px · 0.15s |
| button submit Submit | 78.9 × 36.0 | 8 16 · 8 | 14/20 · 500 | #ffffff → #4680ff | 4 · – | 0.15s |
| button button Reset | 71.6 × 36.0 | 8 16 · 8 | 14/20 · 500 | #262626 → #f4f7fa | 4 · 1 #dbe0e5 | #000000 / 0.05 0px 1px 2px 0px · 0.15s |
| Campo com foco | 529.0 × 36.0 | 4 12 · – | 14/20 · 400 | #262626 → transp. | 4 · 1 #4680ff | oklab(0.629113 -0.0230344 -0.19751 / 0.5) 0px 0px 0px 3px, #000000 / 0.05 0px 1px 2px 0px · 0.15s |

## Tabela de dados · tables/data-tables

| Elemento | L × A | Padding · gap | Tipo | Texto → fundo | Raio · borda | Opacidade, sombra, duração ou gradiente |
|---|---|---|---|---|---|---|
| h5 Data Tables | 1128.0 × 24.0 | 0 · – | 16/24 · 600 | #262626 → transp. | 0 · – | – |
| span / | 5.0 × 20.0 | 0 · – | 14/20 · 400 | oklab(0.62675 0.0000285208 0.0000125766 / 0.5) → transp. | 0 · – | – |
| span Tables | 43.4 × 20.0 | 0 · – | 14/20 · 400 | #888888 → transp. | 0 · – | – |
| input | 384.0 × 36.0 | 4 12 4 36 · – | 14/20 · 400 | #262626 → transp. | 4 · 1 #dbe0e5 | #000000 / 0.05 0px 1px 2px 0px · 0.15s |
| button button Office | 82.7 × 32.0 | 0 10 · 6 | 14/20 · 500 | #262626 → #f4f7fa | 4 · 1 #dbe0e5 | #000000 / 0.05 0px 1px 2px 0px · 0.15s |
| button button Columns | 103.1 × 32.0 | 0 10 · 6 | 14/20 · 500 | #262626 → #f4f7fa | 4 · 1 #dbe0e5 | #000000 / 0.05 0px 1px 2px 0px · 0.15s |
| span Columns | 59.1 × 20.0 | 0 · – | 14/20 · 500 | #262626 → transp. | 0 · – | – |
| th Name | 201.4 × 40.0 | 0 8 · – | 14/20 · 500 | #262626 → transp. | 0 · – | – |
| button button Name | 73.2 × 28.0 | 4 8 · 4 | 14/20 · 500 | #262626 → transp. | 4 · – | 0.15s |
| td Nome | 201.4 × 37.0 | 8 · – | 14/20 · 400 | #262626 → transp. | 0 · – | – |
| span Nome | 64.8 × 17.0 | 0 · – | 14/20 · 500 | #262626 → transp. | 0 · – | – |
| span Localidade | 40.0 × 17.0 | 0 · – | 14/20 · 400 | #262626 → transp. | 0 · – | – |
| span 2008-11-28 | 75.9 × 17.0 | 0 · – | 14/20 · 400 | #888888 → transp. | 0 · – | – |
| span $162,700 | 63.2 × 17.0 | 0 · – | 14/20 · 600 | #262626 → transp. | 0 · – | – |
| span Intervalo  | 174.9 × 20.0 | 0 · – | 14/20 · 400 | #888888 → transp. | 0 · – | – |
| span Rows | 35.8 × 20.0 | 0 · – | 14/20 · 400 | #888888 → transp. | 0 · – | – |
| button button combobox 10 | 70.0 × 32.0 | 8 12 · 8 | 14/20 · 400 | #262626 → transp. | 4 · 1 #dbe0e5 | #000000 / 0.05 0px 1px 2px 0px · 0.15s |
| button inativo Previous | 84.1 × 32.0 | 0 12 · 6 | 14/20 · 500 | #262626 → #f4f7fa | 4 · 1 #dbe0e5 | α 0.5 · #000000 / 0.05 0px 1px 2px 0px · 0.15s |
| button 1 | 32.0 × 32.0 | 0 12 · 6 | 14/20 · 500 | #ffffff → #4680ff | 4 · – | 0.15s |
| button 2 | 34.6 × 32.0 | 0 12 · 6 | 14/20 · 500 | #262626 → #f4f7fa | 4 · 1 #dbe0e5 | #000000 / 0.05 0px 1px 2px 0px · 0.15s |
| button Next | 57.3 × 32.0 | 0 12 · 6 | 14/20 · 500 | #262626 → #f4f7fa | 4 · 1 #dbe0e5 | #000000 / 0.05 0px 1px 2px 0px · 0.15s |

## Estados, alertas e selos

| Elemento | L × A | Padding · gap | Tipo | Texto → fundo | Raio · borda | Opacidade, sombra, duração ou gradiente |
|---|---|---|---|---|---|---|
| Título do KPI | 136.0 × 20.0 | 0 · – | 14/20 · 400 | rgb(255 255 255 / 0.8) → transp. | 0 · – | – |
| Concluído | 80.6 × 22.0 | 2 8 · – | 12/16 · 500 | #ffffff → #2ca87f | 4 · 1 transp. | #000000 / 0.1 0px 1px 3px 0px, #000000 / 0.1 0px 1px 2px -1px · 0.15s |
| Pendente | 65.0 × 22.0 | 2 8 · – | 12/16 · 500 | #262626 → #e58a00 | 4 · 1 transp. | #000000 / 0.1 0px 1px 3px 0px, #000000 / 0.1 0px 1px 2px -1px · 0.15s |
| Falha | 52.1 × 22.0 | 2 8 · – | 12/16 · 500 | #ffffff → #dc2626 | 4 · 1 transp. | #000000 / 0.1 0px 1px 3px 0px, #000000 / 0.1 0px 1px 2px -1px · 0.15s |
| Em processo | 81.9 × 22.0 | 2 8 · – | 12/16 · 500 | #262626 → #e58a00 | 4 · 1 transp. | #000000 / 0.1 0px 1px 3px 0px, #000000 / 0.1 0px 1px 2px -1px · 0.15s |
| Alerta Primary | 1078.0 × 44.0 | 12 16 · – | 14/20 · 400 | #4680ff → oklab(0.629113 -0.0230344 -0.19751 / 0.1) | 0 · – | – |
| Selo Primary | 62.7 × 22.0 | 2 8 · – | 12/16 · 500 | #ffffff → #4680ff | 4 · 1 transp. | #000000 / 0.1 0px 1px 3px 0px, #000000 / 0.1 0px 1px 2px -1px · 0.15s |
| Alerta Success | 1078.0 × 44.0 | 12 16 · – | 14/20 · 400 | #2ca87f → oklab(0.654747 -0.119466 0.0299289 / 0.1) | 0 · – | – |
| Selo Success | 66.8 × 22.0 | 2 8 · – | 12/16 · 500 | #ffffff → #2ca87f | 4 · 1 transp. | #000000 / 0.1 0px 1px 3px 0px, #000000 / 0.1 0px 1px 2px -1px · 0.15s |
| Alerta Danger | 1078.0 × 44.0 | 12 16 · – | 14/20 · 400 | #dc2626 → oklab(0.577099 0.191149 0.0987651 / 0.1) | 0 · – | – |
| Selo Danger | 59.8 × 22.0 | 2 8 · – | 12/16 · 500 | #ffffff → #dc2626 | 4 · 1 transp. | #000000 / 0.1 0px 1px 3px 0px, #000000 / 0.1 0px 1px 2px -1px · 0.15s |
| Alerta Warning | 1078.0 × 44.0 | 12 16 · – | 14/20 · 400 | #e58a00 → oklab(0.713642 0.0671 0.145117 / 0.1) | 0 · – | – |
| Selo Warning | 65.9 × 22.0 | 2 8 · – | 12/16 · 500 | #ffffff → #e58a00 | 4 · 1 transp. | #000000 / 0.1 0px 1px 3px 0px, #000000 / 0.1 0px 1px 2px -1px · 0.15s |
| Alerta Info | 1078.0 × 44.0 | 12 16 · – | 14/20 · 400 | #3ebfea → oklab(0.753158 -0.0885822 -0.0880169 / 0.1) | 0 · – | – |
| Selo Info | 40.0 × 22.0 | 2 8 · – | 12/16 · 500 | #ffffff → #3ebfea | 4 · 1 transp. | #000000 / 0.1 0px 1px 3px 0px, #000000 / 0.1 0px 1px 2px -1px · 0.15s |
| Alerta Secondary | 1078.0 × 44.0 | 12 16 · – | 14/20 · 400 | #5b6b79 → oklab(0.519645 -0.0125331 -0.0266386 / 0.1) | 0 · – | – |
| Selo Secondary | 80.2 × 22.0 | 2 8 · – | 12/16 · 500 | #ffffff → #5b6b79 | 4 · 1 transp. | #000000 / 0.1 0px 1px 3px 0px, #000000 / 0.1 0px 1px 2px -1px · 0.15s |
| Selo em pílula | 62.7 × 22.0 | 2 8 · – | 12/16 · 500 | #ffffff → #4680ff | integral · 1 transp. | #000000 / 0.1 0px 1px 3px 0px, #000000 / 0.1 0px 1px 2px -1px · 0.15s |
| Botão primário com ponteiro | 84.1 × 36.0 | 8 16 · – | 14/20 · 500 | #ffffff → oklab(0.629113 -0.0230344 -0.19751 / 0.9) | 4 · – | 0.15s |

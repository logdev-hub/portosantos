# Navegador do Porto de Santos

Mapa interativo do Porto de Santos com 55 pontos clicáveis, visões em 3D, simulação de manobra de navios e roteiro de visita técnica. Feito para aulas de logística, comércio exterior e operações portuárias.

HTML, CSS, JavaScript e Bootstrap, sem etapa de build.

![Mapa com a ficha de um terminal aberta](docs/img/mapa.jpg)

| Visão aérea | Manobra de atracação |
|---|---|
| ![Porto em 3D visto de cima](docs/img/aerea.jpg) | ![Navio porta-contêineres atracando em 3D](docs/img/manobra.jpg) |

## O que o sistema faz

- **Mapa com hotspots:** cada ponto abre uma ficha com operador, carga, área, contrato, coordenadas e fluxo típico da operação.
- **Filtros e busca:** por carga, margem, região, tipo de instalação, contrato e pontos de atenção.
- **Tabela, indicadores e comparação:** os filtros valem para a tabela e os indicadores. A comparação aceita até três terminais.
- **Ferramentas:** régua de distância, camadas e passeio guiado.
- **Tema claro e escuro:** segue a configuração do aparelho. Funciona no computador e no celular.

### Visões

| Visão | O que mostra |
|---|---|
| Planta | Mapa de cima, com filtros e régua |
| Aérea | Porto em 3D, com giro e zoom livres |
| Drone | Sobrevoo do canal, com altura ajustável |
| Lateral | Cais visto de frente, por margem |
| Barco | Percurso do canal no nível da água |
| Manobra | Rota do navio, dos rebocadores e da lancha do prático |
| Visita técnica | Roteiro em 9 etapas, com observações, anotações e relatório |

### Manobra de navio

- Entrada em 8 etapas e saída em 7, no mapa ou em 3D.
- Três exemplos: porta-contêineres na BTP, navio-tanque na Alemoa e graneleiro na ADM.
- Fichas de 9 equipamentos.
- Checklist de 35 itens, com responsável, norma e dispositivo.
- [Documentação do prático em PDF](docs/documentacao-do-pratico.pdf), com procedimentos e fichas para exercício.

## Como executar

Baixe o projeto e abra o `index.html` no navegador. É preciso ter internet, porque as bibliotecas e as fontes vêm de CDN.

Para o botão de PDF baixar o arquivo, em vez de abri-lo, use um servidor local:

```bash
python -m http.server 8000
```

Depois, acesse `http://localhost:8000`.

## Como publicar no GitHub Pages

1. Envie os arquivos para o repositório, com o `index.html` na raiz.
2. Abra **Settings > Pages**.
3. Em **Source**, escolha **Deploy from a branch**.
4. Selecione a branch `main` e a pasta `/ (root)`. Salve.

O endereço segue o formato `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

### Links diretos

| Final do endereço | Abre |
|---|---|
| `#btp` | A ficha de um terminal, pelo `id` dele |
| `#manobra` | A simulação de manobra |

## Estrutura

```text
├── index.html
├── css/
│   └── estilo.css
├── js/
│   ├── app.js            mapa, filtros, fichas, tabela e visita técnica
│   ├── cena.js           cena em 3D e câmeras
│   └── manobra.js        simulação da manobra e checklist
├── dados/
│   ├── terminais.js      os 55 pontos do mapa
│   ├── base.js           canal, margens e contexto visual
│   ├── apoio.js          empresas de rebocadores e amarração
│   ├── visita.js         roteiro da visita técnica
│   └── manobra.js        etapas, equipamentos, normas e checklist
└── docs/
    ├── documentacao-do-pratico.pdf
    └── img/              telas usadas neste README
```

## Como editar os dados

Os textos e os pontos ficam na pasta `dados`. Em `terminais.js`, cada linha é um terminal. Os campos principais são:

| Campo | Conteúdo |
|---|---|
| `id` | Identificador único, usado no link direto |
| `nome`, `operador` | Nome do terminal e empresa responsável |
| `carga` | `con` contêineres, `veg` grãos, açúcar e trigo, `liq` líquidos, `min` fertilizantes e minérios, `cel` celulose, `vei` veículos, `pas` passageiros, `apo` apoio e gestão |
| `margem` | `D` direita (Santos) ou `E` esquerda (Guarujá) |
| `tipo` | `arr` área arrendada, `tup` terminal privado, `ret` retroporto, `ser` serviço e gestão |
| `lat`, `lng` | Coordenadas em graus decimais |
| `situacao` | Ponto de atenção. Vazio, se não houver |
| `fim` | Ano final do contrato |
| `contorno` | Polígono da área |

O PDF não é atualizado sozinho. Se mudar o checklist em `dados/manobra.js`, gere o PDF de novo.

## Tecnologias

| Biblioteca | Versão | Uso |
|---|---|---|
| [Bootstrap](https://getbootstrap.com/) | 5.3.3 | Interface |
| [Bootstrap Icons](https://icons.getbootstrap.com/) | 1.11.3 | Ícones |
| [Leaflet](https://leafletjs.com/) | 1.9.4 | Mapa |
| [Three.js](https://threejs.org/) | r128 | Visões em 3D |

A fonte é a Barlow, do Google Fonts. A camada opcional de satélite usa o World Imagery, da Esri.

Filtros, anotações da visita e marcações do checklist ficam só no navegador de quem usa. O sistema não tem servidor nem banco de dados.

## Fontes

- [Plano de Desenvolvimento e Zoneamento do Porto de Santos, 2020](https://www.gov.br/transportes/pt-br/imagens/2020/PDZ_BRSSZ_Julho_2020.pdf): áreas, contratos e contornos
- [ANTAQ, base geográfica](https://www.gov.br/antaq/pt-br/central-de-conteudos/informacoes-geograficas): terminais privados
- [Plano de Logística e Investimentos de São Paulo, 2026](https://pli.semil.sp.gov.br/wp-content/uploads/2026/04/plisp-d3-tomo-3-portos-rev07-02042026.pdf): volumes, berços e capacidades
- [Lei 9.537/1997](https://www.planalto.gov.br/ccivil_03/leis/l9537.htm): segurança do tráfego aquaviário e praticagem
- [NORMAM-311/DPC](https://assets.marinha.mil.br/sites/default/files/atos-normativos/dpc/normam/normam-311.pdf): serviço de praticagem
- [NPCP-SP](https://assets.marinha.mil.br/cpsp/sites/www.marinha.mil.br.cpsp/files/2026-04/ilovepdf_merged_0.pdf): normas da Capitania dos Portos de São Paulo

A lista de normas da manobra está em `dados/manobra.js`. As demais fontes aparecem no botão de ajuda do sistema.

## Limites

- **Uso didático.** O sistema não serve para navegação nem para decisão jurídica.
- **Posições aproximadas.** O erro estimado é de 100 a 150 metros. A divisão entre áreas vizinhas também é aproximada.
- **3D ilustrativo.** Prédios, navios, tanques e guindastes não seguem a quantidade nem o tamanho reais.
- **Manobra ilustrativa.** Traçado no canal, base dos rebocadores, giro, tempos e falas de rádio são exemplos.
- **Dados com data.** A base principal é de 2020, com parte dos pontos conferida em dezembro de 2026. Contratos e operadores mudam.
- **Portaria CPSP 155/2026.** A tabela de rebocadores foi consultada em um guia de escala, e não no texto original.

Este projeto é independente e não tem vínculo com a Autoridade Portuária de Santos, a Marinha do Brasil ou as empresas citadas.

## Autor

**Leandro Pereira**, docente nas áreas de logística e tecnologia
[leandropereira.net.br](https://leandropereira.net.br/)

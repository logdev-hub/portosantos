// Roteiro da visita técnica. Edite as paradas, os itens e as perguntas à vontade.
const VISITA=[
 {titulo:'Preparação',texto:'Antes de entrar em área operacional, a turma passa pela portaria, identifica-se e recebe as orientações de segurança do terminal.',
  observe:['Documento com foto e nome na lista de acesso','Capacete, colete refletivo, calçado fechado e óculos, conforme a exigência do terminal','Caminhar só pelas faixas de pedestre e atrás do guia','Fotos apenas com autorização'],pergunta:'O que você espera descobrir nesta visita?'},
 {id:'adm',texto:'O corredor de grãos começa na Ponta da Praia. Os caminhões e trens descarregam, o produto passa por esteiras e chega ao porão do navio.',
  observe:['Como a carga chega: trem ou caminhão','Esteiras cobertas entre o armazém e o cais','Controle de poeira durante o carregamento'],pergunta:'O que acontece com a fila de caminhões quando chove e o carregamento para?'},
 {id:'eldo',texto:'A celulose viaja em fardos. A carga não pode molhar, e isso define o armazém, o caminhão e a forma de embarcar.',
  observe:['Armazém coberto e piso seco','Formação dos lotes por qualidade ou destino','Uso de guindastes no embarque'],pergunta:'Por que a celulose vai solta em fardos, e não sempre em contêiner?'},
 {id:'citro',texto:'O suco de laranja anda a granel. Tanques, dutos e navio precisam manter a temperatura do início ao fim.',
  observe:['Tanques e linhas isoladas termicamente','Ligação por dutos entre a retroárea e o cais','Cuidados sanitários na conexão com o navio'],pergunta:'Quais riscos surgem se a cadeia fria for interrompida?'},
 {id:'cli',texto:'Este é o conjunto que mais movimenta açúcar e grãos no porto. Com dois berços e dez armazéns, a sequência de navios é decisiva.',
  observe:['Armazéns em fileira e esteiras aéreas','Ligação com a ferrovia interna do porto','Separação entre açúcar, soja e milho'],pergunta:'Como a ferrovia muda o custo e o ritmo do terminal?'},
 {id:'btp',texto:'No terminal de contêineres, a produtividade depende do ritmo entre o portêiner, os caminhões internos e a pilha no pátio.',
  observe:['Altura e organização das pilhas','Portêineres no cais e guindastes no pátio','Portaria, escaneamento e área alfandegada'],pergunta:'Onde está o gargalo: no cais, no pátio ou na portaria?'},
 {id:'trans',texto:'Os granéis líquidos quase não aparecem: passam por dutos. A atenção vai para a segurança do processo.',
  observe:['Bacias de contenção em volta dos tanques','Píer afastado da margem','Sistema de combate a incêndio'],pergunta:'Que documentos e sinalizações acompanham uma carga perigosa?'},
 {id:'tev',texto:'Do outro lado do canal, os veículos entram no navio rodando. O pátio funciona como um grande estoque a céu aberto.',
  observe:['Vagas numeradas e lotes por destino','Vistoria de avarias','Rampa do navio roll-on/roll-off'],pergunta:'Como evitar avarias entre a fábrica e o navio?'},
 {id:'termag',texto:'A última parada mostra a importação de fertilizantes, que depois seguem para o interior. É uma oportunidade de frete de retorno para quem trouxe grãos.',
  observe:['Descarga por garras e funis','Armazéns cobertos, com produtos separados','Expedição por trem e caminhão'],pergunta:'Como combinar a descida do grão com a subida do fertilizante?'}
];

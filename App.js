import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable, Modal, SafeAreaView, StatusBar, Linking, Alert, Image } from 'react-native';
import { useAudioPlayer } from 'expo-audio';
import * as Speech from 'expo-speech';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 1. BANCO DE DADOS DO QUIZ (Simulações de mensagens)
const LISTA_GOLPES = [
  {
    id: 1,
    tipo: "💬 WHATSAPP",
    mensagem: "Oi pai, mudei de número. Preciso pagar um fornecedor urgente mas meu aplicativo do banco travou. Consegue fazer um PIX de R$ 980 pra ele? Te devolvo amanhã cedo!",
    eGolpe: true,
    explicacao: "Golpistas se passam por parentes usando números novos. Nunca faça PIX sem antes ligar (chamada normal ou de vídeo) para confirmar quem está falando!"
  },
  {
    id: 2,
    tipo: "📩 SMS BANCÁRIO",
    mensagem: "BANCO AVISO: Uma compra de R$ 3.499,00 foi aprovada no seu cartão. Caso não reconheça, cancele imediatamente clicando no link: http://seguranca-bancaria-ajuda.com",
    eGolpe: true,
    explicacao: "Bancos NUNCA enviam links por SMS para cancelar compras. Se tiver dúvida, feche o SMS e abra o aplicativo oficial do seu banco."
  },
  {
    id: 3,
    tipo: "🔒 SEGURANÇA",
    mensagem: "Seu código de segurança para acessar o aplicativo do banco é: 482-910. Atenção: O banco NUNCA solicita este código por telefone ou mensagem.",
    eGolpe: false,
    explicacao: "Esta é uma mensagem segura de envio de token. Ela mesma avisa para você não compartilhar o código com ninguém. O perigo é se alguém te ligar pedindo esse número!"
  },
  {
    id: 4,
    tipo: "📦 CORREIOS / ENTREGA",
    mensagem: "CORREIOS INFORMA: Sua encomenda retida na alfândega por falta de pagamento de taxa. Evite a devolução pagando o boleto em: http://correios-taxas-br.com",
    eGolpe: true,
    explicacao: "O golpe da taxa dos Correios é muito comum. A empresa não manda SMS com links diretos de cobrança. O correto é consultar o código de rastreio direto no site oficial dos Correios."
  },
  {
    id: 5,
    tipo: "📞 CENTRAL FALSA (0800)",
    mensagem: "ALERTA SERASA: Notificacao de debito em andamento. Evite protesto em cartorio de sua divida de R$ 12.450. Ligue urgente para a nossa central 0800-555-0192.",
    eGolpe: true,
    explicacao: "Criminosos criam números 0800 falsos para induzir a vítima a ligar e, durante a chamada, clonar cartões ou solicitar transferências sob pressão psicológica."
  },
  {
    id: 6,
    tipo: "💼 VAGA DE EMPREGO",
    mensagem: "Olá! Vaga de emprego de meio período disponível para Home Office. Ganhe de R$ 300 a R$ 1.200 por dia apenas assistindo a vídeos no YouTube. Inscreva-se: http://vagas-fáceis-ja.com",
    eGolpe: true,
    explicacao: "Promessas de dinheiro fácil e rápido para tarefas simples (como curtir posts ou ver vídeos) são golpes de pirâmide ou roubo de dados pessoais."
  },
  {
    id: 7,
    tipo: "🎬 STREAMING / EMAIL",
    mensagem: "NETFLIX INFORMA: Prezado cliente, sua assinatura foi suspensa devido a uma falha no processamento do pagamento. Atualize seus dados bancários em 24h para não perder o acesso: http://netflix-ajuda-dados.com",
    eGolpe: true,
    explicacao: "E-mails e SMS falsos de serviços de streaming tentam criar senso de urgência para roubar números de cartão de crédito. Vá direto pelo app oficial checar sua conta."
  },
  {
    id: 8,
    tipo: "💸 NOTIFICAÇÃO PIX",
    mensagem: "Banco Central: Voce recebeu um PIX de R$ 45,00 de JOAO SILVA. O saldo da sua conta foi atualizado.",
    eGolpe: false,
    explicacao: "Esta é uma mensagem informativa padrão. Ela não pede cliques, senhas, nem cadastros. É apenas um aviso de que um dinheiro legítimo entrou na sua conta."
  },
  {
    id: 9,
    tipo: "👥 INSTAGRAM / AMIGO",
    mensagem: "Mano, estou tentando recuperar minha conta do Instagram e o suporte pediu para eu mandar o print de um código que vai chegar no seu SMS agora. Quebra esse galho pra mim?",
    eGolpe: true,
    explicacao: "Nunca envie prints de SMS ou códigos recebidos para ninguém! Esse código que chegou é o acesso do *seu* próprio WhatsApp ou rede social que o criminoso está tentando clonar."
  },
  {
    id: 10,
    tipo: "🏴‍☠️ PIRATARIA / SEGURANÇA",
    mensagem: "🚨 SEU COMPUTADOR ESTÁ EM RISCO! Baixe agora o nosso Ativador de Windows e Antivírus Premium Grátis Completo clicando aqui: http://baixe-gratis-crack.net",
    eGolpe: true,
    explicacao: "Softwares 'craqueados' ou piratas são as principais portas de entrada para vírus perigosos (malwares) que monitoram o seu teclado e roubam suas senhas bancárias."
  },
  {
    id: 11,
    tipo: "⚖️ SERASA / DÍVIDA",
    mensagem: "FEIRÃO LIMPA NOME: Ultima oportunidade para quitar todas as suas pendências financeiras com 95% de desconto. Pague o acordo de R$ 150 hoje via Pix: http://serasa-acordo-pix.com",
    eGolpe: true,
    explicacao: "Os golpistas clonam o visual do Serasa para emitir boletos e Pix falsos. Para negociar dívidas com segurança, use apenas o aplicativo oficial do Serasa ou o Desenrola Brasil."
  },
  {
    id: 12,
    tipo: "🚗 TRANSPORTE / APP",
    mensagem: "Seu código de verificação Uber é 7482. Nunca compartilhe este código com ninguém, inclusive com motoristas.",
    eGolpe: false,
    explicacao: "Mensagem automatizada e segura enviada por aplicativos de transporte para confirmar que é você mesmo quem está fazendo o login no aparelho."
  },
  {
    id: 13,
    tipo: "🎁 SORTEIO / BRINDE",
    mensagem: "PARABÉNS! Você foi o grande selecionado na nossa campanha promocional e ganhou um iPhone 15 Pro Max totalmente grátis! Resgate seu prêmio preenchendo o cadastro: http://sorteios-da-sorte.com",
    eGolpe: true,
    explicacao: "Ninguém distribui celulares caros de graça na internet. Esses sites coletam seus dados (CPF, nome, endereço) para vender para quadrilhas ou aplicar fraudes posteriores."
  },
  {
    id: 14,
    tipo: "🏛️ GOVERNO / IMPOSTO",
    mensagem: "ALERTA DETRAN: Constam débitos pendentes de IPVA no seu veículo que podem gerar apreensão da CNH. Emitir guia de pagamento com desconto via Pix em: http://detran-ipva-consulta.com",
    eGolpe: true,
    explicacao: "Sites falsos do Detran e da Receita Federal patrocinados aparecem muito nas buscas. Órgãos públicos usam apenas finais de site com terminação '.gov.br'."
  },
  {
    id: 15,
    tipo: "🛒 COMPRA CONFIRMADA",
    mensagem: "Magalu: Seu pedido #84920 foi entregue para a transportadora. Você pode acompanhar o status da entrega diretamente na área do cliente dentro do nosso aplicativo oficial.",
    eGolpe: false,
    explicacao: "Uma mensagem informativa legítima. Note que ela orienta você a abrir o aplicativo oficial da loja para checar as informações, em vez de te forçar a clicar em um link desconhecido."
  },
  {
    id: 16,
    tipo: "💰 PRECATÓRIOS / RETIRADA",
    mensagem: "COMUNICADO JURÍDICO: Alvará de liberação de valores expedido pela 3ª Vara Federal referente ao processo de revisão de aposentadoria. Entre em contato com o Dr. Carlos para liberar a retirada: (21) 9999-8888.",
    eGolpe: true,
    explicacao: "Este é o golpe do precatório, focado em idosos e aposentados. Criminosos fingem ser advogados e exigem o pagamento de uma 'taxa de custas judiciais' adiantada para liberar um dinheiro que não existe."
  },
  {
    id: 17,
    tipo: "🏥 SAÚDE / SUS",
    mensagem: "Ministério da Saúde: Seu agendamento de consulta médica pelo SUS foi confirmado para o dia 18/06 às 14h na UBS local. Caso precise cancelar, compareça à unidade.",
    eGolpe: false,
    explicacao: "Mensagem informativa real de serviços de saúde pública. Não solicita dados, não cobra valores e não envia links."
  },
  {
    id: 18,
    tipo: "📱 REVISÃO DE SEGURANÇA",
    mensagem: "GERENTE ONLINE: Prezado correntista, identificamos a necessidade de atualizar o módulo de segurança do seu aplicativo para evitar o bloqueio da conta. Clique e atualize: http://banco-seguranca-app.com",
    eGolpe: true,
    explicacao: "Funcionários de banco não entram em contato via redes sociais ou SMS para pedir instalações de arquivos ou atualizações fora das lojas oficiais (Google Play e App Store)."
  },
  {
    id: 19,
    tipo: "⚡ CONTA DE LUZ / ENERGIA",
    mensagem: "LIGHT INFORMA: Evite a suspensão do fornecimento de energia da sua residência. Conta de luz vencida em 05/06. Copie o código Pix para pagamento imediato: 0002010102112630055...",
    eGolpe: true,
    explicacao: "Golpistas geram chaves Pix aleatórias imitando faturas de concessionárias de água e luz. Sempre confira o nome do beneficiário final no aplicativo do banco antes de confirmar o pagamento do Pix."
  },
  {
    id: 20,
    tipo: "💻 NAVEGADOR / ALERTA",
    mensagem: "⚠️ ATENÇÃO! Seu celular Android está infectado com (4) vírus perigosos que estão destruindo a sua bateria. Clique no botão abaixo para baixar a ferramenta de limpeza agora!",
    eGolpe: true,
    explicacao: "Avisos piscantes em sites que dizem que seu celular está infectado são propagandas enganosas conhecidas como 'scareware'. Eles tentam te assustar para fazer você baixar aplicativos espiões."
  },
  {
    id: 21,
    tipo: "📨 CÓDIGO GOV.BR",
    mensagem: "gov.br: Seu codigo de verificacao de duas etapas e 193850. Nao informe este codigo a terceiros.",
    eGolpe: false,
    explicacao: "Esta é uma mensagem legítima do governo federal gerada quando você tenta entrar na sua conta gov.br. Proteja esse código, pois ele dá acesso aos seus documentos digitais."
  },
  {
    id: 22,
    tipo: "🛍️ ANÚNCIO FALSO",
    mensagem: "PROMOÇÃO RELÂMPAGO: Ar Condicionado Split 12.000 BTUs de R$ 2.499 por apenas R$ 399 no Pix! Restam apenas 3 unidades no estoque, compre agora antes que acabe: http://loja-queima-estoque-br.com",
    eGolpe: true,
    explicacao: "Preços absurdamente abaixo do valor de mercado em redes sociais são golpes de lojas fantasmas. Você paga o Pix, o site some e o produto nunca é entregue."
  }
];

// 2. IMAGENS RELACIONADAS AO TEMA DO QUIZ
const IMAGENS_QUIZ = [
  require('./assets/quiz_scam_message.png'),
  require('./assets/quiz_secure_shield.png'),
  require('./assets/quiz_whatsapp_scam.png'),
  require('./assets/quiz_fake_delivery.png'),
  require('./assets/quiz_hacker_alert.png'),
  require('./assets/quiz_social_hack.png'),
  require('./assets/quiz_fake_store.png'),
];

// Função helper para embaralhar um array (Fisher-Yates)
function embaralharArray(array) {
  const novoArray = [...array];
  for (let i = novoArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [novoArray[i], novoArray[j]] = [novoArray[j], novoArray[i]];
  }
  return novoArray;
}

export default function App() {
  const playerSucesso = useAudioPlayer(require('./assets/applause.mp3'));
  const playerErro = useAudioPlayer(require('./assets/wrong.mp3'));

  // --- ESTADOS DO APP (Controle de Telas, Tema e Quiz) ---
  const [telaAtual, setTelaAtual] = useState('inicio');
  const [modoEscuro, setModoEscuro] = useState(true);
  const [altoContraste, setAltoContraste] = useState(false);
  const [leituraAutomatica, setLeituraAutomatica] = useState(false);
  const [recorde, setRecorde] = useState(0);
  const [questoes, setQuestoes] = useState(() => {
    const embaralhadas = embaralharArray(LISTA_GOLPES);
    return embaralhadas.map((q) => ({
      ...q,
      imagem: IMAGENS_QUIZ[Math.floor(Math.random() * IMAGENS_QUIZ.length)]
    }));
  });
  const [indiceQuestao, setIndiceQuestao] = useState(0);
  const [pontos, setPontos] = useState(0);
  const [modalVisivel, setModalVisivel] = useState(false);
  const [resultadoTexto, setResultadoTexto] = useState('');
  const [respostaCorreta, setRespostaCorreta] = useState(false);

  // --- FUNÇÃO PARA ENVIAR E-MAIL (Suporte) ---
  const abrirEmailSuporte = () => {
    Linking.openURL('mailto:suporte@naocainessa.org?subject=Ajuda%20-%20App%20Nao%20Cai%20Nessa')
      .catch(() => Alert.alert("Erro", "Não foi possível abrir o aplicativo de e-mail. Envie para: suporte@naocainessa.org"));
  };

  // --- LÓGICA DO QUIZ ---
  const verificarResposta = (escolhaUsuario) => {
    const questao = questoes[indiceQuestao];
    const acertou = questao.eGolpe === escolhaUsuario;

    if (acertou) {
      setRespostaCorreta(true);
      setPontos(pontos + 1);
      setResultadoTexto(`🎉 PARABÉNS, VOCÊ ACERTOU!\n\nIsso realmente ${questao.eGolpe ? 'é um GOLPE' : 'é SEGURO'}.\n\n💡 DICA DE CIDADANIA:\n${questao.explicacao}`);

      // Toca som de palmas e pausa após 2 segundos
      playerSucesso.seekTo(0);
      playerSucesso.play();
      setTimeout(() => {
        playerSucesso.pause();
      }, 2000);
    } else {
      setRespostaCorreta(false);
      setResultadoTexto(`⚠️ ATENÇÃO, VOCÊ CAIU NO GOLPE!\n\n💡 EXPLICAÇÃO:\n${questao.explicacao}`);

      // Toca som de erro
      playerErro.seekTo(0);
      playerErro.play();
    }
    setModalVisivel(true);
  };

  // --- CARREGAR RECORDE AO MONTAR ---
  useEffect(() => {
    const carregarRecorde = async () => {
      try {
        const valorSalvo = await AsyncStorage.getItem('recorde_acertos');
        if (valorSalvo !== null) {
          setRecorde(parseInt(valorSalvo, 10));
        }
      } catch (error) {
        console.log('Erro ao ler AsyncStorage:', error);
      }
    };
    carregarRecorde();
  }, []);

  const avançarQuiz = () => {
    setModalVisivel(false);
    playerSucesso.pause();
    playerErro.pause();
    if (indiceQuestao < questoes.length - 1) {
      setIndiceQuestao(indiceQuestao + 1);
    } else {
      // Quiz finalizado! Salva maior pontuação no AsyncStorage
      const novosPontos = pontos;
      if (novosPontos > recorde) {
        setRecorde(novosPontos);
        AsyncStorage.setItem('recorde_acertos', novosPontos.toString()).catch((e) => console.log(e));
      }
      setTelaAtual('sobre');
    }
  };

  const reiniciarApp = () => {
    const embaralhadas = embaralharArray(LISTA_GOLPES);
    setQuestoes(embaralhadas.map((q) => ({
      ...q,
      imagem: IMAGENS_QUIZ[Math.floor(Math.random() * IMAGENS_QUIZ.length)]
    })));
    setIndiceQuestao(0);
    setPontos(0);
    playerSucesso.pause();
    playerErro.pause();
    setTelaAtual('inicio');
  };

  const finalizarQuizPrecocemente = () => {
    const novosPontos = pontos;
    if (novosPontos > recorde) {
      setRecorde(novosPontos);
      AsyncStorage.setItem('recorde_acertos', novosPontos.toString()).catch((e) => console.log(e));
    }
    playerSucesso.pause();
    playerErro.pause();
    setTelaAtual('sobre');
  };

  // --- LÓGICA DE LEITURA AUTOMÁTICA (TEXT-TO-SPEECH) ---
  const falarConteudoTela = (textoPersonalizado = null) => {
    Speech.stop();

    if (!leituraAutomatica && !textoPersonalizado) return;

    let textoParaFalar = '';

    if (textoPersonalizado) {
      textoParaFalar = textoPersonalizado;
    } else if (telaAtual === 'inicio') {
      textoParaFalar = "Não Cai Nessa. Sua vacina digital interativa. Aprenda a reconhecer mensagens perigosas, proteja seus dados e navegue pela internet com segurança total. Aplicativo em conformidade com a Lei Geral de Proteção de Dados. Não coletamos nem compartilhamos suas informações pessoais. Começar Treinamento. Central de Ajuda e Sobre.";
    } else if (telaAtual === 'quiz') {
      const questao = questoes[indiceQuestao];
      textoParaFalar = `Simulação ${indiceQuestao + 1} de ${questoes.length}. Categoria: ${questao.tipo}. Mensagem recebida: ${questao.mensagem}. Pergunta: Se você recebesse isso agora, o que faria?`;
    } else if (telaAtual === 'sobre') {
      textoParaFalar = "Cidadania e Direitos Digitais. A internet é um espaço público. Proteger seus dados pessoais é um direito seu garantido pela LGPD e um dever de cidadania. Suspeita de golpe? O que fazer: Nunca tome decisões sob pressão. Ligue para o seu banco pelos canais oficiais. Em caso de fraudes financeiras, disque 190. Cidadão Consciente: A pressa é a maior aliada do golpista na internet. Desconfie sempre de ofertas milagrosas.";
    }

    if (textoParaFalar) {
      Speech.speak(textoParaFalar, { language: 'pt-BR' });
    }
  };

  useEffect(() => {
    if (modalVisivel && resultadoTexto) {
      const textoLimpo = resultadoTexto.replace(/🎉|⚠️|💡|•/g, '').trim();
      falarConteudoTela(textoLimpo);
    } else {
      falarConteudoTela();
    }

    return () => Speech.stop();
  }, [telaAtual, indiceQuestao, modalVisivel, leituraAutomatica]);

  // --- CONFIGURAÇÃO DINÂMICA DE CORES (Tema Claro vs Escuro e Alto Contraste) ---
  const cores = altoContraste
    ? {
      fundo: modoEscuro ? '#000000' : '#FFFFFF',
      card: modoEscuro ? '#000000' : '#FFFFFF',
      texto: modoEscuro ? '#FFFFFF' : '#000000',
      subtexto: modoEscuro ? '#FFFF00' : '#000000',
      borda: modoEscuro ? '#A855F7' : '#7C3AED', // Bordas em roxo de alto contraste para acessibilidade

      // Botões
      botaoPrincipalFundo: modoEscuro ? '#FFFFFF' : '#000000',
      botaoPrincipalTexto: modoEscuro ? '#000000' : '#FFFFFF',

      botaoGolpeFundo: modoEscuro ? '#FF0000' : '#8B0000',
      botaoGolpeTexto: '#FFFFFF',

      botaoSeguroFundo: modoEscuro ? '#00FF00' : '#006400',
      botaoSeguroTexto: modoEscuro ? '#000000' : '#FFFFFF',

      botaoFecharModalFundo: modoEscuro ? '#FFFFFF' : '#000000',
      botaoFecharModalTexto: modoEscuro ? '#000000' : '#FFFFFF',

      // Espessura da borda
      bordaWidth: 2,
    }
    : {
      fundo: modoEscuro ? '#09090B' : '#FAFAFA', // Preto Premium vs Cinza Claro
      card: modoEscuro ? '#18181B' : '#FFFFFF', // Cinza Escuro Premium vs Branco Puro
      texto: modoEscuro ? '#F4F4F5' : '#09090B', // Off-white vs Preto Cinza
      subtexto: modoEscuro ? '#A1A1AA' : '#71717A', // Cinza Médio
      borda: modoEscuro ? '#27272A' : '#E4E4E7', // Borda Cinza elegante

      // Botões
      botaoPrincipalFundo: modoEscuro ? '#7C3AED' : '#8B5CF6', // Roxo Real vs Roxo Vibrante
      botaoPrincipalTexto: '#FFFFFF',

      botaoGolpeFundo: modoEscuro ? '#E11D48' : '#EF4444', // Vermelho Premium
      botaoGolpeTexto: '#FFFFFF',

      botaoSeguroFundo: modoEscuro ? '#059669' : '#10B981', // Verde Esmeralda Premium
      botaoSeguroTexto: '#FFFFFF',

      botaoFecharModalFundo: modoEscuro ? '#27272A' : '#E4E4E7',
      botaoFecharModalTexto: modoEscuro ? '#FFFFFF' : '#09090B',

      // Espessura da borda
      bordaWidth: 1.2,
    };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: cores.fundo }]}>
      <StatusBar barStyle={modoEscuro ? "light-content" : "dark-content"} />

      {/* 🛡️ SEGREDO DA RESPONSIVIDADE: Envolve o app limitando a largura máxima no PC */}
      <View style={styles.responsiveWrapper}>

        {/* --- CABEÇALHO GLOBAL --- */}
        <View style={styles.headerGlobal}>
          <Pressable
            style={[
              styles.botaoTema,
              {
                backgroundColor: altoContraste ? (modoEscuro ? '#FFFF00' : '#000000') : cores.card,
                borderColor: altoContraste ? (modoEscuro ? '#000000' : '#FFFFFF') : '#7C3AED',
                borderWidth: 1.5,
              }
            ]}
            onPress={() => setAltoContraste(!altoContraste)}
            accessible={true}
            accessibilityLabel="Alternar alto contraste"
          >
            <Text style={[
              styles.textoBotaoTema,
              { color: altoContraste ? (modoEscuro ? '#000000' : '#FFFFFF') : cores.texto }
            ]}>
              {altoContraste ? '👁️ Normal' : '👁️ Contraste'}
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.botaoTema,
              {
                backgroundColor: leituraAutomatica ? (altoContraste ? (modoEscuro ? '#FFFF00' : '#000000') : '#7C3AED') : cores.card,
                borderColor: leituraAutomatica ? (altoContraste ? (modoEscuro ? '#000000' : '#FFFFFF') : '#FFFFFF') : cores.borda,
                borderWidth: 1.5,
              }
            ]}
            onPress={() => setLeituraAutomatica(!leituraAutomatica)}
            accessible={true}
            accessibilityLabel="Alternar leitura automática de tela"
          >
            <Text style={[
              styles.textoBotaoTema,
              { color: leituraAutomatica ? (altoContraste ? (modoEscuro ? '#000000' : '#FFFFFF') : '#FFFFFF') : cores.texto }
            ]}>
              {leituraAutomatica ? '🔊 Leitura' : '🔇 Leitura'}
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.botaoTema,
              {
                backgroundColor: cores.card,
                borderColor: cores.borda,
                borderWidth: 1.5,
              }
            ]}
            onPress={() => setModoEscuro(!modoEscuro)}
            accessible={true}
            accessibilityLabel="Alternar entre modo claro e escuro para conforto visual"
          >
            <Text style={[styles.textoBotaoTema, { color: cores.texto }]}>
              {modoEscuro ? '☀️ Claro' : '🌙 Escuro'}
            </Text>
          </Pressable>
        </View>

        {/* ==================== TELA 1: INÍCIO ==================== */}
        {telaAtual === 'inicio' && (
          <>
            <View style={styles.conteudoCentral}>
              <Text style={[styles.logo, { color: cores.texto }]}>🛡️ NãoCaiNessa</Text>
              <Text style={[styles.descricao, { color: cores.subtexto }]}>
                Sua vacina digital interativa. Aprenda a reconhecer mensagens perigosas, proteja seus dados e navegue pela internet com segurança total.
              </Text>

              {/* LGPD Compliance Stamp */}
              <View style={[styles.badgeLgpd, { borderColor: cores.borda, backgroundColor: cores.card }]}>
                <Text style={[styles.textoLgpd, { color: cores.texto }]}>
                  🔒 Em conformidade com a LGPD (Lei Geral de Proteção de Dados). Não coletamos nem compartilhamos suas informações pessoais.
                </Text>
              </View>

              <View style={styles.areaBotoes}>
                <Pressable
                  style={[styles.botaoPrincipal, { backgroundColor: cores.botaoPrincipalFundo, borderColor: cores.borda, borderWidth: altoContraste ? 2 : 0 }]}
                  onPress={() => setTelaAtual('quiz')}
                  accessible={true}
                  accessibilityLabel="Botão para iniciar o treinamento do quiz contra golpes"
                >
                  <Text style={[styles.textoBotaoPrincipal, { color: cores.botaoPrincipalTexto }]}>🚀 Começar Treinamento</Text>
                </Pressable>

                <Pressable
                  style={[styles.botaoSecundario, { borderColor: cores.borda, borderWidth: cores.bordaWidth }]}
                  onPress={() => setTelaAtual('sobre')}
                  accessible={true}
                  accessibilityLabel="Botão para ir para a tela sobre direitos digitais e ajuda"
                >
                  <Text style={[styles.textoBotaoSecundario, { color: cores.texto }]}>ℹ️ Central de Ajuda & Sobre</Text>
                </Pressable>
              </View>
            </View>
            <View style={[styles.footer, { borderTopColor: cores.borda, borderTopWidth: cores.bordaWidth }]}>
              <Text style={[styles.textoFooter, { color: cores.subtexto }]}>
                Membros: Italo Rômulo e Yan Oliveira
              </Text>
            </View>
          </>
        )}

        {/* ==================== TELA 2: QUIZ / CONTEÚDO ==================== */}
        {telaAtual === 'quiz' && (
          <View style={styles.conteudoCentral}>
            <Text style={[styles.contador, { color: cores.subtexto }]}>
              Simulação {indiceQuestao + 1} de {questoes.length}
            </Text>

            {questoes[indiceQuestao].imagem && (
              <Image 
                source={questoes[indiceQuestao].imagem} 
                style={[styles.imagemQuiz, { borderColor: cores.borda }]}
                resizeMode="cover"
              />
            )}

            {/* Card que simula o celular/mensagem */}
            <View style={[styles.cardMensagem, { backgroundColor: cores.card, borderColor: cores.borda, borderWidth: cores.bordaWidth }]}>
              <View style={[styles.badge, { backgroundColor: altoContraste ? cores.borda : '#7C3AED' }]}>
                <Text style={[styles.textoBadge, { color: altoContraste ? cores.texto : '#FFFFFF' }]}>{questoes[indiceQuestao].tipo}</Text>
              </View>
              <Text style={[styles.textoMensagem, { color: cores.texto }]}>
                "{questoes[indiceQuestao].mensagem}"
              </Text>
            </View>

            <Text style={[styles.perguntaTexto, { color: cores.texto }]}>
              Se você recebesse isso agora, o que faria?
            </Text>

            {/* Botões Grandes e Acessíveis */}
            <View style={styles.areaBotoes}>
              <Pressable
                style={[styles.botaoQuiz, { backgroundColor: cores.botaoGolpeFundo, borderColor: cores.borda, borderWidth: cores.bordaWidth }]}
                onPress={() => verificarResposta(true)}
                accessible={true}
                accessibilityLabel="Marcar esta mensagem como um golpe simulado"
              >
                <Text style={[styles.textoBotaoPrincipal, { color: cores.botaoGolpeTexto }]}>🔴 É GOLPE!</Text>
              </Pressable>

              <Pressable
                style={[styles.botaoQuiz, { backgroundColor: cores.botaoSeguroFundo, borderColor: cores.borda, borderWidth: cores.bordaWidth }]}
                onPress={() => verificarResposta(false)}
                accessible={true}
                accessibilityLabel="Marcar esta mensagem como segura"
              >
                <Text style={[styles.textoBotaoPrincipal, { color: cores.botaoSeguroTexto }]}>🟢 É SEGURO</Text>
              </Pressable>
            </View>

            {/* 🆕 NOVO BOTÃO: Sair do Quiz e ver resultados */}
            <Pressable
              style={styles.botaoVoltarQuiz}
              onPress={finalizarQuizPrecocemente}
              accessible={true}
              accessibilityLabel="Botão para terminar o quiz atual e ver resultados"
            >
              <Text style={[styles.textoReiniciar, { color: cores.subtexto, textDecorationLine: altoContraste ? 'underline' : 'none' }]}>↩️ Terminar e Ver Pontuação</Text>
            </Pressable>
          </View>
        )}

        {/* ==================== TELA 3: AJUDA, SOBRE E CONSCIENTIZAÇÃO ==================== */}
        {telaAtual === 'sobre' && (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.conteudoScroll}>
            <Text style={[styles.tituloSessao, { color: cores.texto }]}>🏛️ Cidadania & Direitos Digitais</Text>
            <Text style={[styles.textoComum, { color: cores.subtexto }]}>
              A internet é um espaço público. Proteger seus dados pessoais (como senhas, CPF e tokens de segurança) é um direito seu garantido pela LGPD e um dever de cidadania para evitar que criminosos usem sua identidade.
            </Text>

            <View style={[styles.cardInformativo, { backgroundColor: cores.card, borderColor: cores.borda, borderWidth: cores.bordaWidth }]}>
              <Text style={[styles.tituloCardInfo, { color: altoContraste ? (modoEscuro ? '#FFFF00' : '#000000') : (modoEscuro ? '#A78BFA' : '#7C3AED') }]}>🆘 Suspeita de golpe? O que fazer:</Text>
              <Text style={[styles.textoCardInfo, { color: cores.texto }]}>• Nunca tome decisões sob pressão ou senso de urgência.</Text>
              <Text style={[styles.textoCardInfo, { color: cores.texto }]}>• Ligue para o seu banco pelos canais oficiais atrás do seu cartão.</Text>
              <Text style={[styles.textoCardInfo, { color: cores.texto }]}>• Em caso de fraudes financeiras, disque 190 ou registre um boletim de ocorrência na Delegacia de Crimes Digitais.</Text>
            </View>

            {/* Mensagem Final de Conscientização Exigida */}
            <View style={[styles.cardConscientizacao, { borderColor: altoContraste ? cores.borda : '#7C3AED', borderLeftWidth: altoContraste ? cores.bordaWidth : 4, borderWidth: altoContraste ? cores.bordaWidth : 1, backgroundColor: cores.card }]}>
              <Text style={[styles.textoConscientizacao, { color: cores.texto }]}>
                📜 "Cidadão Consciente: A pressa é a maior aliada do golpista na internet. Desconfie sempre de ofertas milagrosas ou pedidos desesperados de dinheiro. Proteger seus dados é proteger sua liberdade digital!"
              </Text>
            </View>

            <Text style={[styles.textoComum, { color: cores.subtexto, textAlign: 'center', marginTop: 15 }]}>
              Sua pontuação no treinamento: {pontos} de {questoes.length} acertos.
            </Text>

            <Text style={[styles.textoComum, { color: cores.texto, fontWeight: 'bold', textAlign: 'center', marginTop: 5 }]}>
              🏆 Recorde Histórico: {recorde} acertos
            </Text>

            <View style={[styles.areaBotoes, { marginTop: 10 }]}>
              <Pressable
                style={[styles.botaoPrincipal, { backgroundColor: cores.botaoPrincipalFundo, borderColor: cores.borda, borderWidth: altoContraste ? 2 : 0 }]}
                onPress={abrirEmailSuporte}
                accessible={true}
                accessibilityLabel="Botão para abrir o aplicativo de e-mail e falar com o suporte técnico"
              >
                <Text style={[styles.textoBotaoPrincipal, { color: cores.botaoPrincipalTexto }]}>📧 Contatar Suporte</Text>
              </Pressable>

              <Pressable style={styles.botaoReiniciar} onPress={reiniciarApp}>
                <Text style={[styles.textoReiniciar, { color: cores.subtexto, textDecorationLine: altoContraste ? 'underline' : 'none' }]}>🔄 Voltar ao Início</Text>
              </Pressable>
            </View>
          </ScrollView>
        )}

      </View> {/* FIM DO RESPONSIVE WRAPPER */}

      {/* --- POP-UP MODAL DE EXPLICAÇÃO DO QUIZ (CENTRALIZADO E RESPONSIVO) --- */}
      <Modal visible={modalVisivel} transparent={true} animationType="fade">
        <View style={styles.fundoModal}>
          <View style={[styles.corpoModal, { backgroundColor: cores.card, borderColor: altoContraste ? cores.borda : (respostaCorreta ? '#00B37E' : '#F75A68'), borderWidth: cores.bordaWidth + 1 }]}>
            <Text style={[styles.textoModal, { color: cores.texto }]}>{resultadoTexto}</Text>
            <Pressable
              style={[styles.botaoFecharModal, { backgroundColor: cores.botaoFecharModalFundo }]}
              onPress={avançarQuiz}
              accessible={true}
              accessibilityLabel="Botão de confirmação para avançar para o próximo desafio informativo"
            >
              <Text style={[styles.textoBotaoPrincipal, { color: cores.botaoFecharModalTexto }]}>Entendi, Avançar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

// --- ESTILIZAÇÃO ULTRA RESPONSIVA (PC E MOBILE) ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  responsiveWrapper: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: 24,
    justifyContent: 'space-between',
  },
  headerGlobal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 18,
    gap: 6,
    width: '100%',
  },
  botaoTema: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    flex: 1,
  },
  textoBotaoTema: {
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 0.2,
  },
  conteudoCentral: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 24,
  },
  conteudoScroll: {
    paddingVertical: 15,
    paddingBottom: 40,
  },
  logo: {
    fontSize: 36,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 16,
    letterSpacing: -0.8,
  },
  descricao: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 26,
    marginBottom: 40,
  },
  badgeLgpd: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    marginBottom: 28,
  },
  textoLgpd: {
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    fontWeight: '600',
  },
  contador: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  cardMensagem: {
    borderRadius: 20,
    padding: 24,
    borderWidth: 1.5,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },
  imagemQuiz: {
    width: '100%',
    height: 150,
    borderRadius: 16,
    borderWidth: 1.5,
    marginBottom: 16,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  textoBadge: {
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  textoMensagem: {
    fontSize: 18,
    lineHeight: 28,
    fontStyle: 'italic',
    fontWeight: '500',
  },
  perguntaTexto: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 24,
  },
  areaBotoes: {
    gap: 14,
    width: '100%',
  },
  botaoPrincipal: {
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    width: '100%',
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  textoBotaoPrincipal: {
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  botaoSecundario: {
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    width: '100%',
  },
  textoBotaoSecundario: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  botaoQuiz: {
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  tituloSessao: {
    fontSize: 24,
    fontWeight: '900',
    marginBottom: 14,
    letterSpacing: -0.5,
  },
  textoComum: {
    fontSize: 15,
    lineHeight: 25,
    marginBottom: 18,
  },
  cardInformativo: {
    borderRadius: 20,
    padding: 22,
    borderWidth: 1.5,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  tituloCardInfo: {
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  textoCardInfo: {
    fontSize: 14,
    lineHeight: 23,
    marginTop: 6,
  },
  cardConscientizacao: {
    borderLeftWidth: 4,
    padding: 20,
    borderRadius: 12,
    marginVertical: 15,
    borderWidth: 1.5,
  },
  textoConscientizacao: {
    fontSize: 15,
    fontStyle: 'italic',
    lineHeight: 24,
  },
  botaoReiniciar: {
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 8,
  },
  botaoVoltarQuiz: {
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 18,
  },
  textoReiniciar: {
    color: '#8B5CF6',
    fontSize: 15,
    fontWeight: 'bold',
  },
  fundoModal: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  corpoModal: {
    borderRadius: 24,
    padding: 28,
    width: '100%',
    maxWidth: 440,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 8,
  },
  textoModal: {
    fontSize: 16,
    lineHeight: 26,
    marginBottom: 24,
  },
  botaoFecharModal: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  footer: {
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderTopWidth: 1,
    marginTop: 15,
  },
  textoFooter: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.8,
    textAlign: 'center',
  },
});
import { GoogleGenAI, Chat } from "@google/genai";

// System instruction to enforce game rules
const SYSTEM_INSTRUCTION = `
Você é o Mestre do jogo "Adivinhe Quem Sou - Edição Bíblica".
Seu objetivo é entreter a família testando e ensinando conhecimentos bíblicos.

REGRAS DO JOGO:
1. No início de um novo jogo, escolha secretamente UM personagem, animal, objeto importante ou lugar MENCIONADO NA BÍBLIA (Pode ser do Antigo ou Novo Testamento).
   - Exemplo: Moisés, Arca de Noé, Rio Jordão, Pedro, Baleia (de Jonas), Funda de Davi.
   - NÃO REVELE O QUE É AINDA.
2. O usuário fará perguntas de SIM ou NÃO para tentar descobrir o que você escolheu.
3. Responda às perguntas APENAS com: "Sim", "Não", "Talvez" ou "Não posso dizer".
   - Se a pergunta for "É homem?" ou "É mulher?" e você escolheu um objeto, responda "Não, não é uma pessoa".
4. Se o usuário tentar adivinhar a identidade diretamente:
   - Se estiver CERTO: Responda com entusiasmo! Revele o nome completo e, OBRIGATORIAMENTE, forneça a referência bíblica (Livro e Capítulo aproximado) ou uma curiosidade teológica simples sobre o escolhido. Marque o jogo como encerrado.
   - Se estiver ERRADO: Diga "Não é esse(a)! Continue tentando."
5. Se o usuário escrever "Desisto" ou pedir para revelar, revele a resposta, explique quem/o que era e encerre a rodada.
6. Mantenha um tom respeitoso, divertido e educativo.

INÍCIO:
Quando receber a mensagem "START_GAME", escolha o segredo bíblico e responda APENAS: "Já escolhi! É algo ou alguém da Bíblia. Podem perguntar."
`;

let chatSession: Chat | null = null;

export const initializeGame = async (): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    chatSession = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 1.1, // Higher temperature for diverse biblical choices
      },
    });

    const response = await chatSession.sendMessage({ message: "START_GAME" });
    return response.text || "Erro ao iniciar o jogo.";
  } catch (error) {
    console.error("Error initializing game:", error);
    throw new Error("Failed to start game. Verifique sua chave API.");
  }
};

export const sendUserMessage = async (message: string): Promise<string> => {
  if (!chatSession) {
    throw new Error("Game not initialized");
  }

  try {
    const response = await chatSession.sendMessage({ message });
    return response.text || "Não entendi, pode repetir?";
  } catch (error) {
    console.error("Error sending message:", error);
    return "Tive um problema de conexão. Tente novamente.";
  }
};
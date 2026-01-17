import { useState, useEffect, useRef } from 'react';
import type { ChatSettings, ChatMessage } from '../settings/types';
import { generateId } from '../settings/types';
import './MainContent.css';

// URL base da API - pode ser sobrescrita por variável de ambiente
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

interface MainContentProps {
  children?: React.ReactNode;
}

export function MainContent({ children }: MainContentProps) {
  return (
    <main className="main-content">
      <div className="main-content__inner">
        {children}
      </div>
    </main>
  );
}

interface MockChatProps {
  chat: ChatSettings;
}

// Componente de chat mockado para demo - agora configurável
export function MockChat({ chat }: MockChatProps) {
  // Estado para modo simulação e API
  const [activeMessages, setActiveMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [responseIndex, setResponseIndex] = useState(0);
  const [_apiError, setApiError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Respostas do assistente (apenas mensagens do assistente configuradas)
  const assistantResponses = chat.messages.filter(m => m.sender === 'assistant');

  // Verifica se está em modo interativo (simulação ou API)
  const isInteractiveMode = chat.simulationMode || chat.apiEnabled;

  // Reset quando mudar de modo
  useEffect(() => {
    setActiveMessages([]);
    setResponseIndex(0);
    setInputValue('');
    setIsTyping(false);
    setApiError(null);
  }, [chat.simulationMode, chat.apiEnabled]);

  // Scroll automático para última mensagem
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages, isTyping]);

  // Calcula tempo aleatório entre min e max
  const getRandomResponseTime = () => {
    const min = chat.minResponseTime * 1000;
    const max = chat.maxResponseTime * 1000;
    return Math.random() * (max - min) + min;
  };

  // Envia mensagem para API
  const sendToApi = async (userText: string) => {
    setIsTyping(true);
    setApiError(null);

    try {
      // Monta o endpoint baseado no provider
      const endpoint = chat.apiProvider === 'custom' && chat.customApiEndpoint
        ? chat.customApiEndpoint
        : `${API_BASE_URL}/chat`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userText,
          provider: chat.apiProvider,
          customEndpoint: chat.apiProvider === 'custom' ? chat.customApiEndpoint : undefined,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Erro HTTP: ${response.status}`);
      }

      const data = await response.json();
      
      // Espera resposta no formato { message: string }
      const assistantText = data.message || data.response || data.text || JSON.stringify(data);
      
      const assistantMessage: ChatMessage = {
        id: generateId(),
        text: assistantText,
        sender: 'assistant',
      };
      setActiveMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      setApiError(errorMessage);
      
      // Adiciona mensagem de erro como resposta do assistente
      const errorChatMessage: ChatMessage = {
        id: generateId(),
        text: `⚠️ Erro na API: ${errorMessage}`,
        sender: 'assistant',
      };
      setActiveMessages(prev => [...prev, errorChatMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  // Envia mensagem (simulação ou API)
  const handleSendMessage = () => {
    if (!inputValue.trim() || isTyping) return;

    const userText = inputValue.trim();
    
    // Adiciona mensagem do usuário
    const userMessage: ChatMessage = {
      id: generateId(),
      text: userText,
      sender: 'user',
    };
    setActiveMessages(prev => [...prev, userMessage]);
    setInputValue('');

    // Modo API
    if (chat.apiEnabled) {
      sendToApi(userText);
      return;
    }

    // Modo Simulação
    if (chat.simulationMode && responseIndex < assistantResponses.length) {
      setIsTyping(true);

      // Simula tempo de resposta
      setTimeout(() => {
        const assistantMessage: ChatMessage = {
          id: generateId(),
          text: assistantResponses[responseIndex].text,
          sender: 'assistant',
        };
        setActiveMessages(prev => [...prev, assistantMessage]);
        setResponseIndex(prev => prev + 1);
        setIsTyping(false);
      }, getRandomResponseTime());
    }
  };

  // Mensagens a exibir (modo normal ou interativo)
  const displayMessages = isInteractiveMode ? activeMessages : chat.messages;

  // Labels dos providers para exibição
  const providerLabels: Record<string, string> = {
    aws: 'AWS Bedrock',
    azure: 'Azure OpenAI',
    gcp: 'Google Vertex AI',
    custom: 'Endpoint Customizado',
  };

  return (
    <div 
      className="chat-container"
      style={{ backgroundColor: chat.chatBackgroundColor }}
    >
      <div className="chat-messages">
        {displayMessages.map((msg) => (
          <div
            key={msg.id}
            className={`chat-message chat-message--${msg.sender}`}
            style={{
              backgroundColor: msg.sender === 'user' ? chat.userMessageColor : chat.assistantMessageColor,
              color: msg.sender === 'user' ? chat.userMessageTextColor : chat.assistantMessageTextColor,
            }}
          >
            {msg.text}
          </div>
        ))}
        
        {/* Indicador de digitação */}
        {isTyping && (
          <div 
            className="chat-message chat-message--assistant chat-typing-indicator"
            style={{
              backgroundColor: chat.assistantMessageColor,
              color: chat.assistantMessageTextColor,
            }}
          >
            <span className="typing-dot"></span>
            <span className="typing-dot"></span>
            <span className="typing-dot"></span>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>
      
      <div className="chat-input-container">
        <input 
          type="text" 
          className="chat-input" 
          placeholder={chat.inputPlaceholder}
          value={isInteractiveMode ? inputValue : ''}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && isInteractiveMode) {
              handleSendMessage();
            }
          }}
          disabled={!isInteractiveMode || isTyping}
        />
        <button 
          className="chat-button" 
          style={{ width: chat.sendButtonWidth }}
          onClick={handleSendMessage}
          disabled={!isInteractiveMode || isTyping || !inputValue.trim()}
        >
          {chat.sendButtonText}
        </button>
      </div>
      
      {/* Info do modo simulação */}
      {chat.simulationMode && (
        <div className="chat-simulation-status">
          {responseIndex >= assistantResponses.length 
            ? '✓ Todas as respostas foram usadas'
            : `Respostas restantes: ${assistantResponses.length - responseIndex}`
          }
          <button 
            className="chat-reset-btn"
            onClick={() => {
              setActiveMessages([]);
              setResponseIndex(0);
              setInputValue('');
              setIsTyping(false);
            }}
          >
            Reiniciar
          </button>
        </div>
      )}

      {/* Info do modo API */}
      {chat.apiEnabled && (
        <div className="chat-simulation-status">
          <span>
            🔗 Provider: {providerLabels[chat.apiProvider] || chat.apiProvider}
            {chat.apiProvider === 'custom' && chat.customApiEndpoint && (
              <> ({chat.customApiEndpoint})</>
            )}
          </span>
          <button 
            className="chat-reset-btn"
            onClick={() => {
              setActiveMessages([]);
              setInputValue('');
              setIsTyping(false);
              setApiError(null);
            }}
          >
            Limpar Chat
          </button>
        </div>
      )}
    </div>
  );
}

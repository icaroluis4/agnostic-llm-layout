import type { ChatSettings, ChatMessage, LLMProvider } from '../settings/types';
import { generateId } from '../settings/types';
import { ColorInput } from './ColorInput';
import './ChatSettingsPanel.css';

interface ChatSettingsPanelProps {
  chat: ChatSettings;
  onChange: (chat: ChatSettings) => void;
}

export function ChatSettingsPanel({ chat, onChange }: ChatSettingsPanelProps) {
  // Filtra mensagens por sender
  const userMessages = chat.messages.filter(m => m.sender === 'user');
  const assistantMessages = chat.messages.filter(m => m.sender === 'assistant');

  // Adiciona nova mensagem
  const addMessage = (sender: 'user' | 'assistant') => {
    const newMessage: ChatMessage = {
      id: generateId(),
      text: sender === 'user' ? 'Nova mensagem do usuário' : 'Nova resposta do assistente',
      sender,
    };
    onChange({
      ...chat,
      messages: [...chat.messages, newMessage],
    });
  };

  // Atualiza texto de uma mensagem
  const updateMessage = (id: string, text: string) => {
    onChange({
      ...chat,
      messages: chat.messages.map(m => m.id === id ? { ...m, text } : m),
    });
  };

  // Remove uma mensagem
  const deleteMessage = (id: string) => {
    onChange({
      ...chat,
      messages: chat.messages.filter(m => m.id !== id),
    });
  };

  // Atualiza propriedade simples do chat
  const updateChatProp = <K extends keyof ChatSettings>(key: K, value: ChatSettings[K]) => {
    onChange({ ...chat, [key]: value });
  };

  return (
    <div className="chat-settings">
      {/* Mensagens do Usuário */}
      <div className="chat-settings__messages-section">
        <div className="chat-settings__messages-header">
          <span className="chat-settings__messages-title">Mensagens do Usuário</span>
          <button 
            className="chat-settings__add-btn"
            onClick={() => addMessage('user')}
          >
            + Adicionar
          </button>
        </div>
        {userMessages.length === 0 ? (
          <div className="chat-settings__empty">Nenhuma mensagem do usuário</div>
        ) : (
          userMessages.map(msg => (
            <div key={msg.id} className="chat-settings__message-item">
              <textarea
                className="chat-settings__message-input"
                value={msg.text}
                onChange={(e) => updateMessage(msg.id, e.target.value)}
              />
              <button 
                className="chat-settings__delete-btn"
                onClick={() => deleteMessage(msg.id)}
                title="Remover mensagem"
              >
                ✕
              </button>
            </div>
          ))
        )}
      </div>

      {/* Mensagens do Assistente */}
      <div className="chat-settings__messages-section">
        <div className="chat-settings__messages-header">
          <span className="chat-settings__messages-title">Mensagens do Assistente</span>
          <button 
            className="chat-settings__add-btn"
            onClick={() => addMessage('assistant')}
          >
            + Adicionar
          </button>
        </div>
        {assistantMessages.length === 0 ? (
          <div className="chat-settings__empty">Nenhuma mensagem do assistente</div>
        ) : (
          assistantMessages.map(msg => (
            <div key={msg.id} className="chat-settings__message-item">
              <textarea
                className="chat-settings__message-input"
                value={msg.text}
                onChange={(e) => updateMessage(msg.id, e.target.value)}
              />
              <button 
                className="chat-settings__delete-btn"
                onClick={() => deleteMessage(msg.id)}
                title="Remover mensagem"
              >
                ✕
              </button>
            </div>
          ))
        )}
      </div>

      {/* Input e Botão */}
      <div className="settings-field">
        <label className="settings-field__label">Placeholder do input</label>
        <input
          type="text"
          className="settings-field__input"
          value={chat.inputPlaceholder}
          onChange={(e) => updateChatProp('inputPlaceholder', e.target.value)}
        />
      </div>

      <div className="settings-field">
        <label className="settings-field__label">Texto do botão enviar</label>
        <input
          type="text"
          className="settings-field__input"
          value={chat.sendButtonText}
          onChange={(e) => updateChatProp('sendButtonText', e.target.value)}
        />
      </div>

      <div className="settings-field">
        <label className="settings-field__label">
          Largura do botão: {chat.sendButtonWidth}px
        </label>
        <input
          type="range"
          className="settings-field__range"
          min="60"
          max="200"
          step="10"
          value={chat.sendButtonWidth}
          onChange={(e) => updateChatProp('sendButtonWidth', Number(e.target.value))}
        />
      </div>

      {/* Cores do Chat */}
      <div className="settings-field">
        <label className="settings-field__label">Cor de fundo do chat</label>
        <ColorInput
          value={chat.chatBackgroundColor}
          onChange={(value) => updateChatProp('chatBackgroundColor', value)}
        />
      </div>

      <div className="settings-field">
        <label className="settings-field__label">Cor do balão do usuário</label>
        <ColorInput
          value={chat.userMessageColor}
          onChange={(value) => updateChatProp('userMessageColor', value)}
        />
      </div>

      <div className="settings-field">
        <label className="settings-field__label">Cor do texto do usuário</label>
        <ColorInput
          value={chat.userMessageTextColor}
          onChange={(value) => updateChatProp('userMessageTextColor', value)}
        />
      </div>

      <div className="settings-field">
        <label className="settings-field__label">Cor do balão do assistente</label>
        <ColorInput
          value={chat.assistantMessageColor}
          onChange={(value) => updateChatProp('assistantMessageColor', value)}
        />
      </div>

      <div className="settings-field">
        <label className="settings-field__label">Cor do texto do assistente</label>
        <ColorInput
          value={chat.assistantMessageTextColor}
          onChange={(value) => updateChatProp('assistantMessageTextColor', value)}
        />
      </div>

      {/* Modo Simulação */}
      <div className="chat-settings__simulation-section">
        <div className="settings-field settings-field--checkbox">
          <input
            type="checkbox"
            id="simulationMode"
            className="settings-field__checkbox"
            checked={chat.simulationMode}
            onChange={(e) => {
              updateChatProp('simulationMode', e.target.checked);
              // Desativa modo API se ativar simulação
              if (e.target.checked && chat.apiEnabled) {
                updateChatProp('apiEnabled', false);
              }
            }}
            disabled={chat.apiEnabled}
          />
          <label htmlFor="simulationMode" className="settings-field__label">
            Modo Conversa Simulada
          </label>
        </div>
        
        {chat.simulationMode && (
          <div className="chat-settings__simulation-info">
            <p className="chat-settings__simulation-description">
              No modo simulado, o chat inicia vazio. As mensagens do assistente configuradas 
              acima serão usadas como respostas sequenciais, independente do que o usuário digitar.
            </p>
            
            <div className="chat-settings__time-range">
              <div className="settings-field">
                <label className="settings-field__label">
                  Tempo mínimo de resposta: {chat.minResponseTime}s
                </label>
                <input
                  type="range"
                  className="settings-field__range"
                  min="0"
                  max="10"
                  step="0.5"
                  value={chat.minResponseTime}
                  onChange={(e) => {
                    const min = Number(e.target.value);
                    updateChatProp('minResponseTime', min);
                    if (min > chat.maxResponseTime) {
                      updateChatProp('maxResponseTime', min);
                    }
                  }}
                />
              </div>
              
              <div className="settings-field">
                <label className="settings-field__label">
                  Tempo máximo de resposta: {chat.maxResponseTime}s
                </label>
                <input
                  type="range"
                  className="settings-field__range"
                  min="0"
                  max="10"
                  step="0.5"
                  value={chat.maxResponseTime}
                  onChange={(e) => {
                    const max = Number(e.target.value);
                    updateChatProp('maxResponseTime', max);
                    if (max < chat.minResponseTime) {
                      updateChatProp('minResponseTime', max);
                    }
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modo API */}
      <div className="chat-settings__api-section">
        <div className="settings-field settings-field--checkbox">
          <input
            type="checkbox"
            id="apiEnabled"
            className="settings-field__checkbox"
            checked={chat.apiEnabled}
            onChange={(e) => {
              updateChatProp('apiEnabled', e.target.checked);
              // Desativa modo simulação se ativar API
              if (e.target.checked && chat.simulationMode) {
                updateChatProp('simulationMode', false);
              }
            }}
            disabled={chat.simulationMode}
          />
          <label htmlFor="apiEnabled" className="settings-field__label">
            Modo API (LLM)
          </label>
        </div>
        
        {chat.apiEnabled && (
          <div className="chat-settings__api-info">
            <p className="chat-settings__api-description">
              No modo API, as mensagens serão enviadas para o provedor de LLM selecionado.
              As credenciais são configuradas via variáveis de ambiente no servidor.
            </p>
            
            <div className="settings-field">
              <label className="settings-field__label">Provedor de LLM</label>
              <select
                className="settings-field__select"
                value={chat.apiProvider}
                onChange={(e) => updateChatProp('apiProvider', e.target.value as LLMProvider)}
              >
                <option value="aws">AWS Bedrock (Claude)</option>
                <option value="azure">Azure OpenAI</option>
                <option value="gcp">Google Vertex AI (Gemini)</option>
                <option value="custom">Endpoint Customizado</option>
              </select>
            </div>

            {chat.apiProvider === 'custom' && (
              <div className="settings-field">
                <label className="settings-field__label">URL do Endpoint Customizado</label>
                <input
                  type="text"
                  className="settings-field__input"
                  value={chat.customApiEndpoint}
                  onChange={(e) => updateChatProp('customApiEndpoint', e.target.value)}
                  placeholder="https://api.exemplo.com/chat"
                />
              </div>
            )}

            <div className="chat-settings__provider-info">
              {chat.apiProvider === 'aws' && (
                <p className="chat-settings__env-hint">
                  🔐 Configure no servidor: <code>AWS_ACCESS_KEY_ID</code>, <code>AWS_SECRET_ACCESS_KEY</code>, <code>AWS_REGION</code>
                </p>
              )}
              {chat.apiProvider === 'azure' && (
                <p className="chat-settings__env-hint">
                  🔐 Configure no servidor: <code>AZURE_OPENAI_API_KEY</code>, <code>AZURE_OPENAI_ENDPOINT</code>, <code>AZURE_OPENAI_DEPLOYMENT</code>
                </p>
              )}
              {chat.apiProvider === 'gcp' && (
                <p className="chat-settings__env-hint">
                  🔐 Configure no servidor: <code>GOOGLE_APPLICATION_CREDENTIALS</code>, <code>GCP_PROJECT_ID</code>, <code>GCP_LOCATION</code>
                </p>
              )}
              {chat.apiProvider === 'custom' && (
                <p className="chat-settings__env-hint">
                  🔐 Opcional: <code>CUSTOM_LLM_API_KEY</code> para autenticação Bearer
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

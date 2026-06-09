'use client';

import { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Minimize2, Maximize2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChatMessage } from '@/lib/types';
import remerasData from '@/data/remeras.json';
import { Remera } from '@/lib/types';

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load messages from localStorage on mount
  useEffect(() => {
    const savedMessages = localStorage.getItem('chatMessages');
    if (savedMessages) {
      setMessages(JSON.parse(savedMessages));
    }
  }, []);

  // Save messages to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('chatMessages', JSON.stringify(messages));
  }, [messages]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = () => {
    if (!inputValue.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      text: inputValue,
      isUser: true,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');

    // Simulate automatic response after 1 second
    setTimeout(() => {
      const autoResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        text: generateAutoResponse(inputValue),
        isUser: false,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, autoResponse]);
    }, 1000);
  };

  const generateAutoResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();
    const remeras = remerasData as Remera[];
    
    // Buscar si el usuario menciona una camiseta específica (búsqueda más flexible)
    const mentionedRemera = remeras.find(r => {
      const tituloLower = r.titulo.toLowerCase();
      const categoriaLower = r.categoria.toLowerCase();
      // Búsqueda exacta o parcial
      return lowerMessage.includes(tituloLower) || 
             tituloLower.includes(lowerMessage) ||
             lowerMessage.includes(categoriaLower) ||
             categoriaLower.includes(lowerMessage);
    });
    
    // Preguntas sobre precio
    if (lowerMessage.includes('precio') || lowerMessage.includes('cuánto') || lowerMessage.includes('cuanto') || lowerMessage.includes('vale') || lowerMessage.includes('costa') || lowerMessage.includes('cuesta')) {
      if (mentionedRemera) {
        return `El precio de la ${mentionedRemera.titulo} es $${mentionedRemera.precio.toLocaleString()}. ¡Puedes comprarla en el link de Marketplace!`;
      }
      return `¿Sobre qué camiseta te gustaría saber el precio? Tenemos: ${remeras.map(r => r.titulo).join(', ')}.`;
    }
    
    // Preguntas sobre stock/talle
    if (lowerMessage.includes('stock') || lowerMessage.includes('disponible') || lowerMessage.includes('hay') || lowerMessage.includes('talle') || lowerMessage.includes('tamaño') || lowerMessage.includes('qué talles') || lowerMessage.includes('cuales talles')) {
      if (mentionedRemera) {
        const talles = mentionedRemera.talles.join(', ');
        return `La ${mentionedRemera.titulo} está disponible en talles: ${talles}. Si el talle figura en la lista, significa que hay stock disponible. ¡Puedes comprarla en el link de Marketplace!`;
      }
      return `¿Sobre qué camiseta te gustaría saber el stock o talles disponibles? Tenemos: ${remeras.map(r => r.titulo).join(', ')}.`;
    }
    
    // Preguntas generales sobre qué camisetas hay
    if (lowerMessage.includes('qué') || lowerMessage.includes('cuáles') || lowerMessage.includes('tienen') || lowerMessage.includes('catálogo') || lowerMessage.includes('listado') || lowerMessage.includes('camisetas')) {
      const lista = remeras.map(r => `${r.titulo} ($${r.precio.toLocaleString()})`).join(', ');
      return `Tenemos las siguientes camisetas: ${lista}. ¿Te interesa alguna en particular?`;
    }
    
    // Si el usuario menciona una camiseta sin pregunta específica
    if (mentionedRemera) {
      const talles = mentionedRemera.talles.join(', ');
      return `La ${mentionedRemera.titulo} cuesta $${mentionedRemera.precio.toLocaleString()} y está disponible en talles: ${talles}. ¿Te gustaría saber algo más?`;
    }
    
    return '¡Hola! Soy el asistente de Camisetas Evol. Puedo ayudarte con información sobre precio, stock y talles de nuestras camisetas. Puedo informarte sobre: ' + remeras.map(r => r.titulo).join(', ') + '. ¿Sobre qué camiseta te gustaría consultar?';
  };

  const clearChat = () => {
    setMessages([]);
    localStorage.removeItem('chatMessages');
  };

  return (
    <>
      {/* Floating button */}
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-4 right-4 md:bottom-6 md:right-6 w-12 h-12 md:w-14 md:h-14 rounded-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 shadow-lg z-50"
          size="icon"
        >
          <MessageCircle className="h-5 w-5 md:h-6 md:w-6" />
        </Button>
      )}

      {/* Chat window */}
      {isOpen && (
        <div
          className={`fixed bottom-4 right-4 md:bottom-6 md:right-6 w-[calc(100%-2rem)] md:w-96 bg-white rounded-2xl shadow-2xl z-50 border-2 border-green-200 transition-all ${
            isMinimized ? 'h-14' : 'h-[500px]'
          }`}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-green-600 to-blue-600 text-white p-4 rounded-t-2xl flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              <span className="font-semibold">Camisetas Evol - Consultas</span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMinimized(!isMinimized)}
                className="text-white hover:bg-white/20"
              >
                {isMinimized ? (
                  <Maximize2 className="h-4 w-4" />
                ) : (
                  <Minimize2 className="h-4 w-4" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                className="text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {!isMinimized && (
            <>
              {/* Messages */}
              <div className="h-[380px] overflow-y-auto p-4 space-y-4">
                {messages.length === 0 && (
                  <div className="text-center text-gray-500 py-8">
                    <MessageCircle className="h-12 w-12 mx-auto mb-2 text-green-300" />
                    <p>¡Hola! ¿Tienes consultas sobre stock o talles?</p>
                  </div>
                )}
                
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] p-3 rounded-2xl ${
                        message.isUser
                          ? 'bg-gradient-to-r from-green-600 to-blue-600 text-white'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      <p className="text-sm">{message.text}</p>
                      <p className="text-xs mt-1 opacity-70">
                        {new Date(message.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-4 border-t">
                <div className="flex gap-2">
                  <Input
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                    placeholder="Escribe tu consulta..."
                    className="flex-1"
                  />
                  <Button
                    onClick={sendMessage}
                    size="icon"
                    className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
                {messages.length > 0 && (
                  <button
                    onClick={clearChat}
                    className="text-xs text-gray-500 hover:text-gray-700 mt-2"
                  >
                    Limpiar chat
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}

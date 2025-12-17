import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MessageList } from './components/MessageList';
import { ChatInput } from './components/ChatInput';
import { Sidebar } from './components/Sidebar';
import { generateResponse } from './services/geminiService';
import { Message, ChatHistoryItem } from './types';
import { Terminal, Cpu, Menu } from 'lucide-react';

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [history, setHistory] = useState<ChatHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState<string>(Date.now().toString());

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load history from local storage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('omega_chat_history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // Save history whenever it changes
  useEffect(() => {
    localStorage.setItem('omega_chat_history', JSON.stringify(history));
  }, [history]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = useCallback(async (content: string, attachments: File[]) => {
    if (!content.trim() && attachments.length === 0) return;

    const newUserMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      attachments: attachments.map(file => ({
        name: file.name,
        type: file.type,
        url: URL.createObjectURL(file), // Create temporary URL for preview
        file: file
      })),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, newUserMessage]);
    setIsLoading(true);

    try {
      // Prepare context from previous messages for memory
      const contextMessages = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.content }] // Simplified for context, full logic in service
      }));

      const responseText = await generateResponse(content, attachments, contextMessages);

      const newAiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: responseText,
        timestamp: new Date()
      };

      setMessages(prev => {
        const updated = [...prev, newAiMessage];
        // Update history for the current session
        setHistory(prevHistory => {
          const sessionIndex = prevHistory.findIndex(h => h.id === currentSessionId);
          const preview = content.slice(0, 30) + (content.length > 30 ? '...' : '');
          if (sessionIndex >= 0) {
            const newHist = [...prevHistory];
            newHist[sessionIndex] = { ...newHist[sessionIndex], messages: updated, lastMessage: preview };
            return newHist;
          } else {
            return [{ id: currentSessionId, title: preview || 'New Chat', messages: updated, date: new Date().toISOString(), lastMessage: preview }, ...prevHistory];
          }
        });
        return updated;
      });

    } catch (error) {
      console.error("Error generating response:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: "Error: Failed to connect to Omega services. Please check your API key configuration.",
        isError: true,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [messages, currentSessionId]);

  const startNewChat = () => {
    setCurrentSessionId(Date.now().toString());
    setMessages([]);
    setIsSidebarOpen(false); // Close sidebar on mobile when starting new chat
  };

  const loadSession = (session: ChatHistoryItem) => {
    setCurrentSessionId(session.id);
    setMessages(session.messages);
    setIsSidebarOpen(false);
  };

  const deleteSession = (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setHistory(prev => prev.filter(h => h.id !== sessionId));
    if (currentSessionId === sessionId) {
      startNewChat();
    }
  };

  return (
    <div className="flex h-screen bg-gray-950 text-gray-200 font-sans overflow-hidden">
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed md:relative z-30 w-72 h-full bg-gray-900 border-r border-gray-800 transform transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <Sidebar 
          history={history} 
          onNewChat={startNewChat} 
          onLoadSession={loadSession}
          onDeleteSession={deleteSession}
          currentSessionId={currentSessionId}
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full w-full relative">
        {/* Header */}
        <header className="h-16 border-b border-gray-800 bg-gray-900/50 backdrop-blur flex items-center justify-between px-6 z-10">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="md:hidden p-2 text-gray-400 hover:text-white"
            >
              <Menu size={24} />
            </button>
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-omega-600 to-omega-800 flex items-center justify-center shadow-lg shadow-omega-900/50">
              <Cpu className="text-white" size={20} />
            </div>
            <div>
              <h1 className="font-bold text-lg text-white tracking-tight">OMEGA <span className="text-omega-500 text-xs uppercase tracking-widest font-mono">v13.5.7</span></h1>
              <p className="text-xs text-gray-400 font-mono">Neural Coding Interface</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-omega-500 animate-pulse"></div>
            <span className="text-xs font-mono text-omega-500">SYSTEM ONLINE</span>
          </div>
        </header>

        {/* Messages Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 scroll-smooth">
          <div className="max-w-4xl mx-auto space-y-6 pb-4">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center min-h-[50vh] text-center text-gray-500">
                <Terminal size={64} className="mb-6 text-gray-700" />
                <h2 className="text-2xl font-bold text-gray-300 mb-2">Awaiting Input</h2>
                <p className="max-w-md">Omega is ready. Upload images, files, or use voice commands to begin coding.</p>
              </div>
            ) : (
              <MessageList messages={messages} />
            )}
            {isLoading && (
              <div className="flex items-center gap-2 text-omega-500 font-mono text-sm animate-pulse">
                <div className="w-2 h-2 bg-omega-500 rounded-full"></div>
                <div className="w-2 h-2 bg-omega-500 rounded-full animation-delay-200"></div>
                <div className="w-2 h-2 bg-omega-500 rounded-full animation-delay-400"></div>
                PROCESSING
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </main>

        {/* Input Area */}
        <footer className="p-4 md:p-6 bg-gray-950 border-t border-gray-800">
          <div className="max-w-4xl mx-auto">
            <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
          </div>
        </footer>
      </div>
    </div>
  );
}
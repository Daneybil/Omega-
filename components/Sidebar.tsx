import React from 'react';
import { MessageSquare, Plus, Trash2, Clock } from 'lucide-react';
import { ChatHistoryItem } from '../types';

interface SidebarProps {
  history: ChatHistoryItem[];
  onNewChat: () => void;
  onLoadSession: (session: ChatHistoryItem) => void;
  onDeleteSession: (sessionId: string, e: React.MouseEvent) => void;
  currentSessionId: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  history, 
  onNewChat, 
  onLoadSession, 
  onDeleteSession,
  currentSessionId 
}) => {
  return (
    <div className="flex flex-col h-full text-gray-300">
      <div className="p-4">
        <button
          onClick={onNewChat}
          className="w-full flex items-center justify-center gap-2 bg-omega-600 hover:bg-omega-500 text-white py-3 px-4 rounded-lg transition-colors font-medium shadow-lg shadow-omega-900/20"
        >
          <Plus size={20} />
          <span>New Chat</span>
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto px-2">
        <div className="mb-2 px-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
          History
        </div>
        
        <div className="space-y-1">
          {history.length === 0 && (
            <div className="text-center py-8 text-gray-600 text-sm italic">
              No history yet.
            </div>
          )}
          
          {history.map((session) => (
            <div
              key={session.id}
              onClick={() => onLoadSession(session)}
              className={`
                group flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all duration-200
                ${currentSessionId === session.id 
                  ? 'bg-gray-800 text-white border-l-2 border-omega-500' 
                  : 'hover:bg-gray-800/50 text-gray-400 hover:text-gray-200 border-l-2 border-transparent'}
              `}
            >
              <MessageSquare size={16} className="shrink-0" />
              <div className="flex-1 overflow-hidden">
                <h3 className="truncate text-sm font-medium" title={session.title}>
                  {session.title || 'Untitled Chat'}
                </h3>
                <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                  <Clock size={10} />
                  {new Date(session.date).toLocaleDateString()}
                </p>
              </div>
              <button
                onClick={(e) => onDeleteSession(session.id, e)}
                className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-500/20 hover:text-red-400 rounded transition-all"
                title="Delete chat"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>
      
      <div className="p-4 border-t border-gray-800 text-xs text-center text-gray-600 font-mono">
        OMEGA SYSTEM V13.5.7
      </div>
    </div>
  );
};
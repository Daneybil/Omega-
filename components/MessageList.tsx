import React from 'react';
import { Message } from '../types';
import { CodeBlock } from './CodeBlock';
import { Bot, User, FileText, Image as ImageIcon } from 'lucide-react';

interface MessageListProps {
  messages: Message[];
}

export const MessageList: React.FC<MessageListProps> = ({ messages }) => {
  return (
    <div className="space-y-6">
      {messages.map((message) => (
        <div 
          key={message.id} 
          className={`flex gap-4 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
        >
          {/* Avatar for AI */}
          {message.role === 'model' && (
            <div className="w-8 h-8 rounded bg-omega-700 flex items-center justify-center shrink-0 mt-1">
              <Bot size={18} className="text-white" />
            </div>
          )}

          <div className={`max-w-[85%] md:max-w-[75%] ${message.role === 'user' ? 'order-1' : 'order-2'}`}>
            <div className={`
              rounded-2xl p-4 shadow-sm
              ${message.role === 'user' 
                ? 'bg-gradient-to-br from-omega-700 to-omega-900 text-white rounded-tr-sm border border-omega-700/50' 
                : 'bg-gray-900 text-gray-200 rounded-tl-sm border border-gray-800'}
              ${message.isError ? 'border-red-500 bg-red-900/10 text-red-200' : ''}
            `}>
              
              {/* Attachments */}
              {message.attachments && message.attachments.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {message.attachments.map((file, idx) => (
                    <div key={idx} className="bg-black/20 rounded-lg overflow-hidden border border-white/10 group relative max-w-[200px]">
                      {file.type.startsWith('image/') ? (
                        <img 
                          src={file.url} 
                          alt={file.name} 
                          className="w-full h-32 object-cover" 
                        />
                      ) : (
                        <div className="w-full h-16 flex items-center justify-center bg-gray-800">
                           <FileText className="text-gray-400" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                         <span className="text-xs text-white truncate w-full">{file.name}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Text Content */}
              <div className="text-sm md:text-base leading-relaxed">
                <CodeBlock content={message.content} />
              </div>

              {/* Timestamp */}
              <div className={`text-[10px] mt-2 opacity-50 ${message.role === 'user' ? 'text-right' : 'text-left'}`}>
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>

          {/* Avatar for User */}
          {message.role === 'user' && (
             <div className="w-8 h-8 rounded bg-gray-700 flex items-center justify-center shrink-0 mt-1 order-2">
               <User size={18} className="text-gray-300" />
             </div>
          )}
        </div>
      ))}
    </div>
  );
};
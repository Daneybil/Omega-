import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, Image as ImageIcon, Paperclip, X, MicOff } from 'lucide-react';

interface ChatInputProps {
  onSendMessage: (content: string, attachments: File[]) => void;
  isLoading: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading }) => {
  const [content, setContent] = useState('');
  const [attachments, setAttachments] = useState<File[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [content]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setAttachments(prev => [...prev, ...Array.from(e.target.files || [])]);
    }
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const audioFile = new File([audioBlob], `voice-note-${Date.now()}.wav`, { type: 'audio/wav' });
        setAttachments(prev => [...prev, audioFile]);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Microphone access denied or not available.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isLoading || (!content.trim() && attachments.length === 0)) return;
    
    onSendMessage(content, attachments);
    setContent('');
    setAttachments([]);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files) {
      setAttachments(prev => [...prev, ...Array.from(e.dataTransfer.files)]);
    }
  };

  return (
    <div 
      className={`
        relative rounded-xl border transition-all duration-200
        ${isDragOver ? 'border-omega-500 bg-omega-500/10' : 'border-gray-700 bg-gray-900'}
        focus-within:border-omega-600 focus-within:ring-1 focus-within:ring-omega-900
      `}
      onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop}
    >
      {/* Attachments Preview */}
      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-2 p-3 border-b border-gray-800">
          {attachments.map((file, index) => (
            <div key={index} className="relative group bg-gray-800 rounded-md p-2 pr-6 flex items-center gap-2 border border-gray-700">
              {file.type.startsWith('image/') ? (
                <ImageIcon size={14} className="text-purple-400" />
              ) : file.type.startsWith('audio/') ? (
                 <Mic size={14} className="text-green-400" />
              ) : (
                <Paperclip size={14} className="text-blue-400" />
              )}
              <span className="text-xs text-gray-300 max-w-[100px] truncate">{file.name}</span>
              <button 
                onClick={() => removeAttachment(index)}
                className="absolute right-1 top-1/2 -translate-y-1/2 p-0.5 hover:bg-red-500/20 text-gray-500 hover:text-red-400 rounded-full"
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="p-3 flex items-end gap-2">
        {/* Tools */}
        <div className="flex gap-1 pb-2">
          <button 
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-2 text-gray-400 hover:text-omega-400 hover:bg-gray-800 rounded-lg transition-colors"
            title="Upload File"
          >
            <Paperclip size={20} />
          </button>
          
          <button 
            type="button"
            onMouseDown={startRecording}
            onMouseUp={stopRecording}
            onMouseLeave={stopRecording}
            className={`p-2 rounded-lg transition-all duration-200 ${isRecording ? 'text-red-500 bg-red-500/10 animate-pulse' : 'text-gray-400 hover:text-omega-400 hover:bg-gray-800'}`}
            title="Hold to Record"
          >
             {isRecording ? <MicOff size={20} /> : <Mic size={20} />}
          </button>

          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileSelect}
            className="hidden"
            multiple 
          />
        </div>

        {/* Text Area */}
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Enter instructions, code, or drag files..."
          className="flex-1 bg-transparent text-gray-100 placeholder-gray-500 resize-none py-2 px-1 focus:outline-none max-h-[200px] overflow-y-auto"
          rows={1}
        />

        {/* Send Button */}
        <button
          onClick={() => handleSubmit()}
          disabled={isLoading || (!content.trim() && attachments.length === 0)}
          className={`
            p-2 rounded-lg mb-0.5 transition-all duration-200
            ${isLoading || (!content.trim() && attachments.length === 0)
              ? 'bg-gray-800 text-gray-600 cursor-not-allowed' 
              : 'bg-omega-600 hover:bg-omega-500 text-white shadow-lg shadow-omega-600/20'}
          `}
        >
          <Send size={20} className={isLoading ? 'opacity-0' : 'opacity-100'} />
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-4 h-4 border-2 border-gray-400 border-t-white rounded-full animate-spin"></div>
            </div>
          )}
        </button>
      </div>
      
      {/* Decorative corners */}
      <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-gray-600/30 rounded-tl-sm pointer-events-none"></div>
      <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-gray-600/30 rounded-tr-sm pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-gray-600/30 rounded-bl-sm pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-gray-600/30 rounded-br-sm pointer-events-none"></div>
    </div>
  );
};
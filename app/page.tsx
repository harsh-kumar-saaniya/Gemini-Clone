"use client";
import React, { useState, useRef, useEffect } from 'react';
import { Sidebar } from './component/sidebar';
import { ChatInput } from './component/inputarea';
import { ChatHeader } from './component/chatheader';
import { WelcomePage } from './component/welcomepage';
import { GeminiLogo, ProfileImage } from './component/icons';
import { Sparkles, ChevronDown, ChevronUp, MessageSquare } from 'lucide-react'; // Added icons
import { sendChatMessage } from "./lib/api";

export default function ResponsiveGemini() {
  const [isWelcomePage, setIsWelcomePage] = useState<boolean>(true);
  const [isSidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);
  const [input, setInput] = useState<string>('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [menuOpenId, setMenuOpenId] = useState<number | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [greeting, setGreeting] = useState<string>('Hello');
  const [messages, setMessages] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [activeChatId, setActiveChatId] = useState<number | null>(null);

  // --- NEW STATES FOR FOLLOW UPS ---
  const [followUpHook, setFollowUpHook] = useState<string>('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [expandedThoughtIndex, setExpandedThoughtIndex] = useState<number | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const hasVisited = localStorage.getItem('hasVisitedGemini');
    if (hasVisited === 'true') setIsWelcomePage(false);
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 18) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  const handleStartChatting = () => {
    localStorage.setItem('hasVisitedGemini', 'true');
    setIsWelcomePage(false);
  };

  const resetWelcome = () => {
    localStorage.removeItem('hasVisitedGemini');
    setIsWelcomePage(true);
  };

  const handleSendMessage = async (overrideInput?: string) => {
    const messageToSend = overrideInput || input;
    if (!messageToSend.trim() && !selectedImage && !audioUrl) return;

    // Reset follow-ups when a new message starts
    setFollowUpHook('');
    setSuggestions([]);

    const userMessage = { 
      role: 'user', 
      content: messageToSend, 
      image: selectedImage || undefined, 
      audio: audioUrl || undefined 
    };

    const updatedMessagesWithUser = [...messages, userMessage];
    setMessages(updatedMessagesWithUser);

    let currentId = activeChatId || Date.now();
    if (activeChatId === null) {
      setActiveChatId(currentId);
      setHistory(prev => [{
        id: currentId,
        title: messageToSend.substring(0, 30),
        messages: updatedMessagesWithUser
      }, ...prev]);
    }

    setInput('');
    setSelectedImage(null);
    setAudioUrl(null);

    try {
      const aiData = await sendChatMessage(messageToSend, messages);
      
      // Store follow-up data
      setFollowUpHook(aiData.follow_up_hook || '');
      setSuggestions(aiData.suggested_prompts || []);

      const botResponse = { 
        role: 'assistant', 
        content: aiData.content, 
        thoughts: aiData.thought_process 
      };

      const finalMessages = [...updatedMessagesWithUser, botResponse];
      setMessages(finalMessages);

      setHistory(prev => prev.map(chat => 
        chat.id === currentId ? { ...chat, messages: finalMessages } : chat
      ));

    } catch (error) {
      console.error("Failed to reach FastAPI:", error);
      const errorMessage = { 
        role: 'assistant', 
        content: "Sorry, I'm having trouble connecting to the server." 
      };
      setMessages(prev => [...prev, errorMessage]);
    }
  };

  const deleteChat = (e: any, id: number) => {
    e.stopPropagation();
    setHistory(prev => prev.filter(chat => chat.id !== id));
    if (activeChatId === id) {
      setMessages([]);
      setActiveChatId(null);
    }
    setMenuOpenId(null);
  };

  if (isWelcomePage) return <WelcomePage onStart={handleStartChatting} GeminiLogo={GeminiLogo} ProfileImage={ProfileImage} />;

  return (
    <div className="flex h-screen bg-[#131314] text-[#e3e3e3] overflow-hidden font-sans">
      <Sidebar
        isOpen={isSidebarOpen} toggle={() => setSidebarOpen(!isSidebarOpen)}
        startNewChat={() => { setMessages([]); setActiveChatId(null); setSuggestions([]); setFollowUpHook(''); }}
        history={history} activeId={activeChatId}
        loadChat={(c: any) => { setActiveChatId(c.id); setMessages(c.messages); }}
        deleteChat={deleteChat}
        menuOpenId={menuOpenId} setMenuOpenId={setMenuOpenId}
      />

      <main className="flex-1 flex flex-col min-w-0 bg-[#131314]" onClick={() => { setMenuOpenId(null); setIsProfileOpen(false); }}>
        <ChatHeader
          isSidebarOpen={isSidebarOpen} toggleSidebar={() => setSidebarOpen(!isSidebarOpen)}
          isProfileOpen={isProfileOpen} setProfileOpen={setIsProfileOpen}
          resetWelcome={resetWelcome} ProfileImage={ProfileImage}
        />

        <div className="flex-1 overflow-y-auto px-4 scrollbar-thin">
          <div className="max-w-3xl mx-auto py-8">
            {messages.length === 0 ? (
              <div className="flex flex-col items-start mt-20 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                <div className="flex items-center gap-3 mb-4">
                  <Sparkles className="text-blue-400" size={24} />
                  <h2 className="text-4xl md:text-5xl font-medium bg-gradient-to-r from-blue-400 via-purple-400 to-red-400 bg-clip-text text-transparent">{greeting}, User</h2>
                </div>
                <h2 className="text-4xl md:text-5xl font-medium text-[#444746] mb-12">How can I help you today?</h2>
              </div>
            ) : (
              <div className="space-y-10">
                {messages.map((msg, i) => (
                  <div key={i} className={`flex gap-4 md:gap-6 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className="shrink-0 pt-1">
                      {msg.role === 'user' ? <ProfileImage size={32} /> : <GeminiLogo size={28} />}
                    </div>
                    <div className={`flex flex-col gap-2 ${msg.role === 'user' ? 'max-w-[85%]' : 'flex-1'}`}>
                      
                      {/* Thought Process (Accordion style) */}
                      {msg.role === 'assistant' && msg.thoughts && (
                        <div className="mb-2">
                          <button 
                            onClick={() => setExpandedThoughtIndex(expandedThoughtIndex === i ? null : i)}
                            className="flex items-center gap-2 text-xs text-[#8e918f] hover:text-[#e3e3e3] transition-colors"
                          >
                            {expandedThoughtIndex === i ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}
                            <span>View reasoning</span>
                          </button>
                          {expandedThoughtIndex === i && (
                            <div className="mt-2 p-4 bg-[#1e1f20] rounded-xl text-sm text-[#c4c7c5] border border-[#333537] italic">
                              {msg.thoughts}
                            </div>
                          )}
                        </div>
                      )}

                      <div className={`leading-relaxed text-[16px] ${msg.role === 'user' ? 'bg-[#282a2d] px-5 py-3 rounded-2xl' : 'text-gray-200'}`}>
                        {msg.image && <img src={msg.image} className="max-w-xs rounded-lg mb-4 shadow-lg" />}
                        <div className="whitespace-pre-wrap">{msg.content}</div>
                      </div>
                    </div>
                  </div>
                ))}

                {/* --- FOLLOW UP UI --- */}
                {suggestions.length > 0 && (
                  <div className="flex flex-col gap-3 pl-12 animate-in fade-in slide-in-from-bottom-2 duration-500">
                    {followUpHook && <p className="text-sm text-[#8e918f] flex items-center gap-2"><MessageSquare size={14}/> {followUpHook}</p>}
                    <div className="flex flex-wrap gap-2">
                      {suggestions.map((s, idx) => (
                        <button 
                          key={idx}
                          onClick={() => handleSendMessage(s)}
                          className="text-sm px-4 py-2 rounded-full border border-[#444746] hover:bg-[#282a2d] transition-all text-[#e3e3e3]"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <ChatInput
          input={input} setInput={setInput} handleSend={() => handleSendMessage()}
          selectedImage={selectedImage} setSelectedImage={setSelectedImage}
          audioUrl={audioUrl} setAudioUrl={setAudioUrl}
          isRecording={isRecording} fileInputRef={fileInputRef}
          startRecording={() => {}} stopRecording={() => {}}
        />
      </main>
    </div>
  );
}
import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/common/Navbar';
import { useLang } from '../context/LangContext';

const API = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api' });

const QUICK_QUESTIONS = {
  en: [
    "What is the current Vannamei shrimp price?",
    "How to treat White Spot disease?",
    "Best DOC for harvesting Vannamei?",
    "What is the ideal pH for shrimp pond?",
    "How to improve FCR?",
    "Best organic probiotics for shrimp?",
  ],
  te: [
    "వన్నమీ రొయ్యల ప్రస్తుత ధర ఎంత?",
    "వైట్ స్పాట్ వ్యాధిని ఎలా చికిత్స చేయాలి?",
    "వన్నమీ పంటకు ఉత్తమ DOC ఏమిటి?",
    "రొయ్యల చెరువుకు సరైన pH ఏమిటి?",
    "FCR ఎలా మెరుగుపరచాలి?",
    "రొయ్యలకు ఉత్తమ సేంద్రీయ ప్రోబయోటిక్స్?",
  ]
};

export default function ChatPage() {
  const { t, lang } = useLang();
  const [chatLang, setChatLang] = useState('en');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: chatLang === 'te'
        ? 'నమస్కారం! నేను AquaBot. రొయ్యలు మరియు చేపల పెంపకం గురించి మీకు సహాయం చేస్తాను. మీ ప్రశ్న అడగండి!'
        : 'Hello! I\'m AquaBot, your aquaculture advisor for West Godavari. Ask me anything about shrimp farming, fish care, market prices, or disease treatment!',
      lang: chatLang
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    // Update greeting when language changes
    setMessages([{
      role: 'assistant',
      content: chatLang === 'te'
        ? 'నమస్కారం! నేను AquaBot. రొయ్యలు మరియు చేపల పెంపకం గురించి మీకు సహాయం చేస్తాను!'
        : 'Hello! I\'m AquaBot, your aquaculture advisor for West Godavari. Ask me anything about shrimp farming!',
      lang: chatLang
    }]);
  }, [chatLang]);

  const sendMessage = async (text) => {
    const userText = text || input.trim();
    if (!userText) return;

    const userMsg = { role: 'user', content: userText, lang: chatLang };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      const history = newMessages.slice(-8).map(m => ({ role: m.role, content: m.content }));
      const res = await API.post('/chat/ask', {
        message: userText,
        language: chatLang,
        history: history.slice(0, -1)
      });
      const botMsg = { role: 'assistant', content: res.data.reply, lang: chatLang };
      setMessages(prev => [...prev, botMsg]);

      // Auto-speak the response
      speakText(res.data.reply, chatLang);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I had trouble connecting. Please try again.', lang: 'en' }]);
    }
    setLoading(false);
  };

  const speakText = (text, language) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'te' ? 'te-IN' : 'en-IN';
    utterance.rate = 0.9;
    utterance.pitch = 1;

    // Try to find an appropriate voice
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v =>
      language === 'te'
        ? v.lang.includes('te') || v.lang.includes('IN')
        : v.lang.includes('en-IN') || v.lang.includes('en-GB') || v.lang.includes('en')
    );
    if (preferredVoice) utterance.voice = preferredVoice;

    setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  };

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Voice input not supported in this browser. Try Chrome.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.lang = chatLang === 'te' ? 'te-IN' : 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setInput(transcript);
    };
    recognition.start();
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-80px)]">
      <Navbar title="AquaBot — AI Advisor" />

      {/* Language selector + voice controls */}
      <div className="flex gap-2 items-center mb-3 flex-wrap">
        <div className="flex bg-white border rounded overflow-hidden">
          <button onClick={() => setChatLang('en')}
            className={`px-4 py-1.5 text-sm font-medium ${chatLang === 'en' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
            English
          </button>
          <button onClick={() => setChatLang('te')}
            className={`px-4 py-1.5 text-sm font-medium ${chatLang === 'te' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
            తెలుగు
          </button>
        </div>
        {speaking && (
          <button onClick={stopSpeaking}
            className="px-3 py-1.5 bg-red-100 text-red-700 rounded text-sm flex items-center gap-1">
            🔊 {t('speaking')} — Stop
          </button>
        )}
        <p className="text-xs text-gray-400 ml-auto">
          Powered by Groq AI | Voice: {chatLang === 'te' ? 'Telugu' : 'English'}
        </p>
      </div>

      {/* Quick questions */}
      <div className="flex gap-2 flex-wrap mb-3">
        {QUICK_QUESTIONS[chatLang].map((q, i) => (
          <button key={i} onClick={() => sendMessage(q)}
            className="bg-blue-50 border border-blue-200 text-blue-700 text-xs px-3 py-1.5 rounded-full hover:bg-blue-100">
            {q}
          </button>
        ))}
      </div>

      {/* Chat messages */}
      <div className="flex-1 overflow-y-auto bg-white rounded-xl shadow p-4 mb-3 min-h-0">
        <div className="space-y-3">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm mr-2 flex-shrink-0 mt-1">
                  🤖
                </div>
              )}
              <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed
                ${msg.role === 'user'
                  ? 'bg-blue-600 text-white rounded-tr-sm'
                  : 'bg-gray-100 text-gray-800 rounded-tl-sm'}`}>
                {msg.content}
                {msg.role === 'assistant' && (
                  <button onClick={() => speakText(msg.content, msg.lang)}
                    className="ml-2 text-gray-400 hover:text-gray-600 text-xs" title="Read aloud">
                    🔊
                  </button>
                )}
              </div>
              {msg.role === 'user' && (
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white text-sm ml-2 flex-shrink-0 mt-1">
                  👨
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm mr-2">🤖</div>
              <div className="bg-gray-100 rounded-2xl px-4 py-3">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay:'0.1s'}} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay:'0.2s'}} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input area */}
      <div className="flex gap-2 bg-white rounded-xl shadow p-3">
        <button
          onClick={listening ? stopListening : startListening}
          className={`p-3 rounded-lg text-white flex-shrink-0 transition-colors ${
            listening ? 'bg-red-500 animate-pulse' : 'bg-gray-500 hover:bg-gray-600'
          }`}
          title={listening ? 'Stop listening' : 'Start voice input'}>
          🎤
        </button>
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder={listening ? t('listening') : t('type_message')}
          className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
        />
        <button
          onClick={() => sendMessage()}
          disabled={loading || !input.trim()}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex-shrink-0 font-medium">
          {t('send')}
        </button>
      </div>
      {listening && (
        <p className="text-center text-xs text-red-500 mt-1 animate-pulse">
          🎤 {t('listening')} — {chatLang === 'te' ? 'తెలుగులో మాట్లాడండి' : 'Speak now...'}
        </p>
      )}
    </div>
  );
}

import { useState, useRef, useEffect } from 'react';
import { Send, ShoppingBasket } from 'lucide-react';

type Message = {
  id: number;
  role: 'user' | 'bot';
  text: string;
};

const INITIAL_MESSAGES: Message[] = [
  {
    id: 1,
    role: 'bot',
    text: 'こんにちは！おうち在庫お買い物アシスタントです。冷蔵庫や棚の在庫について質問されたらお答えします。何をお手伝いしましょうか？',
  },
];

function App() {
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = () => {
    const text = input.trim();
    if (!text) return;

    const userMsg: Message = { id: Date.now(), role: 'user', text };
    const botReply: Message = {
      id: Date.now() + 1,
      role: 'bot',
      text: 'ご質問ありがとうございます！これはデモ画面のため、自動応答は未接続です。API連携後に在庫に関する返答ができるようになります。',
    };

    setMessages((prev) => [...prev, userMsg, botReply]);
    setInput('');
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex h-screen flex-col bg-gradient-to-b from-emerald-50 to-sky-50 text-gray-800">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-emerald-100 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <ShoppingBasket className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold leading-tight text-gray-800 sm:text-xl">
              おうち在庫お買い物アシスタント
            </h1>
            <p className="text-xs text-emerald-600">オンライン</p>
          </div>
        </div>
      </header>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-6"
      >
        <div className="mx-auto flex max-w-3xl flex-col gap-4">
          {messages.map((m) =>
            m.role === 'user' ? (
              <div key={m.id} className="flex justify-end">
                <div className="max-w-[80%] rounded-2xl rounded-br-md bg-emerald-500 px-4 py-3 text-white shadow-sm sm:max-w-[70%]">
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">{m.text}</p>
                </div>
              </div>
            ) : (
              <div key={m.id} className="flex items-end gap-2">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <ShoppingBasket className="h-4 w-4" />
                </div>
                <div className="max-w-[80%] rounded-2xl rounded-bl-md bg-white px-4 py-3 text-gray-700 shadow-sm ring-1 ring-gray-100 sm:max-w-[70%]">
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">{m.text}</p>
                </div>
              </div>
            )
          )}
        </div>
      </div>

      {/* Input */}
      <div className="sticky bottom-0 border-t border-emerald-100 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto max-w-3xl px-4 py-3">
          <div className="flex items-end gap-2 rounded-2xl border border-gray-200 bg-white p-2 shadow-sm focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-100">
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="メッセージを入力..."
              className="max-h-32 flex-1 resize-none bg-transparent px-2 py-1.5 text-sm outline-none placeholder:text-gray-400"
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim()}
              className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-gray-300"
              aria-label="送信"
            >
              <Send className="h-5 w-5" />
            </button>
          </div>
          <p className="mt-1.5 text-center text-[11px] text-gray-400">
            Enterで送信 / Shift+Enterで改行
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;

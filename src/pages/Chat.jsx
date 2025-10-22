import { useState } from 'react';
import Layout from '../components/Layout';
import ChatBubble from '../components/ChatBubble';

export default function Chat() {
  const [messages, setMessages] = useState([
    { from: 'user', text: 'Hola, ¿hay disponibilidad para mañana?' },
    { from: 'admin', text: 'Sí, tenemos espacio a las 10:30 AM.' },
  ]);
  const [input, setInput] = useState('');

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    setMessages([...messages, { from: 'user', text: input }]);
    setInput('');
  };

  return (
    <Layout>
      <div className="flex flex-col flex-1">
        <header className="bg-blue-700 text-white p-4 text-xl font-bold">Chat con Medical Cleth</header>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg, index) => (
            <ChatBubble key={index} from={msg.from} text={msg.text} />
          ))}
        </div>
        <form onSubmit={handleSend} className="p-4 bg-white border-t flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Escribe tu mensaje..."
            className="flex-1 px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
          >
            Enviar
          </button>
        </form>
      </div>
    </Layout>
  );
}

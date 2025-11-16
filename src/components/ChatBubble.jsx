export default function ChatBubble({ from, text }) {
  const isUser = from === 'user';

  return (
    <div
      className={`max-w-md px-4 py-2 rounded-lg ${
        isUser
          ? 'bg-blue-500 text-white self-end ml-auto'
          : 'bg-gray-300 text-gray-800 self-start mr-auto'
      }`}
    >
      {text}
    </div>
  );
}

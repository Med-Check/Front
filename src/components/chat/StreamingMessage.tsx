import ReactMarkdown from 'react-markdown';

interface StreamingMessageProps {
  content: string;
  isStreaming?: boolean;
}

const StreamingMessage = ({ content, isStreaming }: StreamingMessageProps) => {
  return (
    <div className="flex justify-start mb-4">
      <div className="max-w-[80%] p-4 bg-gray-100 rounded-lg">
        <div className="markdown-content prose prose-sm max-w-none">
          <ReactMarkdown>{content}</ReactMarkdown>
        </div>
        {isStreaming && (
          <span className="inline-block w-2 h-4 bg-gray-400 animate-pulse ml-1" />
        )}
      </div>
    </div>
  );
};

export default StreamingMessage;

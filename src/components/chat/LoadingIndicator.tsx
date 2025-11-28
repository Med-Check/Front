const LoadingIndicator = () => {
  return (
    <div className="flex items-center gap-2 p-3 bg-gray-100 rounded-lg max-w-[70%]">
      <div className="flex gap-1">
        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
      <span className="text-gray-500 text-sm">분석 중...</span>
    </div>
  );
};

export default LoadingIndicator;

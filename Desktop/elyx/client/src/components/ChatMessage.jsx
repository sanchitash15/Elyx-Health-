import { Clock, FileText, TrendingUp } from "lucide-react";

export const ChatMessage = ({ message, isFromRohan, showAvatar = true }) => {
  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const senderName = message?.sender?.name || "Unknown";

  return (
    <div
      className={`flex gap-3 mb-4 ${isFromRohan ? "flex-row-reverse" : "flex-row"}`}
    >
      {/* Avatar */}
      {showAvatar && (
        <div className="w-8 h-8 flex-shrink-0 rounded-full overflow-hidden bg-blue-600 text-white flex items-center justify-center text-xs">
          {senderName
            .split(" ")
            .map((n) => n[0])
            .join("")}
        </div>
      )}

      {/* Message Bubble */}
      <div className={`flex flex-col max-w-[70%] ${isFromRohan ? "items-end" : "items-start"}`}>
        {/* Sender Name (always visible) */}
        <span className={`text-xs font-medium mb-1 ${isFromRohan ? "text-blue-600 text-right" : "text-gray-500 text-left"}`}>
          {senderName}
        </span>

        {/* ======= IMPORTANT CHANGE: force blue styling for ALL messages ======= */}
        <div
          className={`px-4 py-3 rounded-2xl shadow-sm transition-all duration-200 hover:shadow-md bg-blue-600 text-white ${
            isFromRohan ? "rounded-br-md" : "rounded-bl-md"
          }`}
        >
          {/* Report label */}
          {message.type === "report" && (
            <div className="flex items-center gap-2 mb-2 text-xs opacity-75">
              <FileText className="w-3 h-3" />
              <span>Health Report</span>
            </div>
          )}

          {/* Message Content */}
          <p className="text-sm leading-relaxed">{message.content}</p>

          {/* Decision Badge */}
          {message.isDecision && (
            <div className="mt-2">
              <span className="flex items-center gap-1 px-2 py-1 text-xs rounded-full bg-white/20 text-white">
                <TrendingUp className="w-3 h-3" />
                Key Decision: {message.decisionType}
              </span>
            </div>
          )}
        </div>

        {/* Timestamp */}
        <div className="flex items-center gap-1 mt-1 text-xs text-gray-200">
          <Clock className="w-3 h-3" />
          <span>{formatTime(message.timestamp)}</span>
        </div>
      </div>
    </div>
  );
};
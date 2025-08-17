import { MessageCircle, Calendar, TrendingUp, Users } from "lucide-react";
import { ChatMessage } from "../components/ChatMessage";

export const ChatWindow = ({ selectedDay }) => {
  if (!selectedDay) {
    return (
      <div className="h-full flex items-center justify-center border rounded-lg bg-white shadow-sm">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
            <MessageCircle className="w-8 h-8 text-gray-400" />
          </div>
          <div>
            <h3 className="font-semibold text-lg mb-2">
              Select a date to view conversations
            </h3>
            <p className="text-gray-500">
              Choose a day from the timeline to see Rohan's health conversations
            </p>
          </div>
        </div>
      </div>
    );
  }

  const formatDate = (date) =>
    date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

  const uniqueSenders = [
    ...new Set(selectedDay.messages.map((m) => m.senderName)),
  ];

  return (
    <div className="h-full flex flex-col border rounded-lg bg-white shadow-sm">
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 text-xl font-semibold text-gray-800">
              <Calendar className="w-5 h-5 text-blue-600" />
              {formatDate(selectedDay.date)}
            </div>
            <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
              <div className="flex items-center gap-1">
                <MessageCircle className="w-4 h-4" />
                <span>{selectedDay.messages.length} messages</span>
              </div>
              <div className="flex items-center gap-1">
                <Users className="w-4 h-4" />
                <span>{uniqueSenders.length} participants</span>
              </div>
            </div>
          </div>

          {selectedDay.keyDecisions.length > 0 && (
            <span className="flex items-center gap-1 px-3 py-1 rounded-full text-sm bg-gray-100 text-gray-700">
              <TrendingUp className="w-4 h-4" />
              {selectedDay.keyDecisions.length} key decision
              {selectedDay.keyDecisions.length > 1 ? "s" : ""}
            </span>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="space-y-2">
          {selectedDay.messages.map((message, index) => {
            const isFromRohan = message.sender?.name === "rohan";
            const prevMessage = selectedDay.messages[index - 1];
            const showAvatar =
              !prevMessage || prevMessage?.sender?.name !== message?.sender?.name;

            return (
              <ChatMessage
                key={message.id}
                message={message}
                isFromRohan={isFromRohan}
                showAvatar={showAvatar}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};
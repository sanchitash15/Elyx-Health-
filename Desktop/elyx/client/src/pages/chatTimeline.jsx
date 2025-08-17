import { useState, useMemo } from "react";
import { ChatWindow } from "./ChatWindow";
import { Calendar, MessageCircle, TrendingUp, ChevronDown } from "lucide-react";
import { chatMessages } from "../data/chatData";

export const ChatTimelinePage = () => {
  const [selectedDay, setSelectedDay] = useState(null);
  const [showAllMonths, setShowAllMonths] = useState(false);
  const [filteredMonth, setFilteredMonth] = useState(null); // new state for month filter

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"];

  // Group messages by day
  const chatDays = useMemo(() => {
    const grouped = {};
    chatMessages.forEach((msg) => {
      const dateObj = new Date(msg.timestamp);
      const key = dateObj.toDateString();
      if (!grouped[key]) {
        grouped[key] = { date: dateObj, messages: [], keyDecisions: [] };
      }
      grouped[key].messages.push(msg);
      if (msg.tags?.includes("decision")) {
        grouped[key].keyDecisions.push(msg);
      }
    });
    return Object.values(grouped).sort((a, b) => a.date - b.date);
  }, []);

  const getMonthData = (i) => chatDays.filter((day) => day.date.getMonth() === i);

  const getMostRecentMonthWithData = () => {
    for (let i = months.length - 1; i >= 0; i--) {
      if (getMonthData(i).length > 0) return i;
    }
    return 0;
  };

  // Filtered months for display
  const displayedMonths = filteredMonth !== null
    ? [months[filteredMonth]]
    : showAllMonths
    ? months
    : [months[getMostRecentMonthWithData()]];

  const formatDate = (date) =>
    date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

  const isToday = (date) => date.toDateString() === new Date().toDateString();
  const isSelected = (day) => selectedDay && day.date.toDateString() === selectedDay.date.toDateString();

  return (
    <div className="flex h-screen">
      {/* Left: chat window */}
      <div className="flex-1 border-r">
        <ChatWindow selectedDay={selectedDay} />
      </div>

      {/* Right: timeline */}
      <div className="w-96 border-l">
        <div className="h-full border rounded-lg shadow-sm bg-white flex flex-col">
          {/* Header */}
          <div className="p-4 border-b">
            <div className="flex items-center gap-2 text-lg font-semibold text-blue-600">
              <Calendar className="w-5 h-5" />
              Health Journey Timeline
            </div>
            <p className="text-sm text-gray-500 mt-1">
              8 months of conversations with the Elyx health team
            </p>

            {/* Month Filter Dropdown */}
            <div className="mt-3 relative">
              <button
                onClick={() => setShowAllMonths(!showAllMonths)}
                className="w-full flex justify-between items-center border px-3 py-2 rounded-lg text-sm hover:bg-gray-100"
              >
                {filteredMonth !== null ? months[filteredMonth] : "Select Month"}
                <ChevronDown className="w-4 h-4 ml-2" />
              </button>
              {showAllMonths && (
                <div className="absolute z-10 mt-1 w-full bg-white border rounded-lg shadow-lg max-h-60 overflow-auto">
                  {months.map((month, index) => (
                    <button
                      key={month}
                      className="w-full text-left px-3 py-2 hover:bg-gray-100"
                      onClick={() => {
                        setFilteredMonth(index);
                        setShowAllMonths(false);
                        setSelectedDay(null); // reset selected day
                      }}
                    >
                      {month}
                    </button>
                  ))}
                  <button
                    className="w-full text-left px-3 py-2 hover:bg-gray-100 text-red-500"
                    onClick={() => {
                      setFilteredMonth(null);
                      setShowAllMonths(false);
                      setSelectedDay(null);
                    }}
                  >
                    Show All Months
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="p-4 space-y-4 overflow-y-auto flex-1">
            {displayedMonths.map((month) => {
              const monthIndex = months.indexOf(month);
              const monthData = getMonthData(monthIndex);
              if (monthData.length === 0) return null;

              return (
                <div key={month} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-blue-600">{month} 2025</h3>
                    <span className="px-2 py-1 text-xs border rounded-full text-gray-600">
                      {monthData.length} days active
                    </span>
                  </div>

                  <div className="space-y-2">
                    {monthData.map((day) => (
                      <button
                        key={day.date.toISOString()}
                        className={`w-full flex justify-between items-center p-3 rounded-lg border ${
                          isSelected(day)
                            ? "bg-blue-600 text-white"
                            : "bg-white hover:bg-gray-100"
                        } ${
                          isToday(day.date)
                            ? "ring-2 ring-blue-600 ring-opacity-50"
                            : ""
                        }`}
                        onClick={() => setSelectedDay(day)}
                      >
                        <div className="flex items-center gap-3">
                          <div className="text-left">
                            <p className="font-medium text-sm">{formatDate(day.date)}</p>
                            <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                              <MessageCircle className="w-3 h-3" />
                              <span>{day.messages.length} messages</span>
                            </div>
                          </div>
                        </div>
                        {day.keyDecisions.length > 0 && (
                          <span className="flex items-center gap-1 px-2 py-1 text-xs bg-gray-200 rounded-full">
                            <TrendingUp className="w-3 h-3" />
                            {day.keyDecisions.length}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
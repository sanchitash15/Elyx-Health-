import {
  Activity,
  Heart,
  TrendingUp,
  Calendar,
  FileText,
  MessageSquare,
  X,
  Phone,
} from "lucide-react";
import {
  chatMessages,
  healthConditions,
  testResults,
  timelineEvents,
} from "../data/chatData";
import { format, parseISO, parse, isValid } from "date-fns";
import { useState, useMemo } from "react";

const iconMap = {
  UserPlus: Activity,
  TestTube: FileText,
  CheckCircle: TrendingUp,
  AlertTriangle: Activity,
  Plane: Activity,
  Pill: MessageSquare,
  HeartIcon: Heart,
  ActivityIcon: Activity,
};

export default function Dashboard() {
  const [chatModalOpen, setChatModalOpen] = useState(false);
  const [selectedMessages, setSelectedMessages] = useState([]);
  const [modalTitle, setModalTitle] = useState("");
  const [modalSubtitle, setModalSubtitle] = useState("");
  const [showFullTimeline, setShowFullTimeline] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState("latest");
  const [contactModalOpen, setContactModalOpen] = useState(false);

  // NEW: tests modal state
  const [testsModalOpen, setTestsModalOpen] = useState(false);

  // ---------- Appointment modal state (added) ----------
  const [appointmentModalOpen, setAppointmentModalOpen] = useState(false);
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");
  const [appointmentDoctor, setAppointmentDoctor] = useState("Dr. Warren");

  const activeConditions = healthConditions.filter(
    (c) => c.status === "active" || c.status === "monitoring"
  );

  // ---- Timeline Filtering Logic ----
  const sortedTimeline = useMemo(() => {
    // timelineEvents.date are ISO-like; parseISO is safe and consistent
    return [...timelineEvents].sort(
      (a, b) => parseISO(a.date) - parseISO(b.date)
    );
  }, [timelineEvents]);

  const months = Array.from(
    new Set(sortedTimeline.map((e) => format(parseISO(e.date), "MMMM yyyy")))
  );

  const latestMonth = months[months.length - 1];

  const filteredTimeline = useMemo(() => {
    if (selectedMonth === "all") return sortedTimeline;
    if (selectedMonth === "latest")
      return sortedTimeline.filter(
        (e) => format(parseISO(e.date), "MMMM yyyy") === latestMonth
      );
    return sortedTimeline.filter(
      (e) => format(parseISO(e.date), "MMMM yyyy") === selectedMonth
    );
  }, [sortedTimeline, selectedMonth, latestMonth]);

  // Helper to parse chat message timestamps (these are M/D/YY, h:mm a)
  const parseChatTimestamp = (ts) => {
    if (!ts) return null;
    const parsed = parse(ts, "M/d/yy, h:mm a", new Date());
    return isValid(parsed) ? parsed : null;
  };

  const showConditionChats = (condition) => {
    const relatedMessages = chatMessages.filter(
      (msg) =>
        condition.relatedChats?.includes(msg.id) ||
        msg.relatedTo?.condition === condition.id
    );
    setSelectedMessages(relatedMessages);
    setModalTitle(`${condition.name} - Chat History`);
    setModalSubtitle(
      `Diagnosed on ${format(
        parseISO(condition.diagnosedDate),
        "MMM dd, yyyy"
      )} • ${condition.status}`
    );
    setChatModalOpen(true);
  };

  const showEventChats = (event) => {
    const relatedMessages = chatMessages.filter((msg) => {
      if (event.relatedChats?.includes(msg.id)) return true;
      const parsed = parseChatTimestamp(msg.timestamp);
      if (!parsed) return false;
      return format(parsed, "yyyy-MM-dd") === event.date;
    });

    setSelectedMessages(relatedMessages);
    setModalTitle(`${event.title} - Related Conversations`);
    setModalSubtitle(
      `${format(parseISO(event.date), "MMM dd, yyyy")} • ${event.importance} importance`
    );
    setChatModalOpen(true);
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case "high":
        return "bg-red-100 text-red-600 border-red-200";
      case "medium":
        return "bg-amber-100 text-amber-600 border-amber-200";
      case "low":
        return "bg-green-100 text-green-600 border-green-200";
      default:
        return "bg-gray-100 text-gray-600 border-gray-200";
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "bg-red-100 text-red-600 border-red-200";
      case "monitoring":
        return "bg-amber-100 text-amber-600 border-amber-200";
      case "resolved":
        return "bg-green-100 text-green-600 border-green-200";
      default:
        return "bg-gray-100 text-gray-600 border-gray-200";
    }
  };

  // Helper to format test date robustly
  const formatTestDate = (test) => {
    const possible = test.date ?? test.timestamp ?? test.testDate ?? test.resultDate;
    if (!possible) return "";
    try {
      const d = new Date(possible);
      if (!isNaN(d)) return format(d, "MMM dd, yyyy");
      // try parseISO fallback
      return format(parseISO(String(possible)), "MMM dd, yyyy");
    } catch {
      return String(possible);
    }
  };

  // Helper to build a short summary for a test
  const testSummary = (test) => {
    return (
      test.result ??
      test.value ??
      test.status ??
      test.note ??
      test.summary ??
      (typeof test.details === "string" ? test.details : "")
    ) || "No result summary";
  };

  return (
    <div className="space-y-6 p-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Health Dashboard</h1>
        </div>
        <div className="flex gap-2">
          <button
            className="flex items-center px-3 py-1.5 text-sm border rounded-lg hover:bg-gray-100"
            onClick={() => setAppointmentModalOpen(true)} // opens appointment modal
          >
            <Calendar className="h-4 w-4 mr-2" />
            Schedule Appointment
          </button>
          {/* ✅ Updated Contact Team Button */}
          <button
            className="flex items-center px-3 py-1.5 text-sm rounded-lg bg-primary text-black hover:opacity-90"
            onClick={() => setContactModalOpen(true)}
          >
            <MessageSquare className="h-4 w-4 mr-2" />
            Contact Team
          </button>
        </div>
      </div>

      {/* ✅ Contact Modal */}
      {contactModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-80 relative">
            <button
              onClick={() => setContactModalOpen(false)}
              className="absolute top-2 right-2"
            >
              <X />
            </button>
            <h3 className="text-lg font-semibold mb-4">Contact Health Team</h3>
            <p className="text-gray-700 mb-3">
              📞 <strong>+65 9876 5432</strong>
            </p>
            <a
              href="tel:+6598765432"
              className="flex items-center justify-center gap-2 bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
            >
              <Phone className="h-4 w-4" /> Call Now
            </a>
          </div>
        </div>
      )}

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="rounded-xl border bg-white p-4 shadow">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium">Active Conditions</h3>
            <Heart className="h-4 w-4 text-red-500" />
          </div>
          <div className="mt-2 text-2xl font-bold">{activeConditions.length}</div>
          <p className="text-xs text-gray-500">Currently monitoring</p>
        </div>

        {/* RECENT TESTS CARD - clickable to open tests modal */}
        <div
          className="rounded-xl border bg-white p-4 shadow cursor-pointer"
          onClick={() => setTestsModalOpen(true)}
          role="button"
          aria-pressed={testsModalOpen}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium">Recent Tests</h3>
            <FileText className="h-4 w-4 text-blue-500" />
          </div>
          <div className="mt-2 text-2xl font-bold">{testResults.length}</div>
          <p className="text-xs text-gray-500">Completed</p>
        </div>

        <div className="rounded-xl border bg-white p-4 shadow">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium">Team Messages</h3>
            <MessageSquare className="h-4 w-4 text-green-500" />
          </div>
          <div className="mt-2 text-2xl font-bold">{chatMessages.length}</div>
          <p className="text-xs text-gray-500">Total</p>
        </div>

        <div className="rounded-xl border bg-white p-4 shadow">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium">Health Score</h3>
            <TrendingUp className="h-4 w-4 text-purple-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-green-600">Good</div>
          <p className="text-xs text-gray-500">Improving trend</p>
        </div>
      </div>

      {/* Active Conditions + Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Conditions */}
        <div className="rounded-xl border bg-white shadow p-4 lg:col-span-2">
          <h2 className="flex items-center gap-2 text-lg font-semibold mb-4">
            <Activity className="h-5 w-5 text-red-500" />
            Active Health Conditions
          </h2>
          <div className="space-y-4">
            {activeConditions.length === 0 ? (
              <p className="text-sm text-gray-500">No active conditions.</p>
            ) : (
              activeConditions.map((condition) => (
                <div
                  key={condition.id}
                  className="p-4 border rounded-lg hover:bg-gray-50 transition cursor-pointer"
                  onClick={() => showConditionChats(condition)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold">{condition.name}</h3>
                    <div className="flex gap-2">
                      <span
                        className={`px-2 py-0.5 text-xs rounded border ${getStatusColor(
                          condition.status
                        )}`}
                      >
                        {condition.status}
                      </span>
                      <span
                        className={`px-2 py-0.5 text-xs rounded border ${getSeverityColor(
                          condition.severity
                        )}`}
                      >
                        {condition.severity}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 mb-3">
                    {condition.description}
                  </p>
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <span>
                      Diagnosed:{" "}
                      {format(parseISO(condition.diagnosedDate), "MMM dd, yyyy")}
                    </span>
                    <span>Related chats: {condition.relatedChats.length}</span>
                    <span>Tests: {condition.tests.length}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Journey Timeline */}
        <div className="rounded-xl border bg-white shadow p-4">
          <h2 className="flex items-center gap-2 text-lg font-semibold mb-4">
            <TrendingUp className="h-5 w-5 text-purple-500" />
            Health Journey Timeline
          </h2>

          {/* Filter Controls */}
          <div className="flex items-center justify-between mb-4">
            <select
              className="border rounded-lg text-sm px-2 py-1"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            >
              <option value="latest">Latest Month</option>
              <option value="all">All Months</option>
              {months.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <button
              onClick={() =>
                setSelectedMonth(selectedMonth === "all" ? "latest" : "all")
              }
              className="px-3 py-1 text-sm rounded-lg border bg-gray-50 hover:bg-gray-100"
            >
              {selectedMonth === "all" ? "Show Latest" : "View All"}
            </button>
          </div>

          {/* Timeline */}
          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>
            <div className="space-y-6">
              {filteredTimeline.length === 0 ? (
                <p className="text-sm text-gray-500">No events logged yet.</p>
              ) : (
                filteredTimeline.map((event) => {
                  const IconComponent = iconMap[event.icon] || Activity;
                  const isImportant = event.importance === "high";
                  return (
                    <div
                      key={event.id}
                      className="relative flex items-start gap-4 p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                      onClick={() => showEventChats(event)}
                    >
                      <div
                        className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center ${
                          isImportant
                            ? "bg-purple-600 text-white"
                            : "bg-white border-2 border-gray-200"
                        }`}
                      >
                        <IconComponent className="h-4 w-4" />
                      </div>
                      <div className="flex-1 pb-6">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="font-semibold">{event.title}</h3>
                          <span className="text-xs text-gray-500">
                            {format(parseISO(event.date), "MMM dd, yyyy")}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500 mb-2">
                          {event.description}
                        </p>
                        <div className="flex gap-2 text-xs">
                          <span
                            className={`px-2 py-0.5 rounded border ${
                              event.importance === "high"
                                ? "border-red-500 text-red-500"
                                : event.importance === "medium"
                                ? "border-amber-500 text-amber-500"
                                : "border-green-500 text-green-500"
                            }`}
                          >
                            {event.importance} importance
                          </span>
                          <button
                            className="text-blue-600 hover:underline"
                            onClick={(e) => {
                              e.stopPropagation();
                              showEventChats(event);
                            }}
                          >
                            View chats ({event.relatedChats.length})
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Chat Modal */}
      {chatModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-lg p-6 relative">
            <button
              className="absolute top-3 right-3 p-1 rounded hover:bg-gray-100"
              onClick={() => setChatModalOpen(false)}
            >
              <X className="h-4 w-4" />
            </button>
            <h2 className="text-lg font-semibold">{modalTitle}</h2>
            <p className="text-sm text-gray-500 mb-4">{modalSubtitle}</p>
            <div className="max-h-80 overflow-y-auto space-y-3">
              {selectedMessages.map((msg) => {
                const parsed = parseChatTimestamp(msg.timestamp);
                return (
                  <div key={msg.id} className="p-2 rounded border bg-gray-50">
                    <p className="text-sm">{msg.content}</p>
                    <p className="text-xs text-gray-400">
                      {parsed
                        ? format(parsed, "MMM dd, yyyy HH:mm")
                        : msg.timestamp}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tests Modal */}
      {testsModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-lg p-6 relative">
            <button
              className="absolute top-3 right-3 p-1 rounded hover:bg-gray-100"
              onClick={() => setTestsModalOpen(false)}
            >
              <X className="h-4 w-4" />
            </button>
            <h2 className="text-lg font-semibold">All Tests</h2>
            <p className="text-sm text-gray-500 mb-4">Listing all recorded tests</p>
            <div className="max-h-80 overflow-y-auto space-y-3">
              {testResults.length === 0 ? (
                <div className="text-sm text-gray-500">No tests available.</div>
              ) : (
                testResults.map((t, i) => (
                  <div key={t.id ?? i} className="p-3 rounded border bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="font-medium">{t.name ?? t.title ?? t.type ?? "Unnamed Test"}</div>
                      <div className="text-xs text-gray-400">{formatTestDate(t)}</div>
                    </div>
                    <div className="text-sm text-gray-500 mt-1">{testSummary(t)}</div>
                    {t.notes && <div className="text-xs text-gray-400 mt-2">Notes: {t.notes}</div>}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ---------------- Appointment Modal (added) ---------------- */}
      {appointmentModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6 relative">
            <button
              className="absolute top-3 right-3 p-1 rounded hover:bg-gray-100"
              onClick={() => setAppointmentModalOpen(false)}
            >
              <X className="h-4 w-4" />
            </button>
            <h2 className="text-lg font-semibold mb-4">Schedule Appointment</h2>
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                // For now, simple confirmation — replace with backend call if needed
                alert(
                  `Appointment scheduled on ${appointmentDate} at ${appointmentTime} with ${appointmentDoctor}`
                );
                setAppointmentModalOpen(false);
              }}
            >
              <div>
                <label className="block text-sm font-medium mb-1">Date</label>
                <input
                  type="date"
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  value={appointmentDate}
                  onChange={(e) => setAppointmentDate(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Time</label>
                <input
                  type="time"
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  value={appointmentTime}
                  onChange={(e) => setAppointmentTime(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Doctor</label>
                <select
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  value={appointmentDoctor}
                  onChange={(e) => setAppointmentDoctor(e.target.value)}
                >
                  <option>Dr. Warren</option>
                  <option>Dr. Carla</option>
                  <option>Dr. Rachel</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 text-white rounded-lg py-2 hover:opacity-90"
              >
                Confirm Appointment
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

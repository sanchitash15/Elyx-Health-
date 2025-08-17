// src/pages/profilePage.jsx
import { useState } from "react";
import { Plus, Edit, Pill, X, Trash2 } from "lucide-react";
import { chatMessages, medication } from "../data/chatData"; // import meds + chats

export default function ProfilePage() {
  const defaultUser = {
    name: "Rohan Patel",
    age: 25,
    gender: "Male",
    weight: 70,
    height: "6ft",
    email: "rohan.patel@example.com",
    phone: "+65 9123 4567",
    address: "123 Orchard Road, Singapore",
    medications: []
  };

  const defaultFamily = [
    {
      name: "Anjali Patel",
      age: 23,
      gender: "Female",
      weight: 58,
      height: "5ft 5in",
      email: "anjali.sharma@example.com",
      phone: "+65 9876 5432",
      address: "456 Clementi Ave, Singapore",
      medications: []
    }
  ];

  const [userProfile, setUserProfile] = useState(defaultUser);
  const [familyProfiles, setFamilyProfiles] = useState(defaultFamily);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFamilyModalOpen, setIsFamilyModalOpen] = useState(false);
  const [medicationModal, setMedicationModal] = useState({ open: false, medication: null });
  const [formData, setFormData] = useState(userProfile);
  const [familyFormData, setFamilyFormData] = useState({
    name: "",
    age: "",
    gender: "",
    weight: "",
    height: "",
    email: "",
    phone: "",
    address: "",
    medications: []
  });

  // Helper: normalize a chat object so UI can read senderName and messageText
  const normalizeChat = (c) => {
    if (!c) return null;

    let senderName = "Unknown";
    if (typeof c.sender === "string") senderName = c.sender;
    else if (c.sender && typeof c.sender === "object") {
      senderName = c.sender.name || c.sender.label || c.sender.role || JSON.stringify(c.sender);
    }

    const messageText = c.message ?? c.text ?? c.content ?? c.body ?? "";
    const time = c.timestamp ?? c.time ?? c.date ?? "";

    return {
      ...c,
      senderName,
      messageText,
      time
    };
  };

  // Map medications from chatData.js and attach normalized chat objects
  const medications = medication.map((med) => {
    const chats = (med.relatedChats || [])
      .map((cid) => chatMessages.find((c) => String(c.id) === String(cid)))
      .filter(Boolean)
      .map(normalizeChat);

    const prescribedBy = med.prescribedBy || chats[0]?.senderName || "Unknown";

    return {
      id: med.id,
      name: med.title || med.name || "Unnamed Medication",
      prescribedBy,
      chatHistory: chats
    };
  });

  if (userProfile.medications.length === 0) {
    userProfile.medications = medications;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFamilyChange = (e) => {
    const { name, value } = e.target;
    setFamilyFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveProfile = () => {
    setUserProfile(formData);
    setIsModalOpen(false);
  };

  const handleAddFamily = () => {
    setFamilyProfiles(prev => [...prev, familyFormData]);
    setFamilyFormData({
      name: "",
      age: "",
      gender: "",
      weight: "",
      height: "",
      email: "",
      phone: "",
      address: "",
      medications: []
    });
    setIsFamilyModalOpen(false);
  };

  const handleDeleteFamily = (index) => {
    setFamilyProfiles(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto p-6 space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Profile</h1>
            <p className="text-gray-500">Manage your personal and family profiles</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-3 py-1 rounded-lg border hover:bg-gray-100"
            >
              <Edit className="w-4 h-4" /> Edit Profile
            </button>
            <button
              onClick={() => setIsFamilyModalOpen(true)}
              className="flex items-center gap-2 px-3 py-1 rounded-lg border hover:bg-gray-100"
            >
              <Plus className="w-4 h-4" /> Add Family Member
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Primary Profile */}
          <div className="lg:col-span-2 space-y-6 bg-white p-4 rounded-lg shadow">
            <div className="border rounded-lg p-4 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 bg-gray-200 rounded-full flex items-center justify-center text-xl font-bold">
                    {userProfile.name.split(" ").map(n => n[0]).join("")}
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold">{userProfile.name}</h2>
                    <p className="text-gray-500">Primary User</p>
                    <span className="text-xs bg-green-200 text-green-800 px-2 py-1 rounded-full">Active Profile</span>
                  </div>
                </div>
              </div>

              {/* Profile Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-500 text-sm">
                <div>Age: {userProfile.age}</div>
                <div>Gender: {userProfile.gender}</div>
                <div>Weight: {userProfile.weight} kg</div>
                <div>Height: {userProfile.height}</div>
                <div>Email: {userProfile.email}</div>
                <div>Phone: {userProfile.phone}</div>
                <div className="md:col-span-2">Address: {userProfile.address}</div>
              </div>

              {/* Medications */}
              <div className="space-y-2">
                <div className="flex items-center justify-between mt-4 mb-2">
                  <h3 className="flex items-center gap-2 font-semibold text-gray-800"><Pill className="w-5 h-5" /> Medications</h3>
                  <button className="flex items-center gap-2 border px-2 py-1 rounded hover:bg-gray-100"><Plus className="w-4 h-4" /> Add Medication</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {userProfile.medications.length === 0 ? (
                    <div className="border p-4 rounded text-gray-500 col-span-2">No data available</div>
                  ) : (
                    userProfile.medications.map((med, idx) => (
                      <div
                        key={idx}
                        className="border p-2 rounded hover:bg-gray-100 cursor-pointer"
                        onClick={() => setMedicationModal({ open: true, medication: med })}
                      >
                        <p className="font-medium">{med.name}</p>
                        <p className="text-sm text-gray-500">Referred by: {med.prescribedBy}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Family Members Sidebar */}
          <div className="space-y-6">
            <div className="border rounded-lg p-4 bg-white shadow">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-semibold">Family Members</h3>
                <button onClick={() => setIsFamilyModalOpen(true)} className="flex items-center gap-2 border px-2 py-1 rounded hover:bg-gray-100">
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
              <div className="space-y-2">
                {familyProfiles.map((profile, index) => (
                  <div key={index} className="flex items-start gap-3 p-2 border rounded hover:bg-gray-100 cursor-pointer relative">
                    <div className="h-10 w-10 bg-gray-200 rounded-full flex items-center justify-center font-bold">
                      {profile.name.split(" ").map(n => n[0]).join("")}
                    </div>
                    <div>
                      <h4 className="font-medium">{profile.name}</h4>
                      <p className="text-sm text-gray-500">Age: {profile.age}, Gender: {profile.gender}</p>
                      <p className="text-sm text-gray-500">Email: {profile.email}</p>
                      <p className="text-sm text-gray-500">Phone: {profile.phone}</p>
                      <p className="text-sm text-gray-500">Height: {profile.height}</p>
                      <p className="text-sm text-gray-500">Address: {profile.address}</p>
                    </div>
                    <button
                      onClick={() => handleDeleteFamily(index)}
                      className="absolute top-1 right-1 text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Medication Chat Modal */}
      {medicationModal.open && medicationModal.medication && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 relative max-h-[80vh] overflow-y-auto">
            <button
              onClick={() => setMedicationModal({ open: false, medication: null })}
              className="absolute top-2 right-2"
            >
              <X />
            </button>
            <h3 className="text-lg font-semibold mb-2">{medicationModal.medication.name}</h3>
            <p className="text-sm text-gray-600 mb-2">
              <strong>Referred by:</strong> {medicationModal.medication.prescribedBy}
            </p>
            <div className="border-t mt-2 pt-2 space-y-2">
              {medicationModal.medication.chatHistory?.map((chat, i) => (
                <div
                  key={i}
                  className={`p-2 rounded ${chat.senderName?.includes("Rohan") ? "bg-blue-100 self-end" : "bg-gray-100"}`}
                >
                  <p className="text-sm">
                    <strong>{chat.senderName}:</strong> {chat.messageText}
                  </p>
                  {chat.time && <p className="text-xs text-gray-400 mt-1">{chat.time}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}




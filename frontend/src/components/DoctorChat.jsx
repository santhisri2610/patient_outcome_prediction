// src/components/DoctorChat.jsx
import React, { useState, useEffect, useRef } from "react";
import { Send } from "lucide-react";

export default function DoctorChat({ backToDashboard }) {
  const [messages, setMessages] = useState([]);
  const [userInput, setUserInput] = useState("");
  const [patientData, setPatientData] = useState({
    patientId: "",
    name: "",
    hospital: "",
    diagnosis: "",
  });

  const [stage, setStage] = useState("intro"); // intro | form | waiting | chat
  const [consultId, setConsultId] = useState(null);

  const chatEndRef = useRef(null);

  const token = localStorage.getItem("token");

// decode JWT (simple way)
const payload = JSON.parse(atob(token.split(".")[1]));
const doctorEmail = payload.sub;

  // --------------------------------------------------
  // AUTO SCROLL
  // --------------------------------------------------
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // --------------------------------------------------
  // LOAD CONSULT + CHAT (ON MOUNT)
  // --------------------------------------------------
  useEffect(() => {
    const loadConsultAndChat = async () => {
      const email = localStorage.getItem("email");
      if (!email) return;

      try {
        const res = await fetch(
          `http://127.0.0.1:8000/consult/patient/${email}`
        );

        // 🔹 No consult yet → fresh intro
        if (!res.ok) {
          setMessages([
            {
              sender: "bot",
              text: "👋 Hey there! I’m your AI health assistant. How can I help you today?",
            },
          ]);
          setStage("intro");
          return;
        }

        const consult = await res.json();
        if (!consult || !consult._id) return;

        setConsultId(consult._id);

        setPatientData({
          patientId: consult.patient_id,
          name: consult.patient_name,
          hospital: consult.hospital,
          diagnosis: consult.diagnosis,
        });

        const savedChat = localStorage.getItem(`chat_${consult._id}`);

        // 🔒 CRITICAL: Restore chat if exists
        if (savedChat) {
          setMessages(JSON.parse(savedChat));
        } else {
          setMessages([
            {
              sender: "bot",
              text:
                consult.status === "pending"
                  ? "⏳ Your consult request is submitted. Please wait while admin assigns a doctor."
                  : "👩‍⚕️ A doctor has been assigned. You may start chatting.",
            },
          ]);
        }

        setStage(consult.status === "pending" ? "waiting" : "chat");
      } catch (err) {
        console.error("Failed to load consult/chat", err);
      }
    };

    loadConsultAndChat();
  }, []);

  // --------------------------------------------------
  // SAVE CHAT (PERSIST)
  // --------------------------------------------------
  useEffect(() => {
    if (!consultId || messages.length === 0) return;
    localStorage.setItem(`chat_${consultId}`, JSON.stringify(messages));
  }, [messages, consultId]);

  // --------------------------------------------------
  // POLL FOR DOCTOR ASSIGNMENT (NO RESET)
  // --------------------------------------------------
  useEffect(() => {
    if (!consultId || stage !== "waiting") return;

    const interval = setInterval(async () => {
      const email = localStorage.getItem("email");
      const res = await fetch(
        `http://127.0.0.1:8000/consult/patient/${email}`
      );

      if (!res.ok) return;

      const consult = await res.json();

      if (consult.status === "assigned") {
        setStage("chat");

        setMessages((prev) => [
          ...prev,
          {
            sender: "system",
            text: "👩‍⚕️ Doctor has been assigned. You can now chat.",
          },
        ]);
      }
    }, 5000); // every 5 seconds

    return () => clearInterval(interval);
  }, [consultId, stage]);

  // --------------------------------------------------
  // HANDLE USER MESSAGE
  // --------------------------------------------------
  const handleInputSubmit = (e) => {
    e.preventDefault();
    if (!userInput.trim()) return;

    setMessages((prev) => [...prev, { sender: "user", text: userInput }]);

    if (stage === "intro") {
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            sender: "bot",
            text:
              "Please provide your details: Patient ID, Name, Hospital, and Diagnosis.",
          },
        ]);
        setStage("form");
      }, 500);
    }

    if (stage === "waiting") {
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            sender: "bot",
            text:
              "⏳ Please wait. Admin will assign a doctor shortly.",
          },
        ]);
      }, 500);
    }

    setUserInput("");
  };

  // --------------------------------------------------
  // SUBMIT PATIENT DETAILS → CREATE CONSULT
  // --------------------------------------------------
  const handleFormSubmit = async (e) => {
    e.preventDefault();

    const { patientId, name, hospital, diagnosis } = patientData;
    if (!patientId || !name || !hospital || !diagnosis) {
      alert("Please fill all fields.");
      return;
    }

    try {
      await fetch("http://127.0.0.1:8000/consult/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patient_id: patientId,
          patient_name: name,
          email: localStorage.getItem("email"),
          hospital,
          diagnosis,
          symptoms: "Not provided",
          report_summary: "Initial consult request",
        }),
      });

      const email = localStorage.getItem("email");
      const consultRes = await fetch(
        `http://127.0.0.1:8000/consult/patient/${email}`
      );
      const consult = await consultRes.json();

      setConsultId(consult._id);

      setMessages((prev) => [
        ...prev,
        {
          sender: "user",
          text: `🧾 Patient Info:
ID: ${patientId}
Name: ${name}
Hospital: ${hospital}
Diagnosis: ${diagnosis}`,
        },
        {
          sender: "bot",
          text:
            "✅ Your request has been sent. Please wait while admin assigns a doctor.",
        },
      ]);

      setStage("waiting");
    } catch (err) {
      console.error(err);
      alert("Failed to submit consult request.");
    }
  };

  return (
    <div
      style={{
        maxWidth: 850,
        margin: "0 auto",
        background: "#fff",
        borderRadius: 12,
        boxShadow: "0 8px 28px rgba(0,0,0,0.06)",
        padding: 20,
        display: "flex",
        flexDirection: "column",
        height: "80vh",
      }}
    >
      {/* Back Button */}
      {backToDashboard && (
        <button
          onClick={backToDashboard}
          style={{
            alignSelf: "flex-start",
            background: "#e9ecef",
            color: "#333",
            border: "none",
            borderRadius: "8px",
            padding: "6px 14px",
            fontSize: "14px",
            cursor: "pointer",
            marginBottom: 10,
          }}
        >
          ← Back to Dashboard
        </button>
      )}

      {/* Chat Box */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "10px 16px",
          background: "#f8f9fa",
          borderRadius: 10,
          marginBottom: 10,
        }}
      >
        {messages.map((msg, idx) => (
          <div
            key={idx}
            style={{
              display: "flex",
              justifyContent:
                msg.sender === "user" ? "flex-end" : "flex-start",
              marginBottom: 10,
            }}
          >
            <div
              style={{
                background: msg.sender === "user" ? "#0d6efd" : "#e9ecef",
                color: msg.sender === "user" ? "#fff" : "#222",
                padding: "10px 14px",
                borderRadius:
                  msg.sender === "user"
                    ? "18px 18px 4px 18px"
                    : "18px 18px 18px 4px",
                maxWidth: "75%",
                whiteSpace: "pre-wrap",
              }}
            >
              {msg.text}
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      {/* Form or Input */}
      {stage === "form" ? (
        <form
          onSubmit={handleFormSubmit}
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 12,
            marginBottom: 8,
          }}
        >
          <input
            placeholder="Patient ID"
            value={patientData.patientId}
            onChange={(e) =>
              setPatientData({ ...patientData, patientId: e.target.value })
            }
            style={inputStyle}
          />
          <input
            placeholder="Name"
            value={patientData.name}
            onChange={(e) =>
              setPatientData({ ...patientData, name: e.target.value })
            }
            style={inputStyle}
          />
          <input
            placeholder="Hospital"
            value={patientData.hospital}
            onChange={(e) =>
              setPatientData({ ...patientData, hospital: e.target.value })
            }
            style={inputStyle}
          />
          <input
            placeholder="Diagnosis"
            value={patientData.diagnosis}
            onChange={(e) =>
              setPatientData({ ...patientData, diagnosis: e.target.value })
            }
            style={inputStyle}
          />
          <button
            type="submit"
            style={{
              gridColumn: "span 2",
              background: "#0d6efd",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              padding: "10px",
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            Submit Details
          </button>
        </form>
      ) : (
        <form onSubmit={handleInputSubmit} style={chatInputContainer}>
          <input
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="Type your message..."
            style={chatInput}
          />
          <button type="submit" style={sendBtn}>
            <Send size={18} />
          </button>
        </form>
      )}
    </div>
  );
}

/* ---------- Styles ---------- */
const inputStyle = {
  padding: "10px",
  borderRadius: 8,
  border: "1px solid #ccc",
  fontSize: 15,
};

const chatInputContainer = {
  display: "flex",
  gap: 8,
  borderTop: "1px solid #ddd",
  paddingTop: 8,
};

const chatInput = {
  flex: 1,
  padding: "10px 12px",
  borderRadius: 8,
  border: "1px solid #ccc",
  fontSize: 15,
  outline: "none",
};

const sendBtn = {
  background: "#0d6efd",
  color: "#fff",
  border: "none",
  borderRadius: 8,
  padding: "0 14px",
  cursor: "pointer",
};

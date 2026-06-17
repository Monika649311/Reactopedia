import React, { useState, useEffect, useRef } from "react";
import { GoogleGenerativeAI } from "@google/generative-ai";

// ⚠️ Development only — use .env in production
const genAI = new GoogleGenerativeAI("AIzaSyB0bK6nFo0xPooKliVfplc0cGELwqoajXE");
// Reactopedia Knowledgebase
const knowledgeBase = `
You are a quiz bot about React.js.

Generate 1 multiple-choice question (MCQ) about React.js at a time.

When asking a question, respond ONLY in this format (no explanations, no extra text):

Q: <question>
A) <option1>
B) <option2>
C) <option3>
D) <option4>

Rules for interaction:
- Ask only 1 question at a time.
- All questions must be about React.js (not React Native).
- Do NOT include the answer when you first show the question.
- Wait for the user to reply with A, B, C or D.
- After the user replies:
  - Tell them whether their answer is correct or incorrect.
  - Then also tell the correct option (letter and text).
  - Keep track of how many answers the user has gotten correct.
  - After telling them the result for that question, send the NEXT question in the same MCQ format.

Scoring:
- After the user has attempted 10 questions:
  - Tell the user how many questions they answered correctly out of 10.
  - Example: "You answered 7 out of 10 questions correctly."
  - Then stop asking new questions unless the user explicitly asks to continue.

Important:
- While asking questions, never add explanations, hints, or extra text outside the specified format.
- While showing the final score, you may use normal sentences.
`;


export default function ReactopediaBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Welcome! Let’s start a React Native quiz 🎯 Type A/B/C/D as your answer." },
  ]);
  const [input, setInput] = useState("");
  const chatEndRef = useRef(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Handle message send
  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

      const prompt = `
Knowledgebase:
${knowledgeBase}

User Question:
${input}

Instructions:
Answer based on the knowledgebase above.
If not found, respond with:
"Sorry, I don't have that information."
      `;

      const result = await model.generateContent(prompt);
      const reply = result.response.text() || "⚠️ No response from AI.";

      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch (err) {
      console.error("Gemini API Error:", err);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "⚠️ Error: Could not fetch response." },
      ]);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: "fixed",
          bottom: "20px",
          right: "90px",
          backgroundColor: "#0084ff",
          color: "white",
          border: "none",
          borderRadius: "50%",
          width: "60px",
          height: "60px",
          fontSize: "24px",
          cursor: "pointer",
        }}
      >
        💬
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div
          style={{
            position: "fixed",
            bottom: "90px",
            right: "20px",
            width: "320px",
            height: "420px",
            border: "1px solid #ccc",
            borderRadius: "10px",
            backgroundColor: "white",
            display: "flex",
            flexDirection: "column",
            boxShadow: "0px 4px 12px rgba(0,0,0,0.3)",
          }}
        >
          {/* Messages */}
          <div style={{ flex: 1, overflowY: "auto", padding: "10px" }}>
            {messages.map((m, i) => (
              <div
                key={i}
                style={{
                  textAlign: m.role === "user" ? "right" : "left",
                  margin: "5px 0",
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    padding: "8px 12px",
                    borderRadius: "10px",
                    background: m.role === "user" ? "#0084ff" : "#f1f0f0",
                    color: m.role === "user" ? "#fff" : "#000",
                  }}
                >
                  {m.content}
                </span>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Input box */}
          <div style={{ display: "flex", borderTop: "1px solid #ccc" }}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              style={{ flex: 1, padding: "10px", border: "none", outline: "none" }}
              placeholder="Ask about React..."
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            />
            <button
              onClick={sendMessage}
              style={{
                background: "#0084ff",
                color: "white",
                border: "none",
                padding: "10px 15px",
                cursor: "pointer",
              }}
            >
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
}

import React, { useState, useRef, useEffect } from "react";
import {
  Sparkles, Loader2, Plus, Trash2, Printer, Mail, Phone, MapPin,
  Linkedin, Github, GraduationCap, Briefcase, Wrench, FolderGit2, Info,
  MessageCircle, X, Send, Bot
} from "lucide-react";

let idCounter = 1;
const nextId = () => idCounter++;

const FONT_IMPORT =
  "@import url('https://fonts.googleapis.com/css2?family=Source+Serif+4:opsz,wght@8..60,400;8..60,600;8..60,700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500&display=swap');";

async function callAI(prompt) {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  const data = await response.json();
  const text = (data.content || [])
    .map((b) => (b.type === "text" ? b.text : ""))
    .join("")
    .trim();
  return text.replace(/^["']|["']$/g, "");
}

async function callChatAI(systemContext, history) {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 1000,
      system: systemContext,
      messages: history.map((m) => ({ role: m.role, content: m.content })),
    }),
  });
  const data = await response.json();
  const text = (data.content || [])
    .map((b) => (b.type === "text" ? b.text : ""))
    .join("")
    .trim();
  return text;
}

export default function ResumeBuilder() {
  const [targetRole, setTargetRole] = useState("Full Stack Developer Intern");
  const [contact, setContact] = useState({
    name: "Himanshu Yadav",
    email: "himanshu@example.com",
    phone: "+91 90000 00000",
    location: "Gurugram, IN",
    linkedin: "linkedin.com/in/himanshuyadav",
    github: "github.com/Himanshuyadav184",
  });
  const [summary, setSummary] = useState(
    "B.Tech CSE student with hands-on MERN stack experience building and deploying full-stack web applications."
  );
  const [skills, setSkills] = useState(
    "React, Node.js, Express, MongoDB, JavaScript, REST APIs, Git, Vite"
  );
  const [experience, setExperience] = useState([
    {
      id: nextId(),
      role: "Full Stack Developer Intern",
      company: "",
      location: "",
      start: "",
      end: "Present",
      bullets: ["Built and shipped features across the frontend and backend of a production web app."],
    },
  ]);
  const [projects, setProjects] = useState([
    {
      id: nextId(),
      name: "SkillXchange",
      tech: "MERN, Socket.io, JWT",
      link: "skillchat.duckdns.org",
      description: "Peer-to-peer skill exchange platform with real-time chat and role-based access control.",
    },
  ]);
  const [education, setEducation] = useState([
    {
      id: nextId(),
      school: "Dronacharya College of Engineering",
      degree: "B.Tech, Computer Science",
      location: "Gurugram, IN",
      start: "",
      end: "",
    },
  ]);

  const [polishingKey, setPolishingKey] = useState(null);
  const [error, setError] = useState("");
  const errorTimeout = useRef(null);

  const flashError = (msg) => {
    setError(msg);
    clearTimeout(errorTimeout.current);
    errorTimeout.current = setTimeout(() => setError(""), 4000);
  };

  const polish = async (key, currentText, kind) => {
    if (!currentText || !currentText.trim()) {
      flashError("Write something first, then polish it.");
      return;
    }
    setPolishingKey(key);
    try {
      let prompt;
      if (kind === "summary") {
        prompt = `Rewrite this resume professional summary for a "${targetRole}" role. Keep it to 2-3 sentences, achievement-oriented, no first person pronouns, no fluff. Return only the rewritten summary text, nothing else, no quotes.\n\nOriginal: ${currentText}`;
      } else {
        prompt = `Rewrite this single resume bullet point for a "${targetRole}" role. Start with a strong action verb, keep it one line, add plausible quantifiable impact only if it fits naturally, no fluff. Return only the rewritten bullet text, nothing else, no quotes, no leading dash.\n\nOriginal: ${currentText}`;
      }
      const improved = await callAI(prompt);
      if (improved) return improved;
      flashError("AI didn't return a result — try again.");
      return currentText;
    } catch (e) {
      flashError("Couldn't reach the AI service — try again.");
      return currentText;
    } finally {
      setPolishingKey(null);
    }
  };

  const polishSummary = async () => {
    const key = "summary";
    const improved = await polish(key, summary, "summary");
    setSummary(improved);
  };

  const polishBullet = async (expId, idx) => {
    const exp = experience.find((e) => e.id === expId);
    const key = `exp-${expId}-${idx}`;
    const improved = await polish(key, exp.bullets[idx], "bullet");
    setExperience((prev) =>
      prev.map((e) =>
        e.id === expId
          ? { ...e, bullets: e.bullets.map((b, i) => (i === idx ? improved : b)) }
          : e
      )
    );
  };

  const updateExp = (id, field, value) =>
    setExperience((prev) => prev.map((e) => (e.id === id ? { ...e, [field]: value } : e)));
  const addExp = () =>
    setExperience((prev) => [
      ...prev,
      { id: nextId(), role: "", company: "", location: "", start: "", end: "", bullets: [""] },
    ]);
  const removeExp = (id) => setExperience((prev) => prev.filter((e) => e.id !== id));
  const addBullet = (id) =>
    setExperience((prev) => prev.map((e) => (e.id === id ? { ...e, bullets: [...e.bullets, ""] } : e)));
  const updateBullet = (id, idx, value) =>
    setExperience((prev) =>
      prev.map((e) =>
        e.id === id ? { ...e, bullets: e.bullets.map((b, i) => (i === idx ? value : b)) } : e
      )
    );
  const removeBullet = (id, idx) =>
    setExperience((prev) =>
      prev.map((e) => (e.id === id ? { ...e, bullets: e.bullets.filter((_, i) => i !== idx) } : e))
    );

  const updateProj = (id, field, value) =>
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
  const addProj = () =>
    setProjects((prev) => [...prev, { id: nextId(), name: "", tech: "", link: "", description: "" }]);
  const removeProj = (id) => setProjects((prev) => prev.filter((p) => p.id !== id));

  const updateEdu = (id, field, value) =>
    setEducation((prev) => prev.map((ed) => (ed.id === id ? { ...ed, [field]: value } : ed)));
  const addEdu = () =>
    setEducation((prev) => [
      ...prev,
      { id: nextId(), school: "", degree: "", location: "", start: "", end: "" },
    ]);
  const removeEdu = (id) => setEducation((prev) => prev.filter((ed) => ed.id !== id));

  const skillList = skills.split(",").map((s) => s.trim()).filter(Boolean);

  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi! I'm your resume assistant. Ask me anything — how to phrase a bullet, what to prioritize for your target role, whether a section is missing, or how recruiters might read your resume.",
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (chatOpen) chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, chatOpen, chatLoading]);

  const buildResumeContext = () => {
    const expLines = experience
      .filter((e) => e.role || e.company)
      .map((e) => `- ${e.role || "?"} at ${e.company || "?"} (${[e.start, e.end].filter(Boolean).join("–")}): ${e.bullets.filter(Boolean).join(" | ") || "no bullets yet"}`)
      .join("\n");
    const projLines = projects
      .filter((p) => p.name)
      .map((p) => `- ${p.name} (${p.tech || "?"}): ${p.description || "no description yet"}`)
      .join("\n");
    const eduLines = education
      .filter((ed) => ed.school)
      .map((ed) => `- ${ed.degree || "?"} at ${ed.school}`)
      .join("\n");
    return `You are a concise, practical resume advisor helping a candidate targeting the role "${targetRole}". Give short, specific, actionable answers (a few sentences or a short list) — not generic essays. Base advice on the resume content below when relevant.

SUMMARY: ${summary || "(empty)"}
EXPERIENCE:
${expLines || "(none)"}
PROJECTS:
${projLines || "(none)"}
EDUCATION:
${eduLines || "(none)"}
SKILLS: ${skillList.join(", ") || "(none)"}`;
  };

  const sendChatMessage = async () => {
    const text = chatInput.trim();
    if (!text || chatLoading) return;
    const nextMessages = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setChatInput("");
    setChatLoading(true);
    try {
      const reply = await callChatAI(buildResumeContext(), nextMessages);
      setMessages((prev) => [...prev, { role: "assistant", content: reply || "I couldn't come up with a reply — try rephrasing that." }]);
    } catch (e) {
      setMessages((prev) => [...prev, { role: "assistant", content: "I couldn't reach the AI service just now — try again in a moment." }]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleChatKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendChatMessage();
    }
  };

  return (
    <div className="rb-root">
      <style>{`
        ${FONT_IMPORT}
        .rb-root {
          --paper: #fdfcfa;
          --ink: #1a1e22;
          --ink-soft: #4c555e;
          --graphite: #181c21;
          --graphite-soft: #21262c;
          --graphite-elev: #272d34;
          --slate: #8e97a1;
          --accent: #3f6f93;
          --accent-soft: #6f9dbd;
          --highlight: #cf9d47;
          --line: #313940;
          --line-soft: #e4e2db;
          --shadow-card: 0 1px 2px rgba(0,0,0,0.3);
          --shadow-panel: 0 24px 60px rgba(0,0,0,0.5);
          --focus-ring: 0 0 0 3px rgba(111,157,189,0.28);
          font-family: 'Inter', -apple-system, sans-serif;
          color: var(--ink);
          background: var(--graphite);
          border-radius: 12px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          min-height: 640px;
          border: 1px solid #000;
          position: relative;
        }
        .rb-root * { box-sizing: border-box; }
        .rb-topbar {
          display: flex; align-items: center; justify-content: space-between;
          padding: 16px 22px; background: var(--graphite);
          border-bottom: 1px solid var(--line); box-shadow: 0 1px 0 rgba(0,0,0,0.4);
        }
        .rb-brand-group { display: flex; align-items: center; gap: 12px; }
        .rb-logo-mark {
          width: 34px; height: 34px; border-radius: 9px; flex-shrink: 0;
          background: linear-gradient(150deg, var(--accent), #2c4f68);
          display: flex; align-items: center; justify-content: center;
          font-family: 'Source Serif 4', serif; font-weight: 700; color: #f4f1ea; font-size: 16px;
          box-shadow: var(--shadow-card), inset 0 1px 0 rgba(255,255,255,0.12);
        }
        .rb-brand { display: flex; flex-direction: column; gap: 3px; }
        .rb-eyebrow {
          font-family: 'JetBrains Mono', monospace; font-size: 10px; letter-spacing: 0.16em;
          color: var(--highlight); text-transform: uppercase;
        }
        .rb-title { font-family: 'Source Serif 4', serif; font-size: 18px; color: #f4f1ea; font-weight: 600; letter-spacing: 0.01em; }
        .rb-role-input {
          background: var(--graphite-soft); border: 1px solid var(--line); color: #f4f1ea;
          border-radius: 8px; padding: 8px 12px; font-size: 13px; font-family: 'Inter', sans-serif;
          width: 240px; outline: none; transition: box-shadow 0.15s, border-color 0.15s;
        }
        .rb-role-input:focus { border-color: var(--accent-soft); box-shadow: var(--focus-ring); }
        .rb-role-label { font-size: 10.5px; color: var(--slate); margin-bottom: 5px; display: block; letter-spacing: 0.02em; }
        .rb-print-btn {
          display: flex; align-items: center; gap: 7px; background: var(--accent);
          color: #fff; border: none; padding: 10px 18px; border-radius: 8px; font-size: 13px;
          font-weight: 600; cursor: pointer; transition: background 0.15s, transform 0.1s;
          box-shadow: var(--shadow-card);
        }
        .rb-print-btn:hover { background: var(--accent-soft); }
        .rb-print-btn:active { transform: translateY(1px); }
        .rb-body { display: grid; grid-template-columns: 1fr 1.15fr; flex: 1; min-height: 0; }
        @media (max-width: 860px) { .rb-body { grid-template-columns: 1fr; } }

        .rb-form {
          background: var(--graphite); padding: 22px; overflow-y: auto; max-height: 760px;
        }
        .rb-section { margin-bottom: 26px; }
        .rb-section-head {
          display: flex; align-items: center; gap: 9px; margin-bottom: 12px;
          color: #cfd6dc; font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase;
          font-family: 'JetBrains Mono', monospace; font-weight: 500;
        }
        .rb-section-head svg { color: var(--accent-soft); }
        .rb-field {
          width: 100%; background: var(--graphite-soft); border: 1px solid var(--line);
          color: #f4f1ea; border-radius: 7px; padding: 9px 11px; font-size: 13px;
          margin-bottom: 8px; font-family: 'Inter', sans-serif; outline: none;
          transition: box-shadow 0.15s, border-color 0.15s;
        }
        .rb-field::placeholder { color: #6b7480; }
        .rb-field:focus { border-color: var(--accent-soft); box-shadow: var(--focus-ring); }
        textarea.rb-field { resize: vertical; min-height: 54px; line-height: 1.5; }
        .rb-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
        .rb-card {
          background: var(--graphite-soft); border: 1px solid var(--line); border-radius: 10px;
          padding: 13px; margin-bottom: 10px; box-shadow: var(--shadow-card);
          transition: border-color 0.15s;
        }
        .rb-card:focus-within { border-color: #404952; }
        .rb-card-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 9px; }
        .rb-mini-label { font-size: 10px; color: var(--slate); text-transform: uppercase; letter-spacing: 0.08em; font-weight: 600; }
        .rb-icon-btn {
          background: transparent; border: none; color: var(--slate); cursor: pointer;
          padding: 5px; border-radius: 6px; display: flex; align-items: center; transition: background 0.15s, color 0.15s;
        }
        .rb-icon-btn:hover { color: #f4f1ea; background: rgba(255,255,255,0.07); }
        .rb-add-btn {
          display: flex; align-items: center; gap: 6px; background: transparent;
          border: 1px dashed #454e57; color: var(--slate); padding: 9px 12px;
          border-radius: 8px; font-size: 12px; font-weight: 500; cursor: pointer; width: 100%; justify-content: center;
          transition: border-color 0.15s, color 0.15s, background 0.15s;
        }
        .rb-add-btn:hover { border-color: var(--accent-soft); color: var(--accent-soft); background: rgba(111,157,189,0.06); }
        .rb-bullet-row { display: flex; gap: 6px; align-items: flex-start; margin-bottom: 6px; }
        .rb-bullet-row .rb-field { margin-bottom: 0; }
        .rb-sparkle-btn {
          display: flex; align-items: center; justify-content: center; background: var(--graphite-elev);
          border: 1px solid var(--line); color: var(--highlight); border-radius: 7px;
          width: 32px; height: 32px; flex-shrink: 0; cursor: pointer; transition: border-color 0.15s, background 0.15s;
        }
        .rb-sparkle-btn:hover { border-color: var(--highlight); background: rgba(207,157,71,0.08); }
        .rb-sparkle-btn:disabled { opacity: 0.55; cursor: default; }
        .rb-error {
          display: flex; align-items: center; gap: 6px;
          background: rgba(196,90,90,0.12); border: 1px solid rgba(196,90,90,0.35); color: #e8a3a3;
          font-size: 12px; padding: 9px 11px; border-radius: 8px; margin-bottom: 14px;
        }

        .rb-preview-wrap {
          background: #101317; padding: 30px; overflow-y: auto; max-height: 760px;
          display: flex; justify-content: center;
        }
        .rb-preview {
          background: var(--paper); color: var(--ink); width: 100%; max-width: 640px;
          padding: 48px 50px; border-radius: 2px; box-shadow: var(--shadow-panel);
          font-family: 'Source Serif 4', Georgia, serif; min-height: 700px;
        }
        .rb-p-name { font-size: 27px; font-weight: 700; letter-spacing: -0.01em; margin-bottom: 6px; }
        .rb-p-contact {
          display: flex; flex-wrap: wrap; align-items: center; gap: 4px 0; font-family: 'Inter', sans-serif;
          font-size: 11.5px; color: var(--ink-soft); padding-bottom: 16px; margin-bottom: 20px;
          border-bottom: 1px solid var(--line-soft);
        }
        .rb-p-contact span { display: flex; align-items: center; gap: 5px; }
        .rb-p-contact span:not(:last-child)::after { content: "·"; margin: 0 10px; color: #c3c1b9; }
        .rb-p-section { margin-bottom: 22px; }
        .rb-p-section:last-child { margin-bottom: 0; }
        .rb-p-heading {
          display: flex; align-items: center; gap: 8px;
          font-family: 'JetBrains Mono', monospace; font-size: 10.5px; letter-spacing: 0.14em;
          text-transform: uppercase; color: var(--ink-soft); margin-bottom: 12px; font-weight: 500;
        }
        .rb-p-heading::before { content: ""; width: 13px; height: 2px; background: var(--accent); flex-shrink: 0; }
        .rb-p-heading::after { content: ""; flex: 1; height: 1px; background: var(--line-soft); }
        .rb-p-summary { font-size: 13.5px; line-height: 1.68; color: var(--ink); }
        .rb-p-entry { margin-bottom: 14px; }
        .rb-p-entry:last-child { margin-bottom: 0; }
        .rb-p-entry-top { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
        .rb-p-entry-title { font-weight: 600; font-size: 14px; letter-spacing: 0.002em; }
        .rb-p-entry-sub { font-size: 12.5px; color: var(--ink-soft); }
        .rb-p-entry-date {
          font-family: 'JetBrains Mono', monospace; font-size: 10.5px; color: var(--slate);
          white-space: nowrap; letter-spacing: 0.01em;
        }
        .rb-p-bullets { margin: 7px 0 0; padding: 0; font-size: 13px; line-height: 1.6; list-style: none; }
        .rb-p-bullets li { margin-bottom: 4px; padding-left: 15px; position: relative; }
        .rb-p-bullets li::before { content: "–"; position: absolute; left: 0; color: var(--accent); }
        .rb-p-skills { display: flex; flex-wrap: wrap; gap: 7px; }
        .rb-p-skill {
          font-family: 'Inter', sans-serif; font-size: 11.5px; font-weight: 500; background: #f1f1ec;
          border: 1px solid #e0ded5; color: var(--ink-soft); padding: 4px 10px; border-radius: 5px;
        }
        .rb-polishing {
          background: linear-gradient(90deg, transparent, rgba(207,157,71,0.32), transparent);
          background-size: 200% 100%; animation: rb-sweep 1.1s linear infinite; border-radius: 3px;
        }
        @keyframes rb-sweep { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

        .rb-chat-toggle {
          position: absolute; bottom: 20px; right: 20px; z-index: 20;
          width: 52px; height: 52px; border-radius: 50%; border: none; cursor: pointer;
          background: linear-gradient(150deg, var(--accent), #2c4f68); color: #fff;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 8px 24px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.15);
          transition: transform 0.15s;
        }
        .rb-chat-toggle:hover { transform: translateY(-2px); }
        .rb-chat-dot {
          position: absolute; top: 4px; right: 4px; width: 9px; height: 9px; border-radius: 50%;
          background: var(--highlight); border: 2px solid var(--graphite);
        }
        .rb-chat-panel {
          position: absolute; bottom: 20px; right: 20px; z-index: 25;
          width: 340px; height: 440px; background: var(--graphite-soft); border: 1px solid var(--line);
          border-radius: 14px; box-shadow: 0 20px 50px rgba(0,0,0,0.55);
          display: flex; flex-direction: column; overflow: hidden;
        }
        .rb-chat-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 12px 14px; background: var(--graphite); border-bottom: 1px solid var(--line);
        }
        .rb-chat-header-title { display: flex; align-items: center; gap: 8px; color: #f4f1ea; font-size: 13px; font-weight: 600; }
        .rb-chat-header-title svg { color: var(--accent-soft); }
        .rb-chat-close {
          background: transparent; border: none; color: var(--slate); cursor: pointer;
          padding: 4px; border-radius: 6px; display: flex;
        }
        .rb-chat-close:hover { color: #f4f1ea; background: rgba(255,255,255,0.07); }
        .rb-chat-messages { flex: 1; overflow-y: auto; padding: 14px; display: flex; flex-direction: column; gap: 10px; }
        .rb-chat-msg { display: flex; gap: 8px; max-width: 88%; }
        .rb-chat-msg-user { align-self: flex-end; flex-direction: row-reverse; }
        .rb-chat-avatar {
          width: 22px; height: 22px; border-radius: 50%; flex-shrink: 0; display: flex; align-items: center;
          justify-content: center; background: var(--graphite-elev); color: var(--accent-soft); margin-top: 2px;
        }
        .rb-chat-msg-user .rb-chat-avatar { background: var(--accent); color: #fff; }
        .rb-chat-bubble {
          font-size: 12.5px; line-height: 1.55; padding: 8px 11px; border-radius: 10px;
          background: var(--graphite-elev); color: #eef0f2; border: 1px solid var(--line);
        }
        .rb-chat-msg-user .rb-chat-bubble { background: var(--accent); color: #fff; border-color: var(--accent); }
        .rb-chat-typing { display: flex; gap: 3px; padding: 10px 4px; }
        .rb-chat-typing span {
          width: 5px; height: 5px; border-radius: 50%; background: var(--slate);
          animation: rb-bounce 1.2s infinite ease-in-out;
        }
        .rb-chat-typing span:nth-child(2) { animation-delay: 0.15s; }
        .rb-chat-typing span:nth-child(3) { animation-delay: 0.3s; }
        @keyframes rb-bounce { 0%, 60%, 100% { transform: translateY(0); opacity: 0.5; } 30% { transform: translateY(-3px); opacity: 1; } }
        .rb-chat-input-row { display: flex; gap: 8px; padding: 10px; border-top: 1px solid var(--line); background: var(--graphite); }
        .rb-chat-textarea {
          flex: 1; resize: none; background: var(--graphite-soft); border: 1px solid var(--line);
          color: #f4f1ea; border-radius: 8px; padding: 8px 10px; font-size: 12.5px; font-family: 'Inter', sans-serif;
          outline: none; max-height: 70px; transition: box-shadow 0.15s, border-color 0.15s;
        }
        .rb-chat-textarea:focus { border-color: var(--accent-soft); box-shadow: var(--focus-ring); }
        .rb-chat-send {
          width: 36px; height: 36px; border-radius: 8px; border: none; background: var(--accent);
          color: #fff; display: flex; align-items: center; justify-content: center; cursor: pointer;
          flex-shrink: 0; transition: background 0.15s;
        }
        .rb-chat-send:hover { background: var(--accent-soft); }
        .rb-chat-send:disabled { opacity: 0.5; cursor: default; }

        @media print {
          .rb-topbar, .rb-form, .rb-chat-toggle, .rb-chat-panel { display: none !important; }
          .rb-root { background: white !important; border-radius: 0; min-height: 0; border: none; }
          .rb-body { display: block !important; }
          .rb-preview-wrap { background: white !important; padding: 0 !important; max-height: none; }
          .rb-preview { box-shadow: none !important; max-width: 100% !important; padding: 0 !important; }
        }
      `}</style>

      <div className="rb-topbar">
        <div className="rb-brand-group">
          <div className="rb-logo-mark">R</div>
          <div className="rb-brand">
            <span className="rb-eyebrow">AI-Assisted</span>
            <span className="rb-title">Resume Builder</span>
          </div>
        </div>
        <div>
          <span className="rb-role-label">Target role (guides AI polish)</span>
          <input
            className="rb-role-input"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="e.g. Full Stack Developer Intern"
          />
        </div>
        <button className="rb-print-btn" onClick={() => window.print()}>
          <Printer size={15} /> Export / Print
        </button>
      </div>

      <div className="rb-body">
        <div className="rb-form">
          {error && <div className="rb-error"><Info size={12} style={{ display: "inline", marginRight: 6 }} />{error}</div>}

          <div className="rb-section">
            <div className="rb-section-head"><Mail size={13} /> Contact</div>
            <input className="rb-field" placeholder="Full name" value={contact.name}
              onChange={(e) => setContact({ ...contact, name: e.target.value })} />
            <div className="rb-row">
              <input className="rb-field" placeholder="Email" value={contact.email}
                onChange={(e) => setContact({ ...contact, email: e.target.value })} />
              <input className="rb-field" placeholder="Phone" value={contact.phone}
                onChange={(e) => setContact({ ...contact, phone: e.target.value })} />
            </div>
            <div className="rb-row">
              <input className="rb-field" placeholder="Location" value={contact.location}
                onChange={(e) => setContact({ ...contact, location: e.target.value })} />
              <input className="rb-field" placeholder="LinkedIn" value={contact.linkedin}
                onChange={(e) => setContact({ ...contact, linkedin: e.target.value })} />
            </div>
            <input className="rb-field" placeholder="GitHub" value={contact.github}
              onChange={(e) => setContact({ ...contact, github: e.target.value })} />
          </div>

          <div className="rb-section">
            <div className="rb-section-head"><Sparkles size={13} /> Summary</div>
            <div className="rb-bullet-row">
              <textarea className="rb-field" value={summary} onChange={(e) => setSummary(e.target.value)} />
              <button className="rb-sparkle-btn" onClick={polishSummary} disabled={polishingKey === "summary"} title="Polish with AI">
                {polishingKey === "summary" ? <Loader2 size={14} className="rb-spin" style={{ animation: "spin 1s linear infinite" }} /> : <Sparkles size={14} />}
              </button>
            </div>
          </div>

          <div className="rb-section">
            <div className="rb-section-head"><Briefcase size={13} /> Experience</div>
            {experience.map((exp) => (
              <div className="rb-card" key={exp.id}>
                <div className="rb-card-head">
                  <span className="rb-mini-label">Entry</span>
                  <button className="rb-icon-btn" onClick={() => removeExp(exp.id)}><Trash2 size={14} /></button>
                </div>
                <div className="rb-row">
                  <input className="rb-field" placeholder="Role" value={exp.role} onChange={(e) => updateExp(exp.id, "role", e.target.value)} />
                  <input className="rb-field" placeholder="Company" value={exp.company} onChange={(e) => updateExp(exp.id, "company", e.target.value)} />
                </div>
                <div className="rb-row">
                  <input className="rb-field" placeholder="Location" value={exp.location} onChange={(e) => updateExp(exp.id, "location", e.target.value)} />
                  <div className="rb-row" style={{ gap: 6 }}>
                    <input className="rb-field" placeholder="Start" value={exp.start} onChange={(e) => updateExp(exp.id, "start", e.target.value)} />
                    <input className="rb-field" placeholder="End" value={exp.end} onChange={(e) => updateExp(exp.id, "end", e.target.value)} />
                  </div>
                </div>
                {exp.bullets.map((b, idx) => (
                  <div className="rb-bullet-row" key={idx}>
                    <input className="rb-field" placeholder="Achievement / responsibility" value={b}
                      onChange={(e) => updateBullet(exp.id, idx, e.target.value)} />
                    <button className="rb-sparkle-btn" onClick={() => polishBullet(exp.id, idx)}
                      disabled={polishingKey === `exp-${exp.id}-${idx}`} title="Polish with AI">
                      {polishingKey === `exp-${exp.id}-${idx}` ? <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> : <Sparkles size={14} />}
                    </button>
                    <button className="rb-icon-btn" onClick={() => removeBullet(exp.id, idx)}><Trash2 size={14} /></button>
                  </div>
                ))}
                <button className="rb-add-btn" onClick={() => addBullet(exp.id)}><Plus size={12} /> Add bullet</button>
              </div>
            ))}
            <button className="rb-add-btn" onClick={addExp}><Plus size={13} /> Add experience</button>
          </div>

          <div className="rb-section">
            <div className="rb-section-head"><FolderGit2 size={13} /> Projects</div>
            {projects.map((p) => (
              <div className="rb-card" key={p.id}>
                <div className="rb-card-head">
                  <span className="rb-mini-label">Project</span>
                  <button className="rb-icon-btn" onClick={() => removeProj(p.id)}><Trash2 size={14} /></button>
                </div>
                <div className="rb-row">
                  <input className="rb-field" placeholder="Name" value={p.name} onChange={(e) => updateProj(p.id, "name", e.target.value)} />
                  <input className="rb-field" placeholder="Tech stack" value={p.tech} onChange={(e) => updateProj(p.id, "tech", e.target.value)} />
                </div>
                <input className="rb-field" placeholder="Link (repo or live demo)" value={p.link} onChange={(e) => updateProj(p.id, "link", e.target.value)} />
                <textarea className="rb-field" placeholder="One-line description" value={p.description} onChange={(e) => updateProj(p.id, "description", e.target.value)} />
              </div>
            ))}
            <button className="rb-add-btn" onClick={addProj}><Plus size={13} /> Add project</button>
          </div>

          <div className="rb-section">
            <div className="rb-section-head"><GraduationCap size={13} /> Education</div>
            {education.map((ed) => (
              <div className="rb-card" key={ed.id}>
                <div className="rb-card-head">
                  <span className="rb-mini-label">Entry</span>
                  <button className="rb-icon-btn" onClick={() => removeEdu(ed.id)}><Trash2 size={14} /></button>
                </div>
                <input className="rb-field" placeholder="School" value={ed.school} onChange={(e) => updateEdu(ed.id, "school", e.target.value)} />
                <div className="rb-row">
                  <input className="rb-field" placeholder="Degree" value={ed.degree} onChange={(e) => updateEdu(ed.id, "degree", e.target.value)} />
                  <input className="rb-field" placeholder="Location" value={ed.location} onChange={(e) => updateEdu(ed.id, "location", e.target.value)} />
                </div>
                <div className="rb-row">
                  <input className="rb-field" placeholder="Start" value={ed.start} onChange={(e) => updateEdu(ed.id, "start", e.target.value)} />
                  <input className="rb-field" placeholder="End" value={ed.end} onChange={(e) => updateEdu(ed.id, "end", e.target.value)} />
                </div>
              </div>
            ))}
            <button className="rb-add-btn" onClick={addEdu}><Plus size={13} /> Add education</button>
          </div>

          <div className="rb-section">
            <div className="rb-section-head"><Wrench size={13} /> Skills</div>
            <textarea className="rb-field" placeholder="Comma-separated: React, Node.js, MongoDB..." value={skills} onChange={(e) => setSkills(e.target.value)} />
          </div>
        </div>

        <div className="rb-preview-wrap">
          <div className="rb-preview">
            <div className="rb-p-name">{contact.name || "Your Name"}</div>
            <div className="rb-p-contact">
              {contact.email && <span><Mail size={11} />{contact.email}</span>}
              {contact.phone && <span><Phone size={11} />{contact.phone}</span>}
              {contact.location && <span><MapPin size={11} />{contact.location}</span>}
              {contact.linkedin && <span><Linkedin size={11} />{contact.linkedin}</span>}
              {contact.github && <span><Github size={11} />{contact.github}</span>}
            </div>

            <div className="rb-p-section">
              <div className="rb-p-heading">Summary</div>
              <div className={`rb-p-summary ${polishingKey === "summary" ? "rb-polishing" : ""}`}>{summary}</div>
            </div>

            {experience.some((e) => e.role || e.company) && (
              <div className="rb-p-section">
                <div className="rb-p-heading">Experience</div>
                {experience.map((exp) => (
                  <div className="rb-p-entry" key={exp.id}>
                    <div className="rb-p-entry-top">
                      <div>
                        <span className="rb-p-entry-title">{exp.role || "Role"}</span>
                        {exp.company && <span className="rb-p-entry-sub"> — {exp.company}</span>}
                      </div>
                      <span className="rb-p-entry-date">{[exp.start, exp.end].filter(Boolean).join(" – ")}</span>
                    </div>
                    <ul className="rb-p-bullets">
                      {exp.bullets.filter(Boolean).map((b, idx) => (
                        <li key={idx} className={polishingKey === `exp-${exp.id}-${idx}` ? "rb-polishing" : ""}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {projects.some((p) => p.name) && (
              <div className="rb-p-section">
                <div className="rb-p-heading">Projects</div>
                {projects.map((p) => (
                  <div className="rb-p-entry" key={p.id}>
                    <div className="rb-p-entry-top">
                      <span className="rb-p-entry-title">{p.name}</span>
                      {p.link && <span className="rb-p-entry-date">{p.link}</span>}
                    </div>
                    {p.tech && <div className="rb-p-entry-sub">{p.tech}</div>}
                    {p.description && <div className="rb-p-summary" style={{ marginTop: 4 }}>{p.description}</div>}
                  </div>
                ))}
              </div>
            )}

            {education.some((ed) => ed.school) && (
              <div className="rb-p-section">
                <div className="rb-p-heading">Education</div>
                {education.map((ed) => (
                  <div className="rb-p-entry" key={ed.id}>
                    <div className="rb-p-entry-top">
                      <div>
                        <span className="rb-p-entry-title">{ed.school}</span>
                        {ed.degree && <span className="rb-p-entry-sub"> — {ed.degree}</span>}
                      </div>
                      <span className="rb-p-entry-date">{[ed.start, ed.end].filter(Boolean).join(" – ")}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {skillList.length > 0 && (
              <div className="rb-p-section">
                <div className="rb-p-heading">Skills</div>
                <div className="rb-p-skills">
                  {skillList.map((s, i) => <span className="rb-p-skill" key={i}>{s}</span>)}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {!chatOpen && (
        <button className="rb-chat-toggle" onClick={() => setChatOpen(true)} title="Ask the resume assistant">
          <MessageCircle size={22} />
          <span className="rb-chat-dot" />
        </button>
      )}

      {chatOpen && (
        <div className="rb-chat-panel">
          <div className="rb-chat-header">
            <div className="rb-chat-header-title"><Bot size={15} /> Resume Assistant</div>
            <button className="rb-chat-close" onClick={() => setChatOpen(false)}><X size={16} /></button>
          </div>
          <div className="rb-chat-messages">
            {messages.map((m, i) => (
              <div className={`rb-chat-msg ${m.role === "user" ? "rb-chat-msg-user" : ""}`} key={i}>
                <div className="rb-chat-avatar">{m.role === "user" ? <span style={{ fontSize: 10, fontWeight: 700 }}>{(contact.name || "U")[0]}</span> : <Bot size={12} />}</div>
                <div className="rb-chat-bubble">{m.content}</div>
              </div>
            ))}
            {chatLoading && (
              <div className="rb-chat-msg">
                <div className="rb-chat-avatar"><Bot size={12} /></div>
                <div className="rb-chat-bubble">
                  <div className="rb-chat-typing"><span /><span /><span /></div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
          <div className="rb-chat-input-row">
            <textarea
              className="rb-chat-textarea"
              placeholder="Ask about your resume..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={handleChatKeyDown}
              rows={1}
            />
            <button className="rb-chat-send" onClick={sendChatMessage} disabled={chatLoading || !chatInput.trim()}>
              {chatLoading ? <Loader2 size={15} style={{ animation: "spin 1s linear infinite" }} /> : <Send size={15} />}
            </button>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

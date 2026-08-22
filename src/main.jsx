import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { AnimatePresence, motion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import html2canvas from "html2canvas";
import "./styles.css";

const SITE_URL = import.meta.env.VITE_SITE_URL || window.location.origin;
const EMAIL_ENDPOINT = import.meta.env.VITE_EMAIL_ENDPOINT || "/api/send-rakhi";

const questions = [
  ["Will you be my annoying-but-awesome elder brother forever? 😜❤️", "Nope! 😭 The brother contract says YES only!", "hearts"],
  ["Will you always save me from my silly problems, even when I create them myself? 😂💕", "ERROR 404: 'NO' not found 😂", "laugh"],
  ["Will you continue teasing me just because you know I'll never stop loving you? 🥹❤️", "Nice try, Anna! 😭❤️", "tease"],
  ["Will you always be there when your little sister needs her big brother? 🤗💖", "Brother protection system requires YES 🛡️😂", "hug"],
  ["Will you promise that no matter how much life changes, our bond will never change? 🫶✨", "Warning! Our bond refuses this answer 🚨💖", "infinity"],
  ["Will you keep protecting, supporting and believing in me even when I doubt myself? 🥺❤️", "NO has been rejected by the Sister Council 😤❤️", "shield"],
  ["Will you always remember that behind all my teasing, arguments and drama is a sister who loves you more than she can explain? 💗", "Are you sure?! Hepzi is crying now 😭", "letters"],
  ["Will you promise that no distance, time or life change will ever make me stop being your little sister? 🌎❤️", "Distance can't delete this option. Try YES! 🌎❤️", "earth"],
  ["Will you always keep a special place in your heart for your Hepzi, no matter where life takes us? 🥹💞", "NO button has officially resigned. 😂💗", "lock"],
  ["Naveen, will you promise to be my brother forever — in every chapter of my life, through every distance, every celebration, every difficult day and every beautiful moment? ❤️🥹", "System error: Naveen is legally required to say YES forever! 😂❤️", "forever"]
];

const reactions = {
  hearts: ["❤️","💗","💕","💖","💓"],
  laugh: ["😂","🤣","😆","💛"],
  tease: ["😜","😉","🥹","❤️"],
  hug: ["🤗","🫂","❤️"],
  infinity: ["♾️","💖","✨","❤️"],
  shield: ["🛡️","❤️","✨"],
  letters: ["💌","💖","✨","💕"],
  earth: ["🌎","❤️","✨"],
  lock: ["💝","🔐","❤️","✨"],
  forever: ["❤️","💖","💕","✨","🎊","🎉","🪢"]
};

function burst(kind, count = 24) {
  const items = reactions[kind] || reactions.hearts;
  return Array.from({ length: count }, (_, i) => ({
    id: `${Date.now()}-${i}`,
    emoji: items[i % items.length],
    x: Math.random() * 100,
    delay: Math.random() * 0.35,
    size: 20 + Math.random() * 28
  }));
}

function App() {
  const [page, setPage] = useState("welcome");
  const [question, setQuestion] = useState(0);
  const [effects, setEffects] = useState([]);
  const [noMessage, setNoMessage] = useState("");
  const [photo, setPhoto] = useState(null);
  const [cameraError, setCameraError] = useState("");
  const [sending, setSending] = useState(false);
  const [sendStatus, setSendStatus] = useState("");
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const showEffect = (kind) => {
    setEffects(burst(kind, kind === "forever" ? 90 : 28));
    window.setTimeout(() => setEffects([]), kind === "forever" ? 2600 : 1700);
  };

  const yes = () => {
    const q = questions[question];
    showEffect(q[2]);
    window.setTimeout(() => {
      if (question === questions.length - 1) setPage("final");
      else setQuestion(v => v + 1);
    }, question === 9 ? 2400 : 1500);
  };

  const no = () => {
    const messages = [
      "😭 How could you do this to your little sister?!",
      questions[question][1],
      "Hepzi's tiny sister heart has rejected that answer. 🥹❤️"
    ];
    setNoMessage(messages[Math.floor(Math.random() * messages.length)]);
    window.setTimeout(() => setNoMessage(""), 1600);
  };

  const startCamera = async () => {
    setCameraError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch {
      setCameraError("Camera access was unavailable. Please allow camera permission or use the photo-upload fallback below.");
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !video.videoWidth) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0);
    setPhoto(canvas.toDataURL("image/png"));
    streamRef.current?.getTracks().forEach(t => t.stop());
  };

  const onUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhoto(reader.result);
    reader.readAsDataURL(file);
  };

  const downloadCard = async () => {
    const node = document.getElementById("rakhi-card");
    if (!node) return;
    const canvas = await html2canvas(node, { backgroundColor: "#fff5fb", scale: 2 });
    const a = document.createElement("a");
    a.download = "Naveen-Rakhi-Acceptance.png";
    a.href = canvas.toDataURL("image/png");
    a.click();
  };

  const sendAcceptance = async () => {
    if (!photo) return;
    setSending(true);
    setSendStatus("");
    try {
      const response = await fetch(EMAIL_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: "grace15122001@gmail.com",
          subject: "Naveen's Rakhi Acceptance ❤️ — 26th",
          body: "Naveen has officially accepted Hepzi's Rakhi! ❤️\n\nRaksha Bandhan — 26th\n\nForever brother. Forever sister. Forever bond. 💕",
          imageDataUrl: photo
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Email service failed.");
      setSendStatus("Sent successfully! 💌");
    } catch (err) {
      setSendStatus(`Email could not be sent: ${err.message}`);
    } finally {
      setSending(false);
    }
  };

  useEffect(() => () => streamRef.current?.getTracks().forEach(t => t.stop()), []);

  return (
    <main className="app">
      <div className="background-orbs" aria-hidden="true">
        <span/><span/><span/><span/>
      </div>

      <AnimatePresence>
        {effects.map(e => (
          <motion.span
            className="effect"
            key={e.id}
            initial={{ opacity: 0, y: "90vh", x: `${e.x}vw`, scale: 0.4, rotate: 0 }}
            animate={{ opacity: [0,1,1,0], y: "-10vh", x: `${e.x + (Math.random()*20-10)}vw`, scale: [0.4,1.25,1], rotate: [0, 180, 360] }}
            transition={{ duration: 1.6 + Math.random(), delay: e.delay, ease: "easeOut" }}
            style={{ fontSize: e.size }}
          >{e.emoji}</motion.span>
        ))}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {page === "welcome" && (
          <motion.section className="screen hero" key="welcome" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
            <div className="garland">🌸 ✨ 🪢 ✨ 🌸</div>
            <p className="eyebrow">A little surprise from your little sister</p>
            <h1>A Special Rakhi Surprise for My Forever Brother ❤️</h1>
            <div className="names">Naveen <span>❤️</span> Hepzi</div>
            <p className="lead">Raksha Bandhan is traditionally celebrated on the 28th, but this year Hepzi is tying your Rakhi on the <b>26th</b> because her favourite Anna won't be available on the 28th. 🥹🪢</p>
            <button className="primary" onClick={() => { showEffect("hearts"); setTimeout(() => setPage("intro"), 500); }}>Open Your Rakhi Surprise 🎁</button>
          </motion.section>
        )}

        {page === "intro" && (
          <motion.section className="screen card" key="intro" initial={{x:40,opacity:0}} animate={{x:0,opacity:1}} exit={{x:-40,opacity:0}}>
            <div className="sticker">👧🏻 💗 👦🏻</div>
            <h2>Dear Naveen,</h2>
            <p>Some bonds are not chosen by us — they are gifts we are lucky enough to receive.</p>
            <p>And having you as my elder brother is one of the sweetest gifts in my life.</p>
            <p>So before I tie this Rakhi, I have <b>10 very important questions</b> for you...</p>
            <h3>Ready, Anna? 😌❤️</h3>
            <button className="primary" onClick={() => setPage("questions")}>Let's Begin 💕</button>
          </motion.section>
        )}

        {page === "questions" && (
          <motion.section className="screen question-screen" key={`q-${question}`} initial={{opacity:0, scale:.96}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:1.03}}>
            <div className="progress-wrap">
              <div>Question {question + 1} of 10 ❤️</div>
              <div className="progress"><span style={{width:`${((question+1)/10)*100}%`}} /></div>
            </div>
            <div className="question-card">
              <div className="question-number">{String(question+1).padStart(2,"0")}</div>
              <h2>{questions[question][0]}</h2>
              <div className="buttons">
                <button className="yes" onClick={yes}>YES ❤️</button>
                <button className="no" onClick={no}>NO 😭</button>
              </div>
              <p className="hint">Psst... there is only one correct answer, Anna. 😌</p>
            </div>
            <AnimatePresence>
              {noMessage && (
                <motion.div className="popup" initial={{y:20,opacity:0}} animate={{y:0,opacity:1}} exit={{y:20,opacity:0}}>
                  {noMessage}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.section>
        )}

        {page === "final" && (
          <motion.section className="screen final" key="final" initial={{opacity:0}} animate={{opacity:1}}>
            <div className="fireworks">🎊 ✨ 🎉 ✨ 🎊</div>
            <div className="score">10/10 — You passed! ❤️🎉</div>
            <h1>Congratulations, Naveen!</h1>
            <h2>You are officially Hepzi's <span>FOREVER BROTHER ❤️</span></h2>
            <div className="hug">👧🏻 🫂 👦🏻</div>
            <p>Thank you for being my elder brother, my protector, my partner in teasing, and one of the most precious people in my life.</p>
            <p>No matter how old we grow or how far life takes us, I'll always be your little sister.</p>
            <p><b>Happy Raksha Bandhan, Naveen. ❤️</b><br/>Love,<br/><b>Hepzi 💕</b></p>
            <button className="primary" onClick={() => { setPage("rakhi"); startCamera(); }}>One Last Thing, Anna... ❤️</button>
            <button className="text-button" onClick={() => {setQuestion(0);setPage("welcome")}}>Restart Surprise ↻</button>
          </motion.section>
        )}

        {page === "rakhi" && (
          <motion.section className="screen rakhi" key="rakhi" initial={{opacity:0}} animate={{opacity:1}}>
            <h1>One Last Thing, Anna... ❤️</h1>
            <p>To officially accept this Rakhi from your little sister, tap your photo below. 📸❤️</p>

            {!photo ? (
              <div className="camera-box">
                <video ref={videoRef} autoPlay playsInline muted />
                <div className="camera-label">📸 TAP HERE TO ACCEPT YOUR RAKHI</div>
                <button className="primary" onClick={capturePhoto}>❤️ Accept Rakhi</button>
                <label className="secondary">
                  📁 Choose a Photo
                  <input type="file" accept="image/*" onChange={onUpload} hidden />
                </label>
                {cameraError && <p className="error">{cameraError}</p>}
              </div>
            ) : (
              <>
                <div id="rakhi-card" className="rakhi-card">
                  <div className="card-decoration">🌸 ✨ 🪢 ✨ 🌸</div>
                  <img src={photo} alt="Naveen's Rakhi acceptance" />
                  <div className="overlay-rakhi">🪢❤️</div>
                  <h2>Naveen ❤️</h2>
                  <p>Accepted Hepzi's Rakhi</p>
                  <p>26th — Raksha Bandhan</p>
                  <div className="card-decoration">💕 ✨ 💕</div>
                </div>
                <div className="action-row">
                  <button className="primary" onClick={sendAcceptance} disabled={sending}>{sending ? "Sending... 💌" : "Send My Rakhi Acceptance 💌"}</button>
                  <button className="secondary" onClick={() => {setPhoto(null);startCamera();}}>📸 Retake Photo</button>
                  <button className="secondary" onClick={downloadCard}>Download PNG</button>
                </div>
                {sendStatus && <p className={sendStatus.startsWith("Sent") ? "success" : "error"}>{sendStatus}</p>}
              </>
            )}

            <canvas ref={canvasRef} hidden />
          </motion.section>
        )}
      </AnimatePresence>

      <section className="qr-section">
        <h2>Scan to Open Your Rakhi Surprise 📱❤️</h2>
        <div className="qr-card">
          <QRCodeSVG value={SITE_URL} size={180} includeMargin level="H" />
          <p>Just scan this code whenever you want to relive your Rakhi surprise!</p>
          <small>{SITE_URL}</small>
        </div>
      </section>

      <footer>Made with too much love, teasing &amp; sisterly drama — Hepzi 💕</footer>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);

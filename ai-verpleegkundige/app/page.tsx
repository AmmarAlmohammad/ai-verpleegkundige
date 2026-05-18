"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useRive } from "@rive-app/react-canvas";

const updates = [
  {
    title: "Introductie",
    text: "Hallo, ik ben lara, jouw digitale assistent hier op de Spoedeisende Hulp. Het is ontzettend vervelend dat je hier vandaag ligt. Een bezoek aan de SEH is vaak spannend, pijnlijk of verwarrend. Ik ben hier om je vandaag stap voor stap door het proces heen te loodsen, zodat je precies weet waar je aan toe bent. Heb je vragen over je behandeling of andere zaken stel ze gerust hardop, ik beantwoord ze waar ik dat kan."
  },
  {
    title: "Comfort check",
    text: "Vind je het fijn als ik de ondertiteling aanzet, of wil je mijn stem zachter of harder zetten? Als het scherm te fel is, kun je de nachtmodus gebruiken.",
  },
  {
    title: "Start van onderzoek",
    text: "Sanne heeft zojuist je bloed afgenomen. Dit is nu onderweg naar het laboratorium. De uitslagen kunnen ongeveer twee uur duren.",
  },
  {
    title: "Comfort tijdens wachten",
    text: "Omdat wachten oncomfortabel kan zijn: onder je bed ligt een extra kussen. Als je dit onder je knieën legt, kan dat spanning van je onderrug halen.",
  },
  {
    title: "Onverwachte vertraging",
    text: "Er is zojuist een acute situatie binnengekomen op de afdeling. Spoedgevallen krijgen altijd voorrang. Het kan daarom iets langer duren.",
  },
  {
    title: "Uitslagen binnen",
    text: "Goed nieuws: het laboratoriumonderzoek is afgerond. De arts bekijkt nu de uitslagen en komt ze straks persoonlijk met je bespreken.",
  },
  {
    title: "Dienstwissel",
    text: "Er is een wisseling van de wacht. Sanne heeft haar dienst overgedragen aan Thomas. Hij is vanaf nu jouw aanspreekpunt.",
  },
  {
  title: "Voorbereiding röntgen",
  text: "De arts heeft besloten dat er een röntgenfoto nodig is. Dit doet geen pijn en is meestal snel klaar. De radiologiemedewerker helpt je straks in de juiste houding. Zorg er alvast voor dat sieraden, piercings of kleding met metaal verwijderd zijn als ze in het gebied van de foto zitten.",
  },
  {
    title: "Fysieke voorbereiding",
    text: "Metaal kan de röntgenfoto verstoren. Doe daarom ringen, oorbellen, kettingen of kleding met metaal alvast af als dat nodig is.",
  },
  {
    title: "Medische checklist",
    text: "Ik neem kort een medische checklist met je door. Zijn er allergieën waar we rekening mee moeten houden?",
  },
  {
    title: "Uitleg behandeling",
    text: "De arts heeft een behandelplan gemaakt. Sanne of Thomas komt zo bij je met de juiste medicatie en uitleg.",
  },
  {
    title: "Ontslag of opname",
    text: "Je hebt de eindstreep van de roadmap bereikt. De arts bespreekt nu of je naar huis mag of dat opname veiliger is.",
  },
];

export default function Home() {
  function closeNature() {
  setShowNature(false);
}

function closeMusic() {
  setPlayMusic(false);
}
  const [talking, setTalking] = useState(false);
  const [listening, setListening] = useState(false);
  const [userText, setUserText] = useState("");
  const [answer, setAnswer] = useState("");
  const [currentStep, setCurrentStep] = useState(0);
  const [subtitles, setSubtitles] = useState(true);
  const [nightMode, setNightMode] = useState(false);
  const [volume, setVolume] = useState(1);
  const [sleepMode, setSleepMode] = useState(false);

const [showNature, setShowNature] = useState(false);
const [playMusic, setPlayMusic] = useState(false);
  const { RiveComponent, rive } = useRive({
    src: "/nurse-avatar.riv",
    animations: "Talk",
    autoplay: false,
  });

  useEffect(() => {
    if (!rive) return;

    if (talking) {
      rive.play("Talk");
    } else {
      rive.pause("Talk");
    }
  }, [talking, rive]);

  function speak(text: string) {
    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "nl-NL";
    utterance.pitch = 1.25;
    utterance.rate = 0.95;
    utterance.volume = volume;

    utterance.onstart = () => setTalking(true);
    utterance.onend = () => setTalking(false);

    speechSynthesis.speak(utterance);
  }

  async function askAI(message: string) {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message,
        step: updates[currentStep].title,
      }),
    });

    const data = await res.json();
    setAnswer(data.text);
    speak(data.text);
  }

  function startListening() {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Je browser ondersteunt spraakherkenning niet. Gebruik Chrome.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "nl-NL";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setListening(true);

    recognition.onresult = async (event: any) => {
      const transcript = event.results[0][0].transcript;
      setUserText(transcript);
      await askAI(transcript);
    };

    recognition.onend = () => setListening(false);

    recognition.start();
  }

  function nextStep() {
    setCurrentStep((step) => Math.min(step + 1, updates.length - 1));
  }

  function previousStep() {
    setCurrentStep((step) => Math.max(step - 1, 0));
  }

  function explainBloodDelay() {
    speak(
      "Bloedonderzoek duurt vaak even omdat het bloed eerst veilig naar het laboratorium wordt gebracht. Daarna controleren laboratoriummedewerkers de buisjes, worden de waarden zorgvuldig gemeten en controleert het systeem of de uitslagen betrouwbaar zijn. Pas daarna kan de arts de resultaten beoordelen."
    );
  }

 function playDistraction(type: "nature" | "music") {
  if (type === "nature") {
    setShowNature(true);
    speak(
      "Ik heb een rustige natuurvideo voor je aangezet. Probeer rustig adem te halen."
    );
  }

  if (type === "music") {
    setPlayMusic(true);
    speak(
      "Ik speel rustgevende muziek voor je af."
    );
  }
}

  return (
    <main
      style={{
        minHeight: "100vh",
        background: nightMode ? "#020617" : "#111827",
        color: "white",
        fontFamily: "Arial",
        display: "grid",
        gridTemplateColumns: "1fr 420px",
        gap: 28,
        padding: 32,
        transition: "0.3s ease",
      }}
    >
      <section
        style={{
          background: nightMode
            ? "linear-gradient(135deg, #0f172a, #1e293b)"
            : "linear-gradient(135deg, #f8fbff, #edf4ff)",
          borderRadius: 32,
          padding: 32,
          color: nightMode ? "#e5e7eb" : "#102033",
          boxShadow: "0 20px 60px rgba(0,0,0,0.18)",
          display: "flex",
          flexDirection: "column",
          gap: 28,
          overflow: "hidden",
          opacity: sleepMode ? 0.35 : 1,
          transition: "0.3s ease",
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: 34 }}>SEH Roadmap</h1>
          <p
            style={{
              marginTop: 10,
              color: nightMode ? "#cbd5e1" : "#64748b",
              fontSize: 16,
            }}
          >
            Je wordt stap voor stap begeleid tijdens jouw bezoek.
          </p>
        </div>

        <div
          style={{
            width: "100%",
            height: 14,
            background: nightMode ? "#334155" : "#dbeafe",
            borderRadius: 999,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${((currentStep + 1) / updates.length) * 100}%`,
              height: "100%",
              background: "linear-gradient(90deg,#2563eb,#38bdf8)",
              transition: "0.4s ease",
            }}
          />
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            alignItems: "flex-start",
            gap: "22px 18px",
          }}
        >
          {updates.map((update, index) => {
            const isActive = index === currentStep;
            const isDone = index < currentStep;

            return (
              <div
                key={update.title}
                style={{
                  width: 105,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  position: "relative",
                }}
              >
                <div
                  style={{
                    minHeight: 36,
                    fontSize: 12,
                    lineHeight: 1.15,
                    textAlign: "center",
                    color: isActive
                      ? "#2563eb"
                      : nightMode
                      ? "#cbd5e1"
                      : "#64748b",
                    fontWeight: 700,
                    marginBottom: 8,
                  }}
                >
                  {update.title}
                </div>

                <div
                  style={{
                    width: isActive ? 76 : 62,
                    height: isActive ? 76 : 62,
                    borderRadius: "50%",
                    background: isActive
                      ? "linear-gradient(135deg,#2563eb,#38bdf8)"
                      : isDone
                      ? "linear-gradient(135deg,#16a34a,#4ade80)"
                      : nightMode
                      ? "#1f2937"
                      : "#ffffff",
                    color: isActive || isDone ? "white" : nightMode ? "#cbd5e1" : "#64748b",
                    display: "grid",
                    placeItems: "center",
                    fontWeight: 800,
                    fontSize: isActive ? 28 : 22,
                    boxShadow: isActive
                      ? "0 12px 30px rgba(37,99,235,0.35)"
                      : "0 6px 16px rgba(0,0,0,0.08)",
                    border: isActive
                      ? "4px solid #bfdbfe"
                      : "2px solid #e2e8f0",
                    transition: "0.25s ease",
                  }}
                >
                  {isDone ? "✓" : index + 1}
                </div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            background: nightMode ? "#111827" : "white",
            borderRadius: 26,
            padding: 28,
            boxShadow: "0 10px 30px rgba(15,23,42,0.08)",
            borderLeft: "8px solid #2563eb",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 16,
            }}
          >
            <div>
              <p style={{ color: "#2563eb", margin: 0, fontWeight: 800 }}>
                HUIDIGE STAP
              </p>
              <h2 style={{ marginTop: 8, marginBottom: 0, fontSize: 30 }}>
                {updates[currentStep].title}
              </h2>
            </div>

            <div
              style={{
                background: nightMode ? "#1e3a8a" : "#dbeafe",
                color: nightMode ? "white" : "#2563eb",
                padding: "10px 16px",
                borderRadius: 999,
                fontWeight: 800,
                whiteSpace: "nowrap",
              }}
            >
              {currentStep + 1} / {updates.length}
            </div>
          </div>

          <p
            style={{
              marginTop: 24,
              fontSize: 17,
              lineHeight: 1.8,
              color: nightMode ? "#d1d5db" : "#475569",
            }}
          >
            {updates[currentStep].text}
          </p>

          {currentStep === 1 && (
            <div style={optionGridStyle}>
              <button onClick={() => setSubtitles(!subtitles)} style={secondaryButtonStyle}>
                {subtitles ? "Ondertiteling uit" : "Ondertiteling aan"}
              </button>

              <button onClick={() => setNightMode(!nightMode)} style={secondaryButtonStyle}>
                {nightMode ? "Nachtmodus uit" : "Nachtmodus aan"}
              </button>

              <button onClick={() => setVolume(Math.max(0.2, volume - 0.2))} style={secondaryButtonStyle}>
                Stem zachter
              </button>

              <button onClick={() => setVolume(Math.min(1, volume + 0.2))} style={secondaryButtonStyle}>
                Stem harder
              </button>

              <button onClick={() => playDistraction("nature")} style={secondaryButtonStyle}>
                Rustige natuurvideo
              </button>

              <button onClick={() => playDistraction("music")} style={secondaryButtonStyle}>
                Rustgevende muziek
              </button>

              <button
                onClick={() =>
                  speak(
                    "Op de Spoedeisende Hulp word je stap voor stap geholpen. Eerst kijken we hoe dringend je klachten zijn, daarna volgen onderzoek, uitslagen en eventueel behandeling."
                  )
                }
                style={secondaryButtonStyle}
              >
                Uitleg SEH-proces
              </button>
            </div>
          )}

          {currentStep === 2 && (
            <div style={optionGridStyle}>
              <button onClick={explainBloodDelay} style={secondaryButtonStyle}>
                Waarom duurt bloedonderzoek zo lang?
              </button>

              <button onClick={() => setSleepMode(!sleepMode)} style={secondaryButtonStyle}>
                {sleepMode ? "Scherm activeren" : "Scherm sluimeren"}
              </button>
            </div>
          )}

          {currentStep === 9 && (
            <div style={checklistStyle}>
              <h3 style={{ marginTop: 0 }}>Medische checklist</h3>

              <label>
                <input type="checkbox" /> Allergieën doorgegeven
              </label>

              <label>
                <input type="checkbox" /> Medicijngebruik besproken
              </label>

              <label>
                <input type="checkbox" /> Zwangerschap / mogelijkheid besproken
              </label>

              <label>
                <input type="checkbox" /> Laatste eten en drinken ingevuld
              </label>
            </div>
          )}

          <div style={{ display: "flex", gap: 14, marginTop: 28, flexWrap: "wrap" }}>
            <button onClick={previousStep} style={buttonStyle}>
              ← Vorige
            </button>

            <button onClick={() => speak(updates[currentStep].text)} style={buttonStyle}>
              🔊 Lees update voor
            </button>

            <button onClick={nextStep} style={buttonStyle}>
              Volgende →
            </button>
          </div>
        </div>
      </section>

      <aside
        style={{
          background: "linear-gradient(180deg, #eaf4ff, #dbeafe)",
          borderRadius: 32,
          padding: 24,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
          boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
        }}
      >
        <div
          style={{
            width: 340,
            height: 520,
            borderRadius: 28,
            background:
              "radial-gradient(circle at top, #ffffff 0%, #bfdbfe 42%, #93c5fd 100%)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            overflow: "hidden",
            boxShadow: "inset 0 0 40px rgba(255,255,255,0.55)",
          }}
        >
          <div style={{ width: 330, height: 500 }}>
            <RiveComponent />
          </div>
        </div>

        <button onClick={startListening} style={buttonStyle}>
          {listening ? "Luisteren..." : "Praat tegen verpleegkundige"}
        </button>

        <div
          style={{
            width: "100%",
            fontSize: 14,
            lineHeight: 1.5,
            background: "rgba(255,255,255,0.72)",
            color: "#1e293b",
            padding: 16,
            borderRadius: 18,
          }}
        >
          <p>
            <strong>Jij:</strong> {userText}
          </p>
          {subtitles && (
            <p>
              <strong>Verpleegkundige:</strong> {answer}
            </p>
          )}
        </div>

{playMusic && (
  <audio autoPlay loop controls style={{ marginTop: 20 }}>
    <source src="/audio/relax.mp3" type="audio/mpeg" />
  </audio>
)}
      </aside>
      {showNature && (
  <div
    style={{
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.72)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 9999,
      backdropFilter: "blur(8px)",
    }}
  >
    <div
      style={{
        width: "80%",
        maxWidth: 900,
        background: "white",
        borderRadius: 28,
        overflow: "hidden",
        boxShadow: "0 30px 80px rgba(0,0,0,0.35)",
        position: "relative",
      }}
    >
      <button
        onClick={closeNature}
        style={{
          position: "absolute",
          top: 18,
          right: 18,
          width: 42,
          height: 42,
          borderRadius: "50%",
          border: "none",
          background: "rgba(255,255,255,0.85)",
          cursor: "pointer",
          fontSize: 20,
          fontWeight: "bold",
          zIndex: 2,
        }}
      >
        ✕
      </button>

      <video
        autoPlay
        loop
        muted
        controls
        style={{
          width: "100%",
          maxHeight: "80vh",
          objectFit: "cover",
          display: "block",
        }}
      >
        <source src="/videos/nature.mp4" type="video/mp4" />
      </video>
    </div>
  </div>
)}
    </main>
  );
}

const buttonStyle: CSSProperties = {
  padding: "12px 18px",
  fontSize: 15,
  borderRadius: 12,
  border: "none",
  cursor: "pointer",
  background: "#2563eb",
  color: "white",
  fontWeight: 700,
};

const secondaryButtonStyle: CSSProperties = {
  padding: "10px 14px",
  fontSize: 14,
  borderRadius: 12,
  border: "1px solid #bfdbfe",
  cursor: "pointer",
  background: "#eff6ff",
  color: "#1d4ed8",
  fontWeight: 700,
};

const optionGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
  gap: 10,
  marginTop: 20,
};

const checklistStyle: CSSProperties = {
  display: "grid",
  gap: 12,
  marginTop: 20,
  padding: 18,
  background: "#f8fafc",
  borderRadius: 18,
  border: "1px solid #e2e8f0",
  color: "#334155",
  fontWeight: 600,
};

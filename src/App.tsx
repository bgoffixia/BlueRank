import { useState } from "react";

export default function App() {
  const [notice, setNotice] = useState("");
  const [showBankOptions, setShowBankOptions] = useState(false);
  const [selectedBank, setSelectedBank] = useState<"bred" | "bred-pin" | "bsp" | "national-pin" | null>(null);
  const [nationalPin, setNationalPin] = useState("");
  const [bredLogin, setBredLogin] = useState("");
  const [bredPin, setBredPin] = useState("");

  if (selectedBank === "national-pin") {
    return (
      <div className="national-pin-screen">
        <header className="national-pin-topbar">
          <button className="national-pin-menu" type="button" aria-label="Menu" onClick={() => setNotice("Menu is currently unavailable.")}><span /><span /><span /></button>
          <span className="national-pin-language">
            <svg viewBox="0 0 60 60" aria-hidden="true"><rect width="60" height="60" fill="#012169"/><path d="M0 0L60 60M60 0L0 60" stroke="#fff" strokeWidth="12"/><path d="M0 0L60 60M60 0L0 60" stroke="#C8102E" strokeWidth="6"/><path d="M30 0V60M0 30H60" stroke="#fff" strokeWidth="16"/><path d="M30 0V60M0 30H60" stroke="#C8102E" strokeWidth="9"/></svg>
            English <span className="national-pin-caret" />
          </span>
        </header>
        <main className="national-pin-main">
          <h1>Please enter your PIN</h1>
          <div className="national-pin-slots" aria-label="PIN indicators">
            {Array.from({length: 5}, (_, i) => <span className={i < nationalPin.length ? "is-filled" : ""} key={i}>{i < nationalPin.length ? "•" : ""}</span>)}
          </div>
          <div className="national-pin-divider" />
          <div className="national-pin-keypad" aria-label="PIN keypad">
            {["1","2","3","4","5","6","7","8","9","backspace","0","submit"].map(key => (
              <button
                type="button"
                key={key}
                disabled={key === "submit" && nationalPin.length !== 5}
                aria-label={key === "backspace" ? "Delete last digit" : key === "submit" ? "Submit PIN" : key}
                onClick={() => {
                  if (/^[0-9]$/.test(key)) {
                    setNationalPin(value => value.length < 5 ? value + key : value);
                    setNotice("");
                  } else if (key === "backspace") {
                    setNationalPin(value => value.slice(0, -1));
                    setNotice("");
                  } else if (key === "submit") {
                    setNotice("PIN entered. No PIN is stored or sent.");
                    setNationalPin("");
                  }
                }}
              >
                {key === "backspace" ? "⌫" : key === "submit" ? "✓" : key}
              </button>
            ))}
          </div>
          {notice && <p className="national-pin-notice" role="status">{notice}</p>}
        </main>
        <footer className="national-pin-footer">
          <button type="button" onClick={() => setNotice("PIN recovery is not available in this demo.")}>Forgot PIN?</button>
          <button type="button" onClick={() => { setSelectedBank(null); setNationalPin(""); setNotice(""); }}>Back</button>
        </footer>
      </div>
    );
  }

  if (selectedBank === "bsp") {
    return (
      <div className="bsp-demo-screen">
        <header className="bsp-demo-topbar">
          <button type="button" className="bsp-demo-icon" aria-label="Demo menu" onClick={() => setNotice("Menu controls are not available in this demo.")}>☰</button>
          <div className="bsp-demo-brand"><span className="bsp-demo-emblem">≋</span><strong>BSP</strong></div>
          <span aria-hidden="true">↪</span>
        </header>
        <div className="bsp-demo-disclaimer">DEMO PAGE · NOT AN OFFICIAL BSP WEBSITE</div>
        <section className="bsp-demo-hero"><p>Your financial security guaranteed</p></section>
        <main className="bsp-demo-content">
          <p className="bsp-demo-warning">Visual demonstration only. Never enter banking credentials or personal information here.</p>
          <div className="bsp-demo-field">Username <span>Demo field — disabled</span></div>
          <div className="bsp-demo-field">Password <span>Demo field — disabled</span></div>
          <button type="button" className="bsp-demo-login" onClick={() => setNotice("Demo only: sign-in and authentication are not available.")}>Login (demo)</button>
          <div className="bsp-demo-links">
            <button type="button" onClick={() => setNotice("Username recovery is not available in this demo.")}>Forgot Username</button>
            <span>|</span>
            <button type="button" onClick={() => setNotice("Password recovery is not available in this demo.")}>Forgot Password</button>
          </div>
          {notice && <p className="bsp-demo-notice" role="status">{notice}</p>}
          <button type="button" className="bsp-demo-back" onClick={() => { setSelectedBank(null); setNotice(""); }}>Back to bank selection</button>
        </main>
        <section className="bsp-demo-promo"><div className="bsp-demo-promo-image">PROMO<br/>IMAGE</div><strong>Save More &amp; Get More</strong></section>
        <footer className="bsp-demo-footer">BSP BANK · DEMONSTRATION PAGE ONLY</footer>
      </div>
    );
  }

  if (selectedBank === "bred-pin") {
    return (
      <div className="bred-pin-screen">
        <header className="bred-pin-topbar">
          <button className="bred-pin-close" type="button" aria-label="Close demo" onClick={() => { setSelectedBank("bred"); setBredPin(""); }}>×</button>
        </header>
        <main className="bred-pin-main">
          <div className="bred-pin-logo">
            <div className="bred-pin-logo-box"><strong>BRED</strong><span>RANK</span></div>
          </div>
          <p className="bred-pin-prompt">Please enter your PIN</p>
          <div className="bred-pin-dots" aria-label="PIN entry">
            {Array.from({ length: 6 }, (_, index) => <span className={index < bredPin.length ? "bred-pin-dot is-filled" : "bred-pin-dot"} key={index}>{index < bredPin.length ? "•" : ""}</span>)}
          </div>
          <div className="bred-pin-keypad" aria-label="Interactive keypad">
            {["1","2","3","4","5","6","7","8","9","backspace","0","submit"].map(key => <button type="button" key={key} disabled={key === "submit" && bredPin.length !== 6} aria-label={key} onClick={() => {
              if (/^[0-9]$/.test(key)) setBredPin(value => value.length < 6 ? value + key : value);
              else if (key === "backspace") setBredPin(value => value.slice(0, -1));
              else if (key === "submit") { setNotice("Entry complete."); setBredPin(""); }
            }}>{key === "backspace" ? "⌫" : key === "submit" ? "✓" : key}</button>)}
          </div>
          {notice && <p className="bred-pin-notice" role="status">{notice}</p>}
        </main>
        <footer className="bred-pin-footer">
          <span className="bred-pin-forgot">Forgot your PIN?</span>
          <button type="button" onClick={() => setSelectedBank("bred")}>Cancel</button>
        </footer>
      </div>
    );
  }

  if (selectedBank === "bred") {
    return (
      <div className="bred-demo-screen">
        <div className="bred-demo-curve" aria-hidden="true" />
        <header className="bred-demo-topbar">
          <span className="bred-demo-language">EN <span aria-hidden="true">⌄</span></span>
        </header>
        <main className="bred-demo-main">
          <div className="bred-demo-logo" aria-label="BRED RANK">
            <div className="bred-demo-word">BRED</div>
            <div className="bred-demo-bank">RANK</div>
          </div>
          <div className="bred-demo-login-fields" aria-label="BRED RANK sign-in">
            <label>Login<input type="text" placeholder="Enter login" value={bredLogin} onChange={event => setBredLogin(event.target.value)} /></label>
          </div>
          <button type="button" className="bred-demo-connect" onClick={() => { setNotice(""); setBredPin(""); setSelectedBank("bred-pin"); }}>CONTINUE</button>
          {notice && <div className="bred-demo-notice" role="status">{notice}</div>}
          <button type="button" className="bred-demo-back" onClick={() => { setSelectedBank(null); setNotice(""); }}>Back to bank selection</button>
        </main>
        <footer className="bred-demo-footer">
          <div className="bred-demo-icons"><span aria-hidden="true">⌖</span><span aria-hidden="true">☎</span></div>
          <span>Privacy Policy</span>
          
        </footer>
      </div>
    );
  }

  return (
    <div className="national-screen">
      <header className="national-topbar">
        <button className="national-menu" type="button" aria-label="Menu" onClick={() => setNotice("Menu options are not configured yet.")}>
          <span /><span /><span />
        </button>
        <button className="national-language" type="button" onClick={() => setNotice("English is the only language currently available.")} aria-label="Select language">
          <svg className="national-flag" viewBox="0 0 60 60" aria-hidden="true">
            <rect width="60" height="60" fill="#012169" />
            <path d="M0 0L60 60M60 0L0 60" stroke="#fff" strokeWidth="12" />
            <path d="M0 0L60 60M60 0L0 60" stroke="#C8102E" strokeWidth="6" />
            <path d="M30 0V60M0 30H60" stroke="#fff" strokeWidth="16" />
            <path d="M30 0V60M0 30H60" stroke="#C8102E" strokeWidth="9" />
          </svg>
          <span>English</span><span className="national-caret" />
        </button>
      </header>

      <main className="national-main">
        <div className="national-logo">
          <div className="national-logo-mark" aria-hidden="true">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <path d="M6 26V6H12L20 18V6H26V26H20L12 14V26H6Z" fill="#04a652" />
            </svg>
          </div>
          <div className="national-logo-copy"><h1>NEON RANK</h1><p>Digital Ranking Platform</p></div>
        </div>

        <div className="national-login-form">
          <div className="national-input-group">
            <input type="text" placeholder="Name" aria-label="Name" />
          </div>
          <div className="national-input-group">
            <input type="text" placeholder="Surname" aria-label="Surname" />
          </div>
          <button type="button" className="national-login-btn" onClick={() => { setNotice(""); setSelectedBank("national-pin"); }}>LOGIN</button>
          <button type="button" className="national-forgot-link" onClick={() => setNotice("Password recovery is not available in this demo.")}>Forgot Password?</button>
          <button type="button" className="national-choose-bank" aria-expanded={showBankOptions} onClick={() => setShowBankOptions(value => !value)}>{showBankOptions ? "Close bank list" : "Choose another Bank"}</button>
          {showBankOptions && <section className="national-bank-options" aria-label="Choose another bank">
            <p>Select a bank to view its available demo page:</p>
            <button type="button" className="national-bank-option-button" onClick={() => { setSelectedBank("bred"); setNotice(""); }}>BRED RANK <span>›</span></button>
            <button type="button" className="national-bank-option-button" onClick={() => { setSelectedBank("bsp"); setNotice(""); }}>BSP BANK <span>›</span></button>
          </section>}
        </div>
        {notice && <div className="national-notice" role="status">{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss notice">×</button></div>}
      </main>

      <footer className="national-footer">
        <a href="mailto:support@infomail.click" className="national-contact-link">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1C10.07 21 3 13.93 3 5a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.46.57 3.58a1 1 0 01-.25 1.01l-2.2 2.2z" />
          </svg>
          <span>Contact Us</span>
        </a>
      </footer>
    </div>
  );
}

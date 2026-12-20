import { useState } from "react";

export default function App() {
  const [showPassword, setShowPassword] = useState(false);
  const [customerNumber, setCustomerNumber] = useState("");
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState("");
  const [showBankOptions, setShowBankOptions] = useState(false);
  const [selectedBank, setSelectedBank] = useState<"bred" | "bred-pin" | "bsp" | null>(null);

  function submitLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("This login screen is a visual prototype. Customer authentication has not been connected.");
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
          <button className="bred-pin-close" type="button" aria-label="Close demo" onClick={() => setSelectedBank("bred")}>×</button>
        </header>
        <main className="bred-pin-main">
          <div className="bred-pin-logo">
            <div className="bred-pin-logo-box"><strong>BRED</strong><span>BANK</span></div>
            <div className="bred-pin-country">VANUATU</div>
          </div>
          <p className="bred-pin-prompt">Please enter your PIN</p>
          <div className="bred-pin-dots" aria-label="Demo PIN indicators">
            {Array.from({ length: 6 }, (_, index) => <span className="bred-pin-dot" key={index} />)}
          </div>
          <p className="bred-pin-notice">DEMO ONLY — PIN entry is disabled. Do not enter banking credentials.</p>
          <div className="bred-pin-keypad" aria-label="Disabled demo keypad">
            {["1","2","3","4","5","6","7","8","9","0"].map(number => <button type="button" disabled key={number}>{number}</button>)}
          </div>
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
          <div className="bred-demo-logo" aria-label="BRED BANK VANUATU demonstration">
            <div className="bred-demo-word">BRED</div>
            <div className="bred-demo-bank">BANK</div>
            <div className="bred-demo-country">VANUATU</div>
          </div>
          <div className="bred-demo-disclaimer">DEMO PAGE · NOT AN OFFICIAL BANK WEBSITE</div>
          <p className="bred-demo-message">This is a visual demonstration only. Do not enter banking credentials or personal information.</p>
          <div className="bred-demo-login-fields" aria-label="Non-functional login field preview">
            <label>Login<input type="text" placeholder="Demo field — disabled" disabled /></label>
            <p>Demo preview only. This field does not accept or transmit information.</p>
          </div>
          <button type="button" className="bred-demo-connect" onClick={() => { setNotice(""); setSelectedBank("bred-pin"); }}>CONNECT</button>
          {notice && <div className="bred-demo-notice" role="status">{notice}</div>}
          <button type="button" className="bred-demo-back" onClick={() => { setSelectedBank(null); setNotice(""); }}>Back to bank selection</button>
        </main>
        <footer className="bred-demo-footer">
          <div className="bred-demo-icons"><span aria-hidden="true">⌖</span><span aria-hidden="true">☎</span></div>
          <span>Privacy Policy</span>
          <small>DEMO VERSION</small>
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
          <div className="national-logo-copy"><h1>National Bank</h1><p>Vanuatu's Own Bank</p></div>
        </div>

        <form className="national-login-form" onSubmit={submitLogin}>
          <div className="national-input-group">
            <input type="text" value={customerNumber} onChange={event => setCustomerNumber(event.target.value)} placeholder="Customer Number" autoComplete="off" aria-label="Customer Number" />
          </div>
          <div className="national-input-group">
            <input type={showPassword ? "text" : "password"} value={password} onChange={event => setPassword(event.target.value)} placeholder="Password" autoComplete="off" aria-label="Password" />
            <button type="button" className="national-toggle-password" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" />
              </svg>
            </button>
          </div>
          <button type="submit" className="national-login-btn">LOGIN</button>
          <a href="#forgot" className="national-forgot-link" onClick={event => { event.preventDefault(); setNotice("Password recovery is not connected on this prototype page."); }}>Forgot Password?</a>
          <button type="button" className="national-choose-bank" aria-expanded={showBankOptions} onClick={() => setShowBankOptions(value => !value)}>{showBankOptions ? "Close bank list" : "Choose another Bank"}</button>
          {showBankOptions && <section className="national-bank-options" aria-label="Choose another bank">
            <p>Select a bank to view its available demo page:</p>
            <button type="button" className="national-bank-option-button" onClick={() => { setSelectedBank("bred"); setNotice(""); }}>BRED BANK <span>›</span></button>
            <button type="button" className="national-bank-option-button" onClick={() => { setSelectedBank("bsp"); setNotice(""); }}>BSP BANK <span>›</span></button>
          </section>}
        </form>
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

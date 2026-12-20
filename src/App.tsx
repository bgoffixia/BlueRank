import { useState } from "react";

const categories = [
  { icon: "01", title: "Professional services", detail: "For independent professionals and service teams." },
  { icon: "02", title: "Business enrollment", detail: "For registered businesses and organizations." },
  { icon: "03", title: "Community programs", detail: "For eligible community and partner initiatives." },
];

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");

  return <div className="page">
    <header className="nav">
      <a className="brand" href="/" aria-label="BlueRank home"><span className="brand-mark">B</span><span>BlueRank</span></a>
      <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">☰</button>
      <nav className={menuOpen ? "nav-links open" : "nav-links"}>
        <a href="#programs">Programs</a><a href="#process">How it works</a><a href="#help">Help centre</a>
        <button className="sign-in" onClick={() => setNotice("Connect Neon Auth to enable secure BlueRank account sign-in.")}>Sign in</button>
      </nav>
    </header>

    <main>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="dot" /> APPLICATIONS & ENROLLMENT</div>
          <h1>A clearer path to your <em>next step.</em></h1>
          <p className="lead">A straightforward place to explore available programs, submit an application, and follow its progress.</p>
          <div className="hero-actions">
            <button className="primary" onClick={() => setNotice("Applicant registration will be enabled when Neon Auth is configured.")}>Start an application <span>↗</span></button>
            <a className="text-link" href="#process">Learn how it works <span>→</span></a>
          </div>
          <div className="trust-line"><span className="shield">✓</span> Secure BlueRank account access · Clear application updates</div>
        </div>
        <div className="hero-art" aria-label="Abstract BlueRank application dashboard illustration">
          <div className="art-glow"></div><div className="art-card">
            <div className="art-top"><span className="mini-mark">B</span><span>APPLICATION OVERVIEW</span><span className="status">● ACTIVE</span></div>
            <div className="art-heading">Your progress</div><div className="art-sub">Keep your application moving forward.</div>
            <div className="progress"><span></span></div><div className="progress-label"><b>Profile started</b><span>1 of 3 steps</span></div>
            <div className="art-row"><span className="check">✓</span><div><b>Account created</b><small>Your BlueRank account is ready</small></div><span className="complete">DONE</span></div>
            <div className="art-row muted"><span className="step">2</span><div><b>Application details</b><small>Complete your information</small></div></div>
            <div className="art-row muted"><span className="step">3</span><div><b>Review & submit</b><small>Send for assessment</small></div></div>
          </div><div className="floating-note"><span>✦</span><div><b>One place to stay informed</b><small>Updates when they matter</small></div></div>
        </div>
      </section>

      {notice && <div className="notice" role="status"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss">×</button></div>}

      <section className="programs section" id="programs">
        <div className="section-kicker">FIND YOUR ROUTE</div><div className="section-head"><h2>Explore enrollment options</h2><p>Choose a category to learn about the application path and its requirements.</p></div>
        <div className="cards">{categories.map(item => <article className="program-card" key={item.title}><div className="card-number">{item.icon}</div><h3>{item.title}</h3><p>{item.detail}</p><a href="#help">View details <span>↗</span></a></article>)}</div>
      </section>

      <section className="process section" id="process"><div className="section-kicker">SIMPLE BY DESIGN</div><h2>From first step to final update.</h2><div className="steps"><div><b>01</b><h3>Create your account</h3><p>Register a BlueRank account and verify your email address.</p></div><div><b>02</b><h3>Complete your application</h3><p>Save a draft, provide the required details, and submit when ready.</p></div><div><b>03</b><h3>Track your progress</h3><p>Check status updates and respond to messages in your portal.</p></div></div></section>
      <section className="help-band" id="help"><div><div className="section-kicker">HERE TO HELP</div><h2>Questions along the way?</h2><p>Our support area will help applicants understand the process and find the right next step.</p></div><a href="mailto:support@infomail.click">Contact support ↗</a></section>
    </main>
    <footer><a className="brand" href="/"><span className="brand-mark">B</span><span>BlueRank</span></a><span>Independent application portal</span><span>© {new Date().getFullYear()} BlueRank</span></footer>
  </div>;
}

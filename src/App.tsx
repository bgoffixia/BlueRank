import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { authClient } from "./auth";

type Application = {
  id: string;
  category: string;
  status: string;
  updatedAt: string;
};

const enrollmentApps = [
  { icon: "01", title: "NATIONAL RANK", detail: "Start with the main National Rank enrollment pathway." },
  { icon: "02", title: "BLOD RANK", detail: "Explore the BLOD RANK enrollment pathway." },
  { icon: "03", title: "PSP RANK", detail: "Explore the PSP RANK enrollment pathway." },
  { icon: "04", title: "ANG RANK", detail: "Explore the ANG RANK enrollment pathway." },
];

const statusLabel: Record<string, string> = {
  draft: "Draft", submitted: "Submitted", in_review: "In review",
  needs_information: "Needs information", approved: "Approved", declined: "Declined",
};

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [showAuth, setShowAuth] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [otp, setOtp] = useState("");
  const [verificationPending, setVerificationPending] = useState(false);
  const [busy, setBusy] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [applications, setApplications] = useState<Application[]>([]);
  const [category, setCategory] = useState("NATIONAL RANK");
  const [selectedEnrollmentApp, setSelectedEnrollmentApp] = useState("NATIONAL RANK");
  const [enrollmentStep, setEnrollmentStep] = useState<"choose" | "alternatives" | "details">("choose");

  async function getAccessToken(): Promise<string> {
    if (!authClient) throw new Error("BlueRank authentication is unavailable. Please refresh and sign in again.");
    const directToken = await authClient.getJWTToken?.();
    if (typeof directToken === "string" && directToken.length > 0) return directToken;
    const result = await authClient.getSession();
    const session = result?.data ?? result;
    const sessionToken = session?.session?.token ?? session?.token;
    if (typeof sessionToken === "string" && sessionToken.length > 0) return sessionToken;
    throw new Error("Your BlueRank session could not provide an access token. Please sign out and sign in again.");
  }

  async function loadDashboard(): Promise<void> {
    const token = await getAccessToken();
    const response = await fetch("/api/applications", {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.error || `Applicant portal request failed (HTTP ${response.status}). Please refresh or sign in again.`);
    }
    const data = await response.json();
    setApplications(Array.isArray(data.applications) ? data.applications : []);
  }

  useEffect(() => {
    let active = true;
    async function checkSession() {
      if (!authClient) return;
      try {
        const result = await authClient.getSession();
        const session = result?.data ?? result;
        const currentUser = session?.user;
        if (active && currentUser?.email) {
          setUserEmail(currentUser.email);
          try {
            await loadDashboard();
          } catch (error) {
            if (active) setNotice(error instanceof Error ? error.message : "Your applications could not be loaded. Please refresh and try again.");
          }
        }
      } catch {
        // A missing session is the normal signed-out state.
      }
    }
    void checkSession();
    return () => { active = false; };
  }, []);

  async function submitAuth(event: FormEvent) {
    event.preventDefault();
    if (!authClient) {
      setNotice("Neon Auth is not configured in this deployment yet.");
      return;
    }
    setBusy(true);
    setNotice("");
    try {
      if (mode === "signup") {
        const result = await authClient.signUp.email({ email, password, name: displayName });
        if (result?.error) throw new Error(result.error.message || "Registration could not be completed.");
        setVerificationPending(true);
        setNotice("Your account has been created. Enter the verification code sent to your email to activate your BlueRank account.");
      } else {
        const result = await authClient.signIn.email({ email, password });
        if (result?.error) throw new Error(result.error.message || "Sign in failed.");
        setUserEmail(email);
        setShowAuth(false);
        try {
          await loadDashboard();
          setNotice("You are signed in to BlueRank.");
        } catch (error) {
          setNotice(error instanceof Error ? error.message : "You are signed in, but your applications could not be loaded. Please refresh.");
        }
      }
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Authentication failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyEmail(event: FormEvent) {
    event.preventDefault();
    if (!authClient) return;
    setBusy(true);
    setNotice("");
    try {
      const result = await authClient.emailOtp.verifyEmail({ email, otp });
      if (result?.error) throw new Error(result.error.message || "The verification code could not be confirmed.");
      setVerificationPending(false);
      setOtp("");
      setNotice("Email verified successfully. You can now sign in to BlueRank.");
      setMode("signin");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Email verification failed.");
    } finally {
      setBusy(false);
    }
  }

  async function resendVerificationCode() {
    if (!authClient) return;
    setBusy(true);
    try {
      const result = await authClient.emailOtp.sendVerificationOtp({ email, type: "email-verification" });
      if (result?.error) throw new Error(result.error.message || "Could not resend the code.");
      setNotice("A new verification code has been sent. Check your inbox and spam folder.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not resend the verification code.");
    } finally {
      setBusy(false);
    }
  }

  async function createApplication() {
    if (!authClient) return;
    setBusy(true);
    try {
      const token = await getAccessToken();
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ category, answers: {} }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not create an application.");
      await loadDashboard();
      setNotice("Your application draft has been created.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not create an application.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    await authClient?.signOut();
    setUserEmail("");
    setApplications([]);
    setNotice("You have signed out.");
  }

  return <div className="page">
    <header className="nav">
      <a className="brand" href="/" aria-label="BlueRank home"><span className="brand-mark">B</span><span>BlueRank</span></a>
      <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">☰</button>
      <nav className={menuOpen ? "nav-links open" : "nav-links"}>
        <a href="#help">Help centre</a>
        {userEmail ? <button className="sign-in" onClick={signOut}>Sign out</button> : <button className="sign-in" onClick={() => { setMode("signin"); setShowAuth(true); }}>Sign in</button>}
      </nav>
    </header>

    {notice && <div className="notice" role="status"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss">×</button></div>}

    {showAuth && !userEmail && <section className="auth-panel">
      <div className="auth-panel-head"><div><div className="section-kicker">BLUERANK ACCOUNT</div><h2>{mode === "signup" ? "Create your account" : "Welcome back"}</h2><p>Use your BlueRank email and password. Email verification is required for new accounts.</p></div><button className="close-auth" onClick={() => setShowAuth(false)} aria-label="Close">×</button></div>
      {verificationPending ? <form onSubmit={verifyEmail}>
        <label>Email address<input required type="email" value={email} onChange={e => setEmail(e.target.value)} /></label>
        <label>Verification code<input required inputMode="numeric" autoComplete="one-time-code" maxLength={8} value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, ""))} placeholder="Enter the code from your email" /></label>
        <button className="primary auth-submit" disabled={busy}>{busy ? "Verifying…" : "Verify email"}</button>
        <p className="auth-switch">Didn't receive a code? <button type="button" onClick={resendVerificationCode} disabled={busy}>Resend code</button></p>
      </form> : <form onSubmit={submitAuth}>
        {mode === "signup" && <label>Full name<input required autoComplete="name" value={displayName} onChange={e => setDisplayName(e.target.value)} placeholder="Your name" /></label>}
        <label>Email address<input required type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></label>
        <label>Password<input required type="password" minLength={8} autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" /></label>
        <button className="primary auth-submit" disabled={busy}>{busy ? "Please wait…" : mode === "signup" ? "Create BlueRank account" : "Sign in"}</button>
      </form>}
      {!verificationPending && <p className="auth-switch">{mode === "signup" ? "Already registered?" : "New to BlueRank?"} <button onClick={() => setMode(mode === "signup" ? "signin" : "signup")}>{mode === "signup" ? "Sign in" : "Create an account"}</button></p>}
    </section>}

    {!userEmail && <section className="enrollment-start" aria-label="Choose an enrollment application">
      <div className="section-kicker">WELCOME TO BLUERANK ENROLLMENT</div>
      {enrollmentStep === "choose" && <>
        <div className="enrollment-start-head"><div><h1>Choose your application</h1><p>Begin with NATIONAL RANK, or choose another enrollment pathway.</p></div><span className="enrollment-tag">STEP 1 OF 2</span></div>
        <article className="enrollment-feature">
          <div className="enrollment-feature-icon">N</div>
          <div className="enrollment-feature-copy"><span className="enrollment-label">INITIAL APPLICATION</span><h2>NATIONAL RANK</h2><p>Continue with the main BlueRank enrollment application.</p></div>
          <button className="primary" onClick={() => { setSelectedEnrollmentApp("NATIONAL RANK"); setCategory("NATIONAL RANK"); setEnrollmentStep("details"); }}>Next <span>→</span></button>
        </article>
        <button className="choose-another" onClick={() => setEnrollmentStep("alternatives")}>Choose another app <span>→</span></button>
      </>}
      {enrollmentStep === "alternatives" && <>
        <div className="enrollment-start-head"><div><h1>Choose another app</h1><p>Select one of the other available enrollment pathways.</p></div><button className="back-link" onClick={() => setEnrollmentStep("choose")}>← Back</button></div>
        <div className="enrollment-options">{enrollmentApps.slice(1).map(app => <button className="enrollment-option" key={app.title} onClick={() => { setSelectedEnrollmentApp(app.title); setCategory(app.title); setEnrollmentStep("details"); }}><span className="enrollment-option-number">{app.icon}</span><span><b>{app.title}</b><small>{app.detail}</small></span><span className="option-arrow">→</span></button>)}</div>
      </>}
      {enrollmentStep === "details" && <>
        <div className="enrollment-start-head"><div><h1>{selectedEnrollmentApp}</h1><p>You have selected this enrollment application. You can continue when you are ready.</p></div><span className="enrollment-tag">SELECTED</span></div>
        <div className="selected-app-summary"><span className="selected-check">✓</span><div><b>{selectedEnrollmentApp}</b><small>Your selected application pathway</small></div></div>
        <div className="enrollment-detail-actions"><button className="back-link" onClick={() => setEnrollmentStep(selectedEnrollmentApp === "NATIONAL RANK" ? "choose" : "alternatives")}>← Change application</button><button className="primary" onClick={() => { setMode("signup"); setShowAuth(true); }}>Continue to application <span>→</span></button></div>
        <p className="enrollment-auth-note">You do not need to sign in to choose an application. An account will be requested when you continue to save or submit your application.</p>
      </>}
    </section>}

    {userEmail && <section className="dashboard-panel">
      <div className="dashboard-head"><div><div className="section-kicker">APPLICANT PORTAL</div><h2>Your applications</h2><p>Signed in as {userEmail}</p></div><button className="primary" onClick={createApplication} disabled={busy}>Start application +</button></div>
      <div className="new-application"><label>Application category<select value={category} onChange={e => setCategory(e.target.value)}>{enrollmentApps.map(item => <option key={item.title}>{item.title}</option>)}</select></label></div>
      {applications.length === 0 ? <div className="empty-state">You have no applications yet. Start an application to create your first draft.</div> : <div className="application-list">{applications.map(item => <article className="application-item" key={item.id}><div><b>{item.category}</b><small>Reference: {item.id.slice(0, 8).toUpperCase()}</small></div><span className={`application-status ${item.status}`}>{statusLabel[item.status] ?? item.status}</span></article>)}</div>}
    </section>}

    <main>
      <section className="help-band" id="help"><div><div className="section-kicker">HERE TO HELP</div><h2>Questions along the way?</h2><p>Our support area will help applicants understand the process and find the right next step.</p></div><a href="mailto:support@infomail.click">Contact support ↗</a></section>
    </main>
    <footer><a className="brand" href="/"><span className="brand-mark">B</span><span>BlueRank</span></a><span>Independent application portal</span><span>© {new Date().getFullYear()} BlueRank</span></footer>
  </div>;
}

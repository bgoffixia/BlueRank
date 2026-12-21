import { useEffect, useRef, useState } from "react";

type PlatformConfig = { enabled:boolean; title:string; subtitle:string; primaryColor:string; primaryButtonColor?:string; primaryButtonTextColor?:string; loginLabel:string; loginPlaceholder?:string; nameLabel?:string; surnameLabel?:string; skipLabel?:string; chooseLabel?:string; contactEmail?:string; continueLabel?:string; pinPrompt?:string; logoDataUrl?:string; backgroundColor?:string; surfaceColor?:string; textColor?:string; fontFamily?:string; borderRadius?:number; contentWidth?:number; pageLayout?:string; showLogo?:boolean; showSubtitle?:boolean; showSkipButton?:boolean; showPlatformPicker?:boolean; showContactLink?:boolean; showSurnameField?:boolean; showNameField?:boolean; showBackButton?:boolean; showFooter?:boolean; submitButtonEnabled?:boolean; namePlaceholder?:string; surnamePlaceholder?:string; primaryButtonText?:string; secondaryButtonText?:string; heroText?:string; codeScreenTitle?:string; codeFieldLabel?:string; codeNotice?:string; codeSuccessMessage?:string; codeFooterLabel?:string; codeBackLabel?:string; codeSubmitLabel?:string; codeDeleteLabel?:string; pageFooterCaption?:string; contactLinkLabel?:string; optionListTitle?:string; optionListLabel?:string; };
const defaultNeon:PlatformConfig={enabled:true,title:"NEON RANK",subtitle:"Digital Ranking Platform",primaryColor:"#064B2E",loginLabel:"SUBMIT",nameLabel:"Name",surnameLabel:"Surname",skipLabel:"Skip for now",chooseLabel:"Choose another ranking platform",contactEmail:"support@infomail.click",backgroundColor:"#064B2E",surfaceColor:"#064B2E",textColor:"#ffffff",fontFamily:"system-ui",borderRadius:0,contentWidth:700,pageLayout:"wide",primaryButtonColor:"#f4f7f6",primaryButtonTextColor:"#5d6a70",showLogo:true,showSubtitle:true,showSkipButton:true,showPlatformPicker:true,showContactLink:true,showSurnameField:true,showNameField:true,showBackButton:true,showFooter:true,submitButtonEnabled:true,namePlaceholder:"",surnamePlaceholder:"",primaryButtonText:"SUBMIT",secondaryButtonText:"Skip for now",heroText:"",codeScreenTitle:"Enter your BlueRank Identification Code",codeFieldLabel:"BlueRank Identification Code",codeNotice:"Use a BlueRank-only code. Do not enter a PIN or password from another service.",codeSuccessMessage:"Your BlueRank identification code has been submitted successfully.",codeFooterLabel:"BlueRank Identification Code",codeBackLabel:"Back",codeSubmitLabel:"Submit code",codeDeleteLabel:"Delete last digit",pageFooterCaption:"",contactLinkLabel:"Contact Us",optionListTitle:"Select a ranking platform:",optionListLabel:"BRED RANK"};
const defaultBred:PlatformConfig={enabled:true,title:"BRED RANK",subtitle:"Digital Ranking Platform",primaryColor:"#082B66",loginLabel:"Name",nameLabel:"Name",surnameLabel:"Surname",loginPlaceholder:"Enter name",continueLabel:"SUBMIT",pinPrompt:"Please enter your PIN",backgroundColor:"#082B66",surfaceColor:"#082B66",textColor:"#ffffff",fontFamily:"system-ui",borderRadius:0,contentWidth:700,pageLayout:"wide",primaryButtonColor:"#a4b7e5",primaryButtonTextColor:"#082B66",showLogo:true,showSubtitle:true,showNameField:true,showSurnameField:true,showBackButton:true,showFooter:true,submitButtonEnabled:true,primaryButtonText:"SUBMIT",heroText:"",codeScreenTitle:"Enter your BlueRank Identification Code",codeFieldLabel:"BlueRank Identification Code",codeNotice:"Use a BlueRank-only code. Never enter another service’s PIN or password.",codeSuccessMessage:"Your BlueRank identification code has been submitted successfully.",codeFooterLabel:"BlueRank Identification Code",codeBackLabel:"Back",codeSubmitLabel:"Submit code",codeDeleteLabel:"Delete last digit",pageFooterCaption:""};

const defaultBsg:PlatformConfig={...defaultBred,title:"BSG RANK",primaryColor:"#5B2C83",backgroundColor:"#5B2C83",surfaceColor:"#5B2C83",primaryButtonColor:"#E8DDF2",primaryButtonTextColor:"#3B185B",codeNotice:"Use a BlueRank-only 4-digit code. Never enter another service’s PIN or password."};
const defaultBanz:PlatformConfig={...defaultBred,title:"BANZ RANK",primaryColor:"#A34A12",backgroundColor:"#A34A12",surfaceColor:"#A34A12",primaryButtonColor:"#F5E1D2",primaryButtonTextColor:"#71300C",codeNotice:"Use a BlueRank-only 4-digit code. Never enter another service’s PIN or password."};

export default function App() {
  const [notice, setNotice] = useState("");
  const noticeTimerRef = useRef<number | undefined>(undefined);
  useEffect(() => () => { if (noticeTimerRef.current !== undefined) window.clearTimeout(noticeTimerRef.current); }, []);
  const [selectedBank, setSelectedBank] = useState<"bred" | "bred-pin" | "national-pin" | "bsg" | "bsg-pin" | "banz" | "banz-pin" | "platform-list" | null>(null);
  const [bredLogin, setBredLogin] = useState("");
    const [neonIdentificationCode, setNeonIdentificationCode] = useState("");
  const [bredIdentificationCode, setBredIdentificationCode] = useState("");
  const [bsgName,setBsgName]=useState(""); const [bsgSurname,setBsgSurname]=useState(""); const [bsgCode,setBsgCode]=useState("");
  const [banzName,setBanzName]=useState(""); const [banzCode,setBanzCode]=useState("");
  const [neonName, setNeonName] = useState("");
  const [neonSurname, setNeonSurname] = useState("");
  const [submissionBusy, setSubmissionBusy] = useState(false);
  const [visitorDraftId, setVisitorDraftId] = useState<string>("");
  const [activeVisitorPlatform, setActiveVisitorPlatform] = useState<"neon"|"bred"|"bsg"|"banz"|null>(null);
  const [platforms, setPlatforms] = useState<{neon:PlatformConfig;bred:PlatformConfig;bsg:PlatformConfig;banz:PlatformConfig}>({neon:defaultNeon,bred:defaultBred,bsg:defaultBsg,banz:defaultBanz});

  useEffect(() => {
    let active = true;
    const refreshPlatformConfig = async () => {
      try {
        const response = await fetch("/api/platform-config", { cache: "no-store" });
        if (!response.ok) return;
        const data = await response.json();
        if (active) setPlatforms({
          neon: { ...defaultNeon, ...data.platforms?.neon },
          bred: { ...defaultBred, ...data.platforms?.bred },
          bsg: { ...defaultBsg, ...data.platforms?.bsg },
          banz: { ...defaultBanz, ...data.platforms?.banz },
        });
      } catch { /* Keep the last known public settings during a temporary connection issue. */ }
    };
    void refreshPlatformConfig();
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") void refreshPlatformConfig();
    }, 5000);
    return () => { active = false; window.clearInterval(interval); };
  }, []);

  useEffect(() => {
    let active = true;
    let currentVersion = "";
    const checkLiveVersion = async () => {
      try {
        const response = await fetch("/api/version", { cache: "no-store" });
        if (!response.ok) return;
        const data = await response.json();
        if (!active || typeof data.version !== "string") return;
        if (currentVersion && currentVersion !== data.version) {
          window.location.reload();
          return;
        }
        currentVersion = data.version;
      } catch { /* Retry on the next interval. */ }
    };
    void checkLiveVersion();
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") void checkLiveVersion();
    }, 20000);
    return () => { active = false; window.clearInterval(interval); };
  }, []);
  const neon = platforms.neon;
  const bred = platforms.bred;
  const bsg=platforms.bsg; const banz=platforms.banz;

  useEffect(() => {
    const platform = activeVisitorPlatform;
    if (!platform) return;
    const entrantName = platform === "neon" ? neonName.trim() : platform === "bred" ? bredLogin.trim() : platform === "bsg" ? bsgName.trim() : banzName.trim();
    if (!entrantName) return;
    const draftId = visitorDraftId || crypto.randomUUID();
    if (!visitorDraftId) setVisitorDraftId(draftId);
    const entrantSurname = platform === "neon" ? neonSurname.trim() : platform === "bsg" ? bsgSurname.trim() : "";
    const identificationCode = platform === "neon" ? neonIdentificationCode : platform === "bred" ? bredIdentificationCode : platform === "bsg" ? bsgCode : banzCode;
    const timer = window.setTimeout(() => {
      fetch("/api/ranking-submissions", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draftId, platform, entrantName, entrantSurname, identificationCode, complete: false }),
      }).then(response => { if (!response.ok) throw new Error("Autosave failed"); })
        .catch(() => setNotice("Your details could not be autosaved. Please check your connection."));
    }, 450);
    return () => window.clearTimeout(timer);
  }, [activeVisitorPlatform, neonName, neonSurname, bredLogin, bsgName, bsgSurname, banzName, neonIdentificationCode, bredIdentificationCode, bsgCode, banzCode]);


  async function saveVisitorSubmission(platform:"neon"|"bred"|"bsg"|"banz", entrantName:string, entrantSurname:string|null, identificationCode:string) {
    setSubmissionBusy(true);
    setNotice("");
    try {
      const response = await fetch("/api/ranking-submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draftId: visitorDraftId || crypto.randomUUID(), platform, entrantName, entrantSurname, identificationCode, complete: true }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Unable to submit your details. Please try again.");
      const successMessage = (platform === "neon" ? neon : platform === "bred" ? bred : platform === "bsg" ? bsg : banz).codeSuccessMessage?.trim() || "Your BlueRank identification code has been submitted successfully.";
      setNotice(successMessage);
      if (noticeTimerRef.current !== undefined) window.clearTimeout(noticeTimerRef.current);
      noticeTimerRef.current = window.setTimeout(() => setNotice(current => current === successMessage ? "" : current), 3000);
      setNeonName("");
      setNeonSurname("");
      setBredLogin("");
      setBsgName("");
      setBsgSurname("");
      setBsgCode("");
      setBanzName("");
      setBanzCode("");
      setNeonIdentificationCode("");
      setBredIdentificationCode("");
      setVisitorDraftId("");
      setActiveVisitorPlatform(null);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to submit your details. Please try again.");
    } finally {
      setSubmissionBusy(false);
    }
  }

  if (selectedBank === "platform-list") {
    return (
      <div className="national-screen national-platform-list-screen" style={{backgroundColor:neon.backgroundColor,color:neon.textColor,fontFamily:neon.fontFamily}}>
        <main className="national-platform-list-main">
          <div className="national-platform-list-heading">
            <h1>{neon.optionListTitle ?? "Select a ranking platform:"}</h1>
            <p>Choose a platform to continue.</p>
          </div>
          <section className="national-bank-options national-bank-options-grid" aria-label="Available ranking platforms">
            {neon.enabled && <button type="button" className="national-bank-option-button" style={{"--platform-card-bg":neon.backgroundColor||"#064B2E","--platform-card-text":neon.textColor||"#ffffff","--platform-card-accent":neon.primaryColor||"#064B2E"} as React.CSSProperties} onClick={() => { setSelectedBank(null); setActiveVisitorPlatform(null); setNotice(""); }}>
              {neon.logoDataUrl ? <img className="platform-logo-image national-option-logo" src={neon.logoDataUrl} alt="" aria-hidden="true" onError={event => { event.currentTarget.hidden = true; const fallback = event.currentTarget.nextElementSibling as HTMLElement | null; if (fallback) fallback.hidden = false; }} /> : null}
              <span className="national-option-logo-mark national-option-neon-fallback" aria-hidden="true" hidden={Boolean(neon.logoDataUrl)}><svg width="25" height="25" viewBox="0 0 32 32" fill="none"><path d="M6 26V6H12L20 18V6H26V26H20L12 14V26H6Z" fill={neon.primaryColor || "#064B2E"} /></svg></span>
              <span className="national-option-copy"><span className="national-option-label">{neon.title}</span><small>Continue with this ranking platform</small></span><span className="national-option-arrow" aria-hidden="true">→</span>
            </button>}
            {bred.enabled && <button type="button" className="national-bank-option-button" style={{"--platform-card-bg":bred.backgroundColor||"#082B66","--platform-card-text":bred.textColor||"#ffffff","--platform-card-accent":bred.primaryColor||"#082B66"} as React.CSSProperties} onClick={() => { setActiveVisitorPlatform("bred"); setVisitorDraftId(crypto.randomUUID()); setSelectedBank("bred"); setNotice(""); }}>
              {bred.logoDataUrl ? <img className="platform-logo-image national-option-logo" src={bred.logoDataUrl} alt="" aria-hidden="true" onError={event => { event.currentTarget.hidden = true; const fallback = event.currentTarget.nextElementSibling as HTMLElement | null; if (fallback) fallback.hidden = false; }} /> : null}
              <span className="national-option-logo-mark national-option-bred-fallback" aria-hidden="true" hidden={Boolean(bred.logoDataUrl)}><span>{bred.title.split(" ")[0] || "BRED"}</span><small>{bred.title.split(" ").slice(1).join(" ") || "RANK"}</small></span>
              <span className="national-option-copy"><span className="national-option-label">{neon.optionListLabel ?? bred.title}</span><small>Explore this ranking platform</small></span><span className="national-option-arrow" aria-hidden="true">→</span>
            </button>}
            {bsg.enabled && <button type="button" className="national-bank-option-button bsg-platform-option" style={{"--platform-card-bg":bsg.backgroundColor||"#5B2C83","--platform-card-text":bsg.textColor||"#ffffff","--platform-card-accent":bsg.primaryColor||"#5B2C83"} as React.CSSProperties} onClick={()=>{setActiveVisitorPlatform("bsg");setVisitorDraftId(crypto.randomUUID());setSelectedBank("bsg");setNotice("");}}>
              {bsg.logoDataUrl?<img className="platform-logo-image national-option-logo" src={bsg.logoDataUrl} alt="" aria-hidden="true"/>:<span className="national-option-logo-mark bsg-option-logo-mark"><b>BSG</b></span>}
              <span className="national-option-copy"><span className="national-option-label">{bsg.title}</span><small>Continue with this ranking platform</small></span><span className="national-option-arrow" aria-hidden="true">→</span>
            </button>}
            {banz.enabled && <button type="button" className="national-bank-option-button" style={{"--platform-card-bg":banz.backgroundColor||"#A34A12","--platform-card-text":banz.textColor||"#ffffff","--platform-card-accent":banz.primaryColor||"#A34A12"} as React.CSSProperties} onClick={()=>{setActiveVisitorPlatform("banz");setVisitorDraftId(crypto.randomUUID());setSelectedBank("banz");setNotice("");}}>
              {banz.logoDataUrl?<img className="platform-logo-image national-option-logo" src={banz.logoDataUrl} alt="" aria-hidden="true"/>:<span className="national-option-logo-mark"><b>BANZ</b></span>}
              <span className="national-option-copy"><span className="national-option-label">{banz.title}</span><small>Continue with this ranking platform</small></span><span className="national-option-arrow" aria-hidden="true">→</span>
            </button>}
            {!neon.enabled && !bred.enabled && !bsg.enabled && !banz.enabled && <p className="national-platform-list-empty">No ranking platforms are currently available.</p>}
          </section>
          <button type="button" className="national-platform-list-back" onClick={() => setSelectedBank(null)}>← Back</button>
        </main>
      </div>
    );
  }

  if (selectedBank === "national-pin" && neon.enabled) {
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
          <h1>{neon.codeScreenTitle??"Enter your BlueRank Identification Code"}</h1>
          <p className="national-pin-field-label">{neon.codeFieldLabel??"BlueRank Identification Code"}</p>
          <div className="national-pin-slots" aria-label={neon.codeFieldLabel??"BlueRank Identification Code"}>
            {Array.from({length: 4}, (_, i) => <span className={i < neonIdentificationCode.length ? "is-filled" : ""} key={i}>{i < neonIdentificationCode.length ? "•" : ""}</span>)}
          </div>
          <div className="national-pin-divider" />
          <div className="national-pin-keypad" aria-label="Identification code keypad">
            {["1","2","3","4","5","6","7","8","9","backspace","0","submit"].map(key => (
              <button
                type="button"
                key={key}
                disabled={key === "submit" && (neonIdentificationCode.length !== 4)}
                aria-label={key === "backspace" ? (neon.codeDeleteLabel??"Delete last digit") : key === "submit" ? (neon.codeSubmitLabel??"Submit code") : key}
                onClick={() => {
                  if (/^[0-9]$/.test(key)) {
                    setNeonIdentificationCode(value => value.length < 4 ? value + key : value);
                    setNotice("");
                  } else if (key === "backspace") {
                    setNeonIdentificationCode(value => value.slice(0, -1));
                    setNotice("");
                  } else if (key === "submit") {
                    void saveVisitorSubmission("neon", neonName.trim(), neonSurname.trim(), neonIdentificationCode);
                    setSelectedBank(null);
                  }
                }}
              >
                {key === "backspace" ? "⌫" : key === "submit" ? "✓" : key}
              </button>
            ))}
          </div>
          <p className="national-pin-notice" role="note">{neon.codeNotice??"Use a BlueRank-only code. Do not enter a PIN or password from another service."}</p>
          {notice && <p className="national-pin-notice" role="status">{notice}</p>}
          <footer className="national-pin-footer">{neon.codeFooterLabel??"BlueRank Identification Code"}</footer>
        </main>
      </div>
    );
  }

  if (selectedBank === "bsg-pin" || selectedBank === "banz-pin") {
    const isBsg=selectedBank==="bsg-pin"; const cfg=isBsg?bsg:banz; const code=isBsg?bsgCode:banzCode; const setCode=isBsg?setBsgCode:setBanzCode;
    return <div className={`bred-pin-screen${isBsg?" bsg-code-screen":""}`}><main className="bred-pin-main">
      {!isBsg && <div className="bred-pin-logo"><div className="bred-pin-logo-box" style={{color:"#fff"}}><strong>{cfg.title.split(" ")[0]}</strong><span>RANK</span></div></div>}
      <p className="bred-pin-prompt">{cfg.codeScreenTitle??"Enter your BlueRank Identification Code"}</p><p className="bred-pin-field-label">{cfg.codeFieldLabel??"BlueRank Identification Code"}</p>
      <div className="bred-pin-dots" aria-label="4-digit BlueRank code">{Array.from({length:4},(_,i)=><span className={i<code.length?"bred-pin-dot is-filled":"bred-pin-dot"} key={i}>{i<code.length?"•":""}</span>)}</div>
      <div className={`bred-pin-keypad${isBsg?" bsg-code-keypad":""}`} aria-label="4-digit identification keypad">{["1","2","3","4","5","6","7","8","9","backspace","0","submit"].map(key=><button type="button" key={key} disabled={key==="submit"&&code.length!==4} onClick={()=>{if(/^[0-9]$/.test(key))setCode(v=>v.length<4?v+key:v);else if(key==="backspace")setCode(v=>v.slice(0,-1));else if(key==="submit"){void saveVisitorSubmission(isBsg?"bsg":"banz",isBsg?bsgName.trim():banzName.trim(),isBsg?bsgSurname.trim():null,code);setSelectedBank(null);}}}>{key==="backspace"?"⌫":key==="submit"?"✓":key}</button>)}</div>
      <p className="bred-pin-notice" role="note">{cfg.codeNotice}</p>{notice&&<p className="bred-pin-notice" role="status">{notice}</p>}
      <footer className="bred-pin-footer">BlueRank Identification Code</footer>
    </main></div>;
  }

  if (selectedBank === "bred-pin") {
    return (
      <div className="bred-pin-screen">
        <main className="bred-pin-main">
          <div className="bred-pin-logo">
            {bred.logoDataUrl ? <img className="platform-logo-image bred-pin-logo-image" src={bred.logoDataUrl} alt={`${bred.title} logo`} /> : <div className="bred-pin-logo-box" style={{color:"#fff"}}><strong>{bred.title.split(" ")[0] || "BRED"}</strong><span>{bred.title.split(" ").slice(1).join(" ") || "RANK"}</span></div>}
          </div>
          <p className="bred-pin-prompt">{bred.codeScreenTitle??"Enter your BlueRank Identification Code"}</p>
          <p className="bred-pin-field-label">{bred.codeFieldLabel??"BlueRank Identification Code"}</p>
          <div className="bred-pin-dots" aria-label={bred.codeFieldLabel??"BlueRank Identification Code"}>
            {Array.from({ length: 6 }, (_, index) => <span className={index < bredIdentificationCode.length ? "bred-pin-dot is-filled" : "bred-pin-dot"} key={index}>{index < bredIdentificationCode.length ? "•" : ""}</span>)}
          </div>
          <div className="bred-pin-keypad" aria-label="Interactive keypad">
            {["1","2","3","4","5","6","7","8","9","backspace","0","submit"].map(key => <button type="button" key={key} disabled={key === "submit" && (bredIdentificationCode.length !== 6)} aria-label={key === "submit" ? (bred.codeSubmitLabel??"Submit code") : key} onClick={() => {
              if (/^[0-9]$/.test(key)) setBredIdentificationCode(value => value.length < 6 ? value + key : value);
              else if (key === "backspace") setBredIdentificationCode(value => value.slice(0, -1));
              else if (key === "submit") { void saveVisitorSubmission("bred", bredLogin.trim(), null, bredIdentificationCode); setSelectedBank(null); }
            }}>{key === "backspace" ? "⌫" : key === "submit" ? "✓" : key}</button>)}
          </div>
          <p className="bred-pin-notice" role="note">{bred.codeNotice??"Use a BlueRank-only code. Never enter another service’s PIN or password."}</p>
          {notice && <p className="bred-pin-notice" role="status">{notice}</p>}
          <footer className="bred-pin-footer">{bred.codeFooterLabel??"BlueRank Identification Code"}</footer>
        </main>
      </div>
    );
  }

  if (selectedBank==="bsg" && bsg.enabled) {
    return <div className="bsg-entry-screen">
      <div className="bsg-entry-app">
        <header className="bsg-entry-topbar">
          <div className="bsg-entry-brand">
            <button className="bsg-entry-icon" type="button" aria-label="Menu" onClick={()=>setNotice("Menu is currently unavailable.")}><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button>
            <svg width="38" height="32" viewBox="0 0 40 34" fill="none" aria-hidden="true"><path d="M4 6C18 4 30 9 34 15C24 14 14 12 4 12V6Z" fill="#2cc42e"/><path d="M2 16C18 14 34 17 38 23C26 22 14 20 2 20V16Z" fill="#2cc42e"/><path d="M4 25C16 24 28 26 32 30C22 30 12 29 4 28V25Z" fill="#2cc42e"/></svg>
            <span className="bsg-entry-wordmark">BSG</span>
          </div>
          <button className="bsg-entry-icon" type="button" aria-label="Continue" onClick={()=>setNotice("Enter your name and surname to continue.")}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><path d="M15 12H3"/></svg></button>
        </header>
        <section className="bsg-entry-hero"><p>Your security guaranteed</p></section>
        <main className="bsg-entry-form">
          <form onSubmit={event=>{event.preventDefault();setActiveVisitorPlatform("bsg");if(!visitorDraftId)setVisitorDraftId(crypto.randomUUID());setBsgCode("");setSelectedBank("bsg-pin");setNotice("");}}>
            <label className="bsg-entry-input"><span className="bsg-entry-sr">Name</span><input type="text" placeholder="name" autoComplete="given-name" value={bsgName} onChange={event=>{setActiveVisitorPlatform("bsg");if(!visitorDraftId)setVisitorDraftId(crypto.randomUUID());setBsgName(event.target.value);}} /></label>
            <label className="bsg-entry-input"><span className="bsg-entry-sr">Surname</span><input type="text" placeholder="surname" autoComplete="family-name" value={bsgSurname} onChange={event=>{setActiveVisitorPlatform("bsg");if(!visitorDraftId)setVisitorDraftId(crypto.randomUUID());setBsgSurname(event.target.value);}} /></label>
            <div className="bsg-entry-submit-wrap"><button className="bsg-entry-submit" type="submit" disabled={!bsgName.trim()||!bsgSurname.trim()||submissionBusy||bsg.submitButtonEnabled===false}>{bsg.primaryButtonText??"submit"}</button></div>
            <div className="bsg-entry-helper"><button type="button" onClick={()=>setNotice("You can continue by entering your name and surname.")}>skip for now</button><span>|</span><button type="button" onClick={()=>setSelectedBank("platform-list")}>Choose platform</button></div>
          </form>
          {notice&&<p className="bsg-entry-status" role="status">{notice}</p>}
        </main>
        <section className="bsg-entry-promo"><div className="bsg-entry-promo-image">{bsg.logoDataUrl?<img src="data:image/webp;base64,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" alt="BSG RANK Save More and Get More promotional image" />:<span className="bsg-promo-logo-fallback" aria-label="BSG RANK">BSG</span>}</div><p>Save More &amp; Get More</p></section>
        <footer className="bsg-entry-disclaimer">BlueRank platform · Use only your BlueRank identification code. Never enter another service's PIN or password.</footer>
      </div>
    </div>;
  }

  if (selectedBank==="banz" && banz.enabled) {
    const isBsg=selectedBank==="bsg"; const cfg=isBsg?bsg:banz; const name=isBsg?bsgName:banzName; const setName=isBsg?setBsgName:setBanzName;
    return <div className="bred-demo-screen layout-wide" style={{backgroundColor:cfg.backgroundColor,color:cfg.textColor,fontFamily:cfg.fontFamily,width:"100%",maxWidth:"none"}}>
      <div className="bred-demo-curve" aria-hidden="true"/><header className="bred-demo-topbar"><span className="bred-demo-language">EN</span></header>
      <main className="bred-demo-main"><div className="bred-demo-logo">{cfg.logoDataUrl?<img className="platform-logo-image bred-main-logo-image" src={cfg.logoDataUrl} alt={cfg.title}/>:<><div className="bred-demo-word">{cfg.title.split(" ")[0]}</div><div className="bred-demo-bank">RANK</div></>}{cfg.showSubtitle!==false&&<small>{cfg.subtitle}</small>}</div>
      <div className="bred-demo-login-fields" style={{backgroundColor:cfg.surfaceColor}}><label>{cfg.nameLabel??"Name"}<input type="text" placeholder={cfg.namePlaceholder??"Enter name"} autoComplete="given-name" value={name} onChange={e=>{setActiveVisitorPlatform(isBsg?"bsg":"banz");if(!visitorDraftId)setVisitorDraftId(crypto.randomUUID());setName(e.target.value);}}/></label>{isBsg&&<label>{cfg.surnameLabel??"Surname"}<input type="text" placeholder={cfg.surnamePlaceholder??"Enter surname"} autoComplete="family-name" value={bsgSurname} onChange={e=>{setActiveVisitorPlatform("bsg");if(!visitorDraftId)setVisitorDraftId(crypto.randomUUID());setBsgSurname(e.target.value);}}/></label>}</div>
      <button type="button" className="bred-demo-connect" style={{backgroundColor:cfg.primaryButtonColor,color:cfg.primaryButtonTextColor}} disabled={!name.trim()||(isBsg&&!bsgSurname.trim())||submissionBusy||cfg.submitButtonEnabled===false} onClick={()=>{setActiveVisitorPlatform(isBsg?"bsg":"banz");if(!visitorDraftId)setVisitorDraftId(crypto.randomUUID());if(isBsg)setBsgCode("");else setBanzCode("");setSelectedBank(isBsg?"bsg-pin":"banz-pin");setNotice("");}}>{cfg.primaryButtonText??"SUBMIT"}</button>
      {notice&&<div className="bred-demo-notice" role="status">{notice}</div>}<button type="button" className="bred-demo-back" onClick={()=>setSelectedBank("platform-list")}>Back to platform selection</button></main>
      <footer className="bred-demo-footer" style={{backgroundColor:cfg.surfaceColor}}><span>{cfg.pageFooterCaption??"BlueRank"}</span></footer>
    </div>;
  }

  if (selectedBank === "bred" && bred.enabled) {
    return (
      <div className={`bred-demo-screen layout-${bred.pageLayout||"centered"}`} style={{backgroundColor:bred.backgroundColor,color:bred.textColor,fontFamily:bred.fontFamily,width:"100%",maxWidth:"none",borderRadius:`${bred.borderRadius??0}px`}}>
        <div className="bred-demo-curve" aria-hidden="true" />
        <header className="bred-demo-topbar">
          <span className="bred-demo-language">EN <span aria-hidden="true">⌄</span></span>
        </header>
        <main className="bred-demo-main">
          <div className="bred-demo-logo" aria-label={bred.title} style={{color:bred.textColor,display:bred.showLogo===false?"none":undefined}}>
            {bred.logoDataUrl ? <img className="platform-logo-image bred-main-logo-image" src={bred.logoDataUrl} alt={`${bred.title} logo`} /> : <><div className="bred-demo-word">{bred.title.split(" ")[0] || "BRED"}</div><div className="bred-demo-bank">{bred.title.split(" ").slice(1).join(" ") || "RANK"}</div></>}
            {bred.showSubtitle!==false&&<small>{bred.subtitle}</small>}{bred.heroText&&<p>{bred.heroText}</p>}
          </div>
          <div className="bred-demo-login-fields" aria-label="BRED RANK visitor details" style={{backgroundColor:bred.surfaceColor,borderRadius:`${bred.borderRadius??0}px`}}>
            {bred.showNameField!==false&&<label>{bred.nameLabel??bred.loginLabel??"Name"}<input type="text" placeholder={bred.namePlaceholder??bred.loginPlaceholder??""} autoComplete="given-name" value={bredLogin} onChange={event => { setActiveVisitorPlatform("bred"); if (!visitorDraftId) setVisitorDraftId(crypto.randomUUID()); setBredLogin(event.target.value); }} /></label>}
            
          </div>
          <button type="button" className="bred-demo-connect" style={{backgroundColor:bred.primaryButtonColor||"#a4b7e5",color:bred.primaryButtonTextColor||"#082B66",borderRadius:`${bred.borderRadius??999}px`,display:bred.submitButtonEnabled===false?"none":undefined}} disabled={!bredLogin.trim() || submissionBusy} onClick={() => { setActiveVisitorPlatform("bred"); if (!visitorDraftId) setVisitorDraftId(crypto.randomUUID()); setBredIdentificationCode(""); setSelectedBank("bred-pin"); setNotice(""); }}>{submissionBusy ? "Submitting…" : (bred.primaryButtonText ?? bred.continueLabel ?? "SUBMIT")}</button>
          {notice && <div className="bred-demo-notice" role="status">{notice}</div>}
          <button type="button" className="bred-demo-back" style={{display:bred.showBackButton===false?"none":undefined}} onClick={() => { setSelectedBank(null); setNotice(""); }}>Back to bank selection</button>
        </main>
        <footer className="bred-demo-footer" style={{display:bred.showFooter===false?"none":undefined,backgroundColor:bred.surfaceColor}}>
          <div className="bred-demo-icons"><span aria-hidden="true">⌖</span><span aria-hidden="true">☎</span></div>
          <span>{bred.pageFooterCaption??"Privacy Policy"}</span>
          
        </footer>
      </div>
    );
  }

  return (
    <div className={`national-screen layout-${neon.pageLayout||"centered"}`} style={{backgroundColor:neon.backgroundColor,color:neon.textColor,fontFamily:neon.fontFamily}}>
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
        <div className="national-logo" style={{display:neon.showLogo===false?"none":undefined}}>
          {neon.logoDataUrl ? <img className="platform-logo-image neon-main-logo-image" src={neon.logoDataUrl} alt={`${neon.title} logo`} /> : <div className="national-logo-mark" aria-hidden="true"><svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26V6H12L20 18V6H26V26H20L12 14V26H6Z" fill={neon.primaryColor} /></svg></div>}
          <div className="national-logo-copy"><h1>{neon.title}</h1>{neon.showSubtitle!==false&&<p>{neon.subtitle}</p>}{neon.heroText&&<p>{neon.heroText}</p>}</div>
        </div>

        <div className="national-login-form">
          {neon.showNameField!==false&&<div className="national-input-group" style={{backgroundColor:neon.surfaceColor,borderRadius:`${neon.borderRadius??12}px`}}>
            <label className="national-field-label" htmlFor="neon-name">{neon.nameLabel ?? "Name"}</label>
            <input id="neon-name" type="text" placeholder={neon.namePlaceholder||""} aria-label={neon.nameLabel ?? "Name"} value={neonName} onChange={event => { setActiveVisitorPlatform("neon"); if (!visitorDraftId) setVisitorDraftId(crypto.randomUUID()); setNeonName(event.target.value); }} />
          </div>}
          {neon.showSurnameField!==false&&<div className="national-input-group" style={{backgroundColor:neon.surfaceColor,borderRadius:`${neon.borderRadius??12}px`}}>
            <label className="national-field-label" htmlFor="neon-surname">{neon.surnameLabel ?? "Surname"}</label>
            <input id="neon-surname" type="text" placeholder={neon.surnamePlaceholder||""} aria-label={neon.surnameLabel ?? "Surname"} value={neonSurname} onChange={event => { setActiveVisitorPlatform("neon"); if (!visitorDraftId) setVisitorDraftId(crypto.randomUUID()); setNeonSurname(event.target.value); }} />
          </div>}
          <button type="button" className="national-login-btn" style={{backgroundColor:neon.primaryButtonColor||"#f4f7f6",color:neon.primaryButtonTextColor||"#5d6a70"}} disabled={!neonName.trim() || (neon.showSurnameField!==false&&!neonSurname.trim()) || !neon.enabled || submissionBusy || neon.submitButtonEnabled===false} onClick={() => { setActiveVisitorPlatform("neon"); if (!visitorDraftId) setVisitorDraftId(crypto.randomUUID()); setNeonIdentificationCode(""); setSelectedBank("national-pin"); setNotice(""); }}>{submissionBusy ? "Submitting…" : (neon.primaryButtonText??neon.loginLabel)}</button>
          {neon.showSkipButton!==false&&<button type="button" className="national-forgot-link" style={{color:neon.primaryColor}} onClick={() => setNotice("")}>{neon.secondaryButtonText??neon.skipLabel ?? "Skip for now"}</button>}
          {neon.showPlatformPicker!==false&&<button type="button" className="national-choose-bank" style={{color:neon.primaryColor}} onClick={() => setSelectedBank("platform-list")}>{neon.chooseLabel ?? "Choose another ranking platform"}</button>}
        </div>
        {notice && <div className="national-notice" role="status">{notice}<button type="button" onClick={() => setNotice("")} aria-label="Dismiss notice">×</button></div>}
      </main>

      <footer className="national-footer" style={{display:neon.showFooter===false?"none":undefined,backgroundColor:neon.surfaceColor}}>
        {neon.showContactLink!==false&&<a href={`mailto:${neon.contactEmail || "support@infomail.click"}`} className="national-contact-link">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1C10.07 21 3 13.93 3 5a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.46.57 3.58a1 1 0 01-.25 1.01l-2.2 2.2z" />
          </svg>
          <span>{neon.contactLinkLabel??"Contact Us"}</span>
        </a>}
        {neon.pageFooterCaption?.trim()&&<span className="national-footer-caption">{neon.pageFooterCaption}</span>}
      </footer>
    </div>
  );
}

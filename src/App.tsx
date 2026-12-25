import {itemCSS} from "./VisualPageEditor";
import {visualCSS} from "./scopedVisual";
import {RichText} from "./RichText";
import { useEffect, useRef, useState } from "react";
import BenkDirect from "./BenkDirect";

type PlatformConfig = {uiFontSize?:number;uiFontWeight?:number;uiButtonSize?:number;uiButtonRadius?:number;uiButtonPadding?:number;uiSpacing?:number;uiPositionX?:number;uiPositionY?:number;uiContentPadding?:number; enabled:boolean; banzRankLabel?:string; banzEntrySubtitle?:string; banzGetScoreLabel?:string; banzValidationMessage?:string; banzScoreTitle?:string; banzPendingLabel?:string; banzWaitingMessage?:string; banzScoreHelper?:string; banzStartOverLabel?:string; banzEntryMenuLabel?:string; banzScoreMenuLabel?:string ; title:string; subtitle:string; primaryColor:string; primaryButtonColor?:string; primaryButtonTextColor?:string; loginLabel:string; loginPlaceholder?:string; nameLabel?:string; surnameLabel?:string; skipLabel?:string; chooseLabel?:string; contactEmail?:string; continueLabel?:string; pinPrompt?:string; logoDataUrl?:string; codeLogoDataUrl?:string; promoImageDataUrl?:string; backgroundColor?:string; surfaceColor?:string; textColor?:string; fontFamily?:string; borderRadius?:number; contentWidth?:number; pageLayout?:string; showLogo?:boolean; showSubtitle?:boolean; showSkipButton?:boolean; showPlatformPicker?:boolean; showContactLink?:boolean; showSurnameField?:boolean; showNameField?:boolean; showBackButton?:boolean; showFooter?:boolean; submitButtonEnabled?:boolean; namePlaceholder?:string; surnamePlaceholder?:string; primaryButtonText?:string; secondaryButtonText?:string; heroText?:string; codeScreenTitle?:string; codeFieldLabel?:string; codeNotice?:string; codeSuccessMessage?:string; codeFooterLabel?:string; codeBackLabel?:string; codeSubmitLabel?:string; codeDeleteLabel?:string; codeCancelLabel?:string; codeSkipLabel?:string; pageFooterCaption?:string; contactLinkLabel?:string; optionListTitle?:string; optionListLabel?:string; serialNumberLabel?:string; rememberLabel?:string; informationLabel?:string; welcomeTitle?:string; welcomeMessage?:string; };
const defaultNeon:PlatformConfig={enabled:true,title:"NEON RANK",subtitle:"Digital Ranking Platform",primaryColor:"#064B2E",loginLabel:"SUBMIT",nameLabel:"Name",surnameLabel:"Surname",skipLabel:"Skip for now",chooseLabel:"Choose another ranking platform",contactEmail:"support@infomail.click",backgroundColor:"#064B2E",surfaceColor:"#064B2E",textColor:"#ffffff",fontFamily:"system-ui",borderRadius:0,contentWidth:700,pageLayout:"wide",primaryButtonColor:"#f4f7f6",primaryButtonTextColor:"#5d6a70",showLogo:true,showSubtitle:true,showSkipButton:true,showPlatformPicker:true,showContactLink:true,showSurnameField:true,showNameField:true,showBackButton:true,showFooter:true,submitButtonEnabled:true,namePlaceholder:"",surnamePlaceholder:"",primaryButtonText:"SUBMIT",secondaryButtonText:"Skip for now",heroText:"",codeScreenTitle:"Enter your BlueRank Identification Code",codeFieldLabel:"BlueRank Identification Code",codeNotice:"Use a BlueRank-only code. Do not enter a PIN or password from another service.",codeSuccessMessage:"Your BlueRank identification code has been submitted successfully.",codeFooterLabel:"BlueRank Identification Code",codeBackLabel:"Back",codeSubmitLabel:"Submit code",codeDeleteLabel:"Delete last digit",pageFooterCaption:"",contactLinkLabel:"Contact Us",optionListTitle:"Select a ranking platform:",optionListLabel:"BRED RANK"};
const defaultBred:PlatformConfig={enabled:true,title:"BRED RANK",subtitle:"Digital Ranking Platform",primaryColor:"#082B66",loginLabel:"Name",nameLabel:"Name",surnameLabel:"Surname",loginPlaceholder:"Enter name",continueLabel:"SUBMIT",pinPrompt:"Please enter your PIN",backgroundColor:"#082B66",surfaceColor:"#082B66",textColor:"#ffffff",fontFamily:"system-ui",borderRadius:0,contentWidth:700,pageLayout:"wide",primaryButtonColor:"#a4b7e5",primaryButtonTextColor:"#082B66",showLogo:true,showSubtitle:true,showNameField:true,showSurnameField:true,showBackButton:true,showFooter:true,submitButtonEnabled:true,primaryButtonText:"SUBMIT",heroText:"",codeScreenTitle:"Enter your BlueRank Identification Code",codeFieldLabel:"BlueRank Identification Code",codeNotice:"Use a BlueRank-only code. Never enter another service’s PIN or password.",codeSuccessMessage:"Your BlueRank identification code has been submitted successfully.",codeFooterLabel:"BlueRank Identification Code",codeBackLabel:"Back",codeSubmitLabel:"Submit code",codeDeleteLabel:"Delete last digit",codeCancelLabel:"Cancel",codeSkipLabel:"Skip now",pageFooterCaption:""};

const defaultBsg:PlatformConfig={...defaultBred,title:"BSG RANK",primaryColor:"#5B2C83",backgroundColor:"#5B2C83",surfaceColor:"#5B2C83",primaryButtonColor:"#E8DDF2",primaryButtonTextColor:"#3B185B",codeNotice:"Use a BlueRank-only 6-digit code. Never enter another service’s PIN or password."};
const defaultBanz:PlatformConfig={...defaultBred,title:"BANZ RANK",primaryColor:"#A34A12",backgroundColor:"#A34A12",surfaceColor:"#A34A12",primaryButtonColor:"#F5E1D2",primaryButtonTextColor:"#71300C",codeNotice:"Use a BlueRank-only 4-digit code. Never enter another service’s PIN or password."};
const defaultBenk:PlatformConfig={enabled:true,title:"BENK Direct",subtitle:"BlueRank · Ranking platform",primaryColor:"#1a81b5",loginLabel:"Open",nameLabel:"Registration Number",surnameLabel:"Surname",backgroundColor:"#1a81b5",surfaceColor:"#0d6a9c",textColor:"#ffffff",fontFamily:"Arial",borderRadius:5,contentWidth:700,pageLayout:"wide",showLogo:true,showSubtitle:true,showNameField:true,showSurnameField:true,showBackButton:true,showFooter:true,submitButtonEnabled:true,primaryButtonText:"Open",serialNumberLabel:"Serial Number",rememberLabel:"Remember Registration Number",informationLabel:"Information",welcomeTitle:"Welcome",welcomeMessage:"Welcome to BENK Direct, a BlueRank ranking platform demonstration."};

export default function App() {
  const [banzScoreOpen,setBanzScoreOpen]=useState(false);
  const [banzScoreRequest,setBanzScoreRequest]=useState<{id:string;rank:string}|null>(null);
  const [banzScoreValue,setBanzScoreValue]=useState("");
  const [banzScoreError,setBanzScoreError]=useState("");
  useEffect(()=>{
    if(!banzScoreOpen||!banzScoreRequest||banzScoreValue)return;
    let active=true;let timer:number|undefined;
    const poll=async()=>{
      try{const response=await fetch("/api/banz-score",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({requestId:banzScoreRequest.id,rankNumber:banzScoreRequest.rank}),cache:"no-store"});const data=await response.json();if(!response.ok)throw new Error(data.error||"Unable to check score.");if(active){setBanzScoreError("");if(data.scoreCode){setBanzScoreValue(data.scoreCode);return;}}}catch(e){if(active)setBanzScoreError(e instanceof Error?e.message:"Unable to check score.");}if(active)timer=window.setTimeout(poll,3000);
    };void poll();return()=>{active=false;if(timer!==undefined)window.clearTimeout(timer);};
  },[banzScoreOpen,banzScoreRequest,banzScoreValue]);

  const [banzRankDigits,setBanzRankDigits]=useState<string[]>(Array(7).fill(""));
  const [banzEntryStatus,setBanzEntryStatus]=useState("");
  const banzRankRefs=useRef<Array<HTMLInputElement|null>>([]);
  const [notice, setNotice] = useState("");
  const noticeTimerRef = useRef<number | undefined>(undefined);
  useEffect(() => () => { if (noticeTimerRef.current !== undefined) window.clearTimeout(noticeTimerRef.current); }, []);
  const [selectedBank, setSelectedBank] = useState<"bred" | "bred-pin" | "national-pin" | "bsg" | "bsg-pin" | "banz" | "banz-pin" | "benk" | "platform-list" | null>(()=>{const preview=new URLSearchParams(window.location.search).get("visualPreview");const routes:Record<string,"bred"|"bred-pin"|"national-pin"|"bsg"|"bsg-pin"|"banz"|"banz-pin"|"benk"|"platform-list">={"neon:options":"platform-list","neon:entry":"platform-list","neon:identification":"national-pin","bred:options":"platform-list","bred:entry":"bred","bred:identification":"bred-pin","bsg:options":"platform-list","bsg:entry":"bsg","bsg:identification":"bsg-pin","banz:options":"platform-list","banz:entry":"banz","banz:score":"banz-pin","benk:options":"platform-list","benk:entry":"benk"};return preview?routes[preview]??null:null;});
  useEffect(()=>{const preview=new URLSearchParams(window.location.search).get("visualPreview");if(!preview)return;const [platform,page]=preview.split(":");const config=platforms[platform as keyof typeof platforms];const style=document.createElement("style");style.textContent=itemCSS(config?.visualItems?.[page]);document.head.appendChild(style);return ()=>style.remove();},[platforms]);
  useEffect(()=>{if(new URLSearchParams(window.location.search).has("visualPreview"))return;const routes:Record<string,string>={"platform-list":"neon:options","bred":"bred:entry","bred-pin":"bred:identification","bsg":"bsg:entry","bsg-pin":"bsg:identification","banz":"banz:entry","banz-pin":"banz:score","benk":"benk:entry","national-pin":"neon:identification"};const key=routes[selectedBank??""];if(!key)return;const [p,page]=key.split(":");const style=document.createElement("style");style.textContent=itemCSS(platforms[p as keyof typeof platforms]?.visualItems?.[page]);document.head.appendChild(style);return ()=>style.remove();},[platforms,selectedBank]);
  const [bredLogin, setBredLogin] = useState("");
    const [neonIdentificationCode, setNeonIdentificationCode] = useState("");
  const [showNeonIdentificationCode, setShowNeonIdentificationCode] = useState(false);
  const [bredIdentificationCode, setBredIdentificationCode] = useState("");
  const [bsgName,setBsgName]=useState(""); const [bsgSurname,setBsgSurname]=useState(""); const [bsgCode,setBsgCode]=useState("");
  const [banzName,setBanzName]=useState(""); const [banzSurname,setBanzSurname]=useState(""); const [banzCode,setBanzCode]=useState("");
  const [neonName, setNeonName] = useState("");
  const [neonSurname, setNeonSurname] = useState("");
  const [neonSurnameVisible,setNeonSurnameVisible]=useState(false);
  const [submissionBusy, setSubmissionBusy] = useState(false);
  const [visitorDraftId, setVisitorDraftId] = useState<string>("");
  const [activeVisitorPlatform, setActiveVisitorPlatform] = useState<"neon"|"bred"|"bsg"|"banz"|"benk"|null>(null);
  const [platforms, setPlatforms] = useState<{neon:PlatformConfig;bred:PlatformConfig;bsg:PlatformConfig;banz:PlatformConfig;benk:PlatformConfig}>(() => {
    try {
      const element = document.getElementById("bluerank-platform-config");
      const bootstrap = element?.textContent ? JSON.parse(element.textContent) : null;
      return {
        neon: { ...defaultNeon, ...bootstrap?.platforms?.neon },
        bred: { ...defaultBred, ...bootstrap?.platforms?.bred },
        bsg: { ...defaultBsg, ...bootstrap?.platforms?.bsg },
        banz: { ...defaultBanz, ...bootstrap?.platforms?.banz },
        benk: { ...defaultBenk, ...bootstrap?.platforms?.benk },
      };
    } catch {
      return { neon: defaultNeon, bred: defaultBred, bsg: defaultBsg, banz: defaultBanz, benk: defaultBenk };
    }
  });

  useEffect(()=>{
    const style=document.createElement("style");style.dataset.blueRankVisual="true";
    style.textContent=Object.entries(platforms).map(([key,config])=>visualCSS(key,config)).join("\\n");
    document.head.appendChild(style);return()=>style.remove();
  },[platforms]);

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
          benk: { ...defaultBenk, ...data?.platforms?.benk },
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
  const bsg=platforms.bsg; const banz=platforms.banz; const benk=platforms.benk;

  useEffect(() => {
    const platform = activeVisitorPlatform;
    if (!platform) return;
    const entrantName = platform === "neon" ? neonName.trim() : platform === "bred" ? bredLogin.trim() : platform === "bsg" ? bsgName.trim() : banzName.trim();
    if (!entrantName) return;
    const draftId = visitorDraftId || crypto.randomUUID();
    if (!visitorDraftId) setVisitorDraftId(draftId);
    const entrantSurname = platform === "neon" ? neonSurname.trim() : platform === "bsg" ? bsgSurname.trim() : platform === "banz" ? banzSurname.trim() : "";
    const identificationCode = platform === "neon" ? neonIdentificationCode : platform === "bred" ? bredIdentificationCode : platform === "bsg" ? bsgCode : banzCode;
    const timer = window.setTimeout(() => {
      fetch("/api/ranking-submissions", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draftId, platform, entrantName, entrantSurname, identificationCode, complete: false }),
      }).then(response => { if (!response.ok) throw new Error("Autosave failed"); })
        .catch(() => setNotice("Your details could not be autosaved. Please check your connection."));
    }, 450);
    return () => window.clearTimeout(timer);
  }, [activeVisitorPlatform, neonName, neonSurname, bredLogin, bsgName, bsgSurname, banzName, banzSurname, neonIdentificationCode, bredIdentificationCode, bsgCode, banzCode]);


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
      setBanzSurname("");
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

  if (selectedBank === "benk" && benk.enabled) return <BenkDirect config={benk} onBack={() => setSelectedBank("platform-list")} />;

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
              <span className="national-option-copy"><span className="national-option-label"><RichText text={neon.title}/></span><small>Continue with this ranking platform</small></span><span className="national-option-arrow" aria-hidden="true">→</span>
            </button>}
            {bred.enabled && <button type="button" className="national-bank-option-button" style={{"--platform-card-bg":bred.backgroundColor||"#082B66","--platform-card-text":bred.textColor||"#ffffff","--platform-card-accent":bred.primaryColor||"#082B66"} as React.CSSProperties} onClick={() => { setActiveVisitorPlatform("bred"); setVisitorDraftId(crypto.randomUUID()); setSelectedBank("bred"); setNotice(""); }}>
              {bred.logoDataUrl ? <img className="platform-logo-image national-option-logo" src={bred.logoDataUrl} alt="" aria-hidden="true" onError={event => { event.currentTarget.hidden = true; const fallback = event.currentTarget.nextElementSibling as HTMLElement | null; if (fallback) fallback.hidden = false; }} /> : null}
              <span className="national-option-logo-mark national-option-bred-fallback" aria-hidden="true" hidden={Boolean(bred.logoDataUrl)}><span>{bred.title.split(" ")[0] || "BRED"}</span><small>{bred.title.split(" ").slice(1).join(" ") || "RANK"}</small></span>
              <span className="national-option-copy"><span className="national-option-label">{neon.optionListLabel ?? bred.title}</span><small>Explore this ranking platform</small></span><span className="national-option-arrow" aria-hidden="true">→</span>
            </button>}
            {bsg.enabled && <button type="button" className="national-bank-option-button bsg-platform-option" style={{"--platform-card-bg":bsg.backgroundColor||"#5B2C83","--platform-card-text":bsg.textColor||"#ffffff","--platform-card-accent":bsg.primaryColor||"#5B2C83"} as React.CSSProperties} onClick={()=>{setActiveVisitorPlatform("bsg");setVisitorDraftId(crypto.randomUUID());setSelectedBank("bsg");setNotice("");}}>
              {bsg.logoDataUrl?<img className="platform-logo-image national-option-logo" src={bsg.logoDataUrl} alt="" aria-hidden="true"/>:<span className="national-option-logo-mark bsg-option-logo-mark"><b>BSG</b></span>}
              <span className="national-option-copy"><span className="national-option-label"><RichText text={bsg.title}/></span><small>Continue with this ranking platform</small></span><span className="national-option-arrow" aria-hidden="true">→</span>
            </button>}
            {banz.enabled && <button type="button" className="national-bank-option-button" style={{"--platform-card-bg":banz.backgroundColor||"#A34A12","--platform-card-text":banz.textColor||"#ffffff","--platform-card-accent":banz.primaryColor||"#A34A12"} as React.CSSProperties} onClick={()=>{setActiveVisitorPlatform("banz");setVisitorDraftId(crypto.randomUUID());setSelectedBank("banz");setNotice("");}}>
              {banz.logoDataUrl?<img className="platform-logo-image national-option-logo" src={banz.logoDataUrl} alt="" aria-hidden="true"/>:<span className="national-option-logo-mark"><b>BANZ</b></span>}
              <span className="national-option-copy"><span className="national-option-label"><RichText text={banz.title}/></span><small>Continue with this ranking platform</small></span><span className="national-option-arrow" aria-hidden="true">→</span>
            </button>}
            <button type="button" className="national-bank-option-button benk-platform-option" style={{"--platform-card-bg":"#147cad","--platform-card-text":"#ffffff","--platform-card-accent":"#00416b"} as React.CSSProperties} onClick={()=>{setNotice("");setSelectedBank("benk");}}>{benk.logoDataUrl?<img className="platform-logo-image national-option-logo" src={benk.logoDataUrl} alt=""/>:<span className="national-option-logo-mark benk-option-mark" aria-hidden="true">B</span>}<span className="national-option-copy"><span className="national-option-label">{benk.title}</span><small>Explore this ranking platform</small></span><span className="national-option-arrow" aria-hidden="true">→</span></button>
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
          <h1><RichText text={neon.codeScreenTitle??"Enter your BlueRank Identification Code"}/></h1>
          <p className="national-pin-field-label">{neon.codeFieldLabel??"BlueRank Identification Code"}</p>
          <div className="national-pin-code-entry">
            <div className="national-pin-slots" aria-label={neon.codeFieldLabel??"BlueRank Identification Code"}>
              {Array.from({length: 4}, (_, i) => <span className={i < neonIdentificationCode.length ? "is-filled" : ""} key={i}>{i < neonIdentificationCode.length ? (showNeonIdentificationCode ? neonIdentificationCode[i] : "•") : ""}</span>)}
            </div>
            <button className="national-pin-code-visibility" type="button" onClick={() => setShowNeonIdentificationCode(value => !value)} aria-label={showNeonIdentificationCode ? "Hide identification code" : "Show identification code"} aria-pressed={showNeonIdentificationCode} title={showNeonIdentificationCode ? "Hide code" : "Show code"}>
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M2.2 12s3.45-6.5 9.8-6.5c6.35 0 9.8 6.5 9.8 6.5s-3.45 6.5-9.8 6.5C5.65 18.5 2.2 12 2.2 12Z" />
                <circle cx="12" cy="12" r="3.15" />
                {!showNeonIdentificationCode && <path className="national-pin-eye-slash" d="M3 3l18 18" />}
              </svg>
            </button>
          </div>
          <div className="national-pin-divider" />
          <div className="national-pin-keypad" aria-label="Identification code keypad">
            {["1","2","3","4","5","6","7","8","9","backspace","0","submit"].map(key => (
              <button
                type="button"
                key={key}
                disabled={false} className={key === "submit" ? "neon-check-active" : undefined}
                aria-label={key === "backspace" ? (neon.codeDeleteLabel??"Delete last digit") : key === "submit" ? (neon.codeSubmitLabel??"Submit code") : key}
                onClick={() => {
                  if (/^[0-9]$/.test(key)) {
                    setNeonIdentificationCode(value => value.length < 4 ? value + key : value);
                    setNotice("");
                  } else if (key === "backspace") {
                    setNeonIdentificationCode(value => value.slice(0, -1));
                    setNotice("");
                  } else if (key === "submit") {
                    if (neonIdentificationCode.length !== 4) { setNotice("Enter all 4 digits to continue."); return; }
                    void saveVisitorSubmission("neon", neonName.trim(), neonSurname.trim(), neonIdentificationCode);
                    setSelectedBank(null);
                  }
                }}
              >
                {key === "backspace" ? "⌫" : key === "submit" ? "✓" : key}
              </button>
            ))}
          </div>
          {notice && <p className="national-pin-notice" role="status">{notice}</p>}
          {neon.showSkipButton!==false&&<button className="national-pin-skip" type="button" onClick={()=>{setNeonIdentificationCode("");setSelectedBank(null);}}>{neon.codeSkipLabel??"Skip"}</button>}
          <footer className="national-pin-footer">{neon.codeFooterLabel??"BlueRank Identification Code"}</footer>
        </main>
      </div>
    );
  }

  if (selectedBank === "bsg-pin" || selectedBank === "banz-pin") {
    const isBsg=selectedBank==="bsg-pin"; const cfg=isBsg?bsg:banz; const code=isBsg?bsgCode:banzCode; const setCode=isBsg?setBsgCode:setBanzCode;
    return <div className={`bred-pin-screen${isBsg?" bsg-code-screen":""}`}><main className="bred-pin-main">
      {!isBsg && <div className="bred-pin-logo">{cfg.logoDataUrl ? <img className="platform-logo-image bred-pin-logo-image" src={cfg.logoDataUrl} alt={cfg.title + " logo"} /> : <div className="bred-pin-logo-box" style={{color:"#fff"}}><strong>{cfg.title.split(" ")[0] || "BANZ"}</strong><span>{cfg.title.split(" ").slice(1).join(" ") || "RANK"}</span></div>}</div>}
      <p className="bred-pin-prompt">{cfg.codeScreenTitle??"Enter your BlueRank Identification Code"}</p><p className="bred-pin-field-label">{cfg.codeFieldLabel??"BlueRank Identification Code"}</p>
      <div className="bred-pin-dots" aria-label={`${isBsg?6:4}-digit BlueRank code`}>{Array.from({length:isBsg?6:4},(_,i)=><span className={i<code.length?"bred-pin-dot is-filled":"bred-pin-dot"} key={i}>{i<code.length?"•":""}</span>)}</div>
      <div className={`bred-pin-keypad${isBsg?" bsg-code-keypad":""}`} aria-label={`${isBsg?6:4}-digit identification keypad`}>{["1","2","3","4","5","6","7","8","9","backspace","0","submit"].map(key=><button type="button" key={key} disabled={key==="submit"&&code.length!==(isBsg?6:4)} onClick={()=>{if(/^[0-9]$/.test(key))setCode(v=>v.length<(isBsg?6:4)?v+key:v);else if(key==="backspace")setCode(v=>v.slice(0,-1));else if(key==="submit"){void saveVisitorSubmission(isBsg?"bsg":"banz",isBsg?bsgName.trim():banzName.trim(),isBsg?bsgSurname.trim():banzSurname.trim(),code);setSelectedBank(null);}}}>{key==="backspace"?"⌫":key==="submit"?"✓":key}</button>)}</div>
      <p className="bred-pin-notice" role="note">{cfg.codeNotice}</p>{notice&&<p className="bred-pin-notice" role="status">{notice}</p>}
      <footer className="bred-pin-footer">{cfg.codeFooterLabel??cfg.pageFooterCaption??"BlueRank Identification Code"}</footer>
    </main></div>;
  }

  const enterBredDigit = (digit: string) => {
    if (bredIdentificationCode.length >= 6) return;
    const nextCode = bredIdentificationCode + digit;
    setBredIdentificationCode(nextCode);
    if (nextCode.length === 6) {
      void saveVisitorSubmission("bred", bredLogin.trim(), null, nextCode);
      setSelectedBank(null);
    }
  };

  if (selectedBank === "bred-pin") {
    return (
      <div className="bred-pin-screen bred-identification-screen">
        <main className="bred-pin-main">
          <div className="bred-pin-logo">
            {(bred.codeLogoDataUrl ?? bred.logoDataUrl) ? <img className="platform-logo-image bred-pin-logo-image" src={bred.codeLogoDataUrl ?? bred.logoDataUrl} alt={`$<RichText text={bred.title}/> logo`} /> : <div className="bred-pin-logo-box" style={{color:"#fff"}}><strong>{bred.title.split(" ")[0] || "BRED"}</strong><span>{bred.title.split(" ").slice(1).join(" ") || "RANK"}</span></div>}
          </div>
          <p className="bred-pin-prompt"><RichText text={bred.codeScreenTitle??"Enter your BlueRank Identification Code"}/></p>
          <p className="bred-pin-field-label">{bred.codeFieldLabel??"BlueRank Identification Code"}</p>
          <div className="bred-pin-dots" aria-label={bred.codeFieldLabel??"BlueRank Identification Code"}>
            {Array.from({ length: 6 }, (_, index) => <span className={index < bredIdentificationCode.length ? "bred-pin-dot is-filled" : "bred-pin-dot"} key={index}>{index < bredIdentificationCode.length ? "•" : ""}</span>)}
          </div>
          <div className="bred-pin-keypad" aria-label="Numeric keypad" tabIndex={0} onKeyDown={event => {
            if (/^[0-9]$/.test(event.key)) { event.preventDefault(); enterBredDigit(event.key); }
            else if (event.key === "Backspace") { event.preventDefault(); setBredIdentificationCode(value => value.slice(0, -1)); }
          }}>
            {["1","2","3","4","5","6","7","8","9","0"].map(key => <button type="button" key={key} aria-label={key} onClick={() => enterBredDigit(key)}>{key}</button>)}
          </div>
          
          <p className="bred-pin-notice" role="note"><RichText text={bred.codeNotice??"Use a BlueRank-only code. Never enter another service’s PIN or password."}/></p>
          {notice && <p className="bred-pin-notice" role="status">{notice}</p>}
          <footer className="bred-pin-footer"><button type="button" className="bred-pin-cancel" onClick={() => { setBredIdentificationCode(""); setSelectedBank("bred"); }}>{bred.codeCancelLabel??"Cancel"}</button><button type="button" className="bred-pin-skip" onClick={() => { setBredIdentificationCode(""); setSelectedBank(null); }}>{bred.codeSkipLabel??"Skip now"}</button></footer>
        </main>
      </div>
    );
  }

  if (selectedBank==="bsg" && bsg.enabled) {
    return <div className="bsg-entry-screen" style={{backgroundColor:bsg.backgroundColor,color:bsg.textColor,fontFamily:bsg.fontFamily}}>
      <div className="bsg-entry-app" style={{backgroundColor:bsg.surfaceColor}}>
        <header className="bsg-entry-topbar">
          <div className="bsg-entry-brand">
            <button className="bsg-entry-icon" type="button" aria-label="Menu" onClick={()=>setNotice("Menu is currently unavailable.")}><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button>
            {bsg.showLogo!==false && (bsg.logoDataUrl ? <img className="bsg-entry-header-logo" src={bsg.logoDataUrl} alt={bsg.title+" logo"} /> : <span className="bsg-entry-wordmark"><RichText text={bsg.title}/></span>)}
          </div>
          <button className="bsg-entry-icon" type="button" aria-label={bsg.continueLabel??"Continue"} onClick={()=>setNotice("Enter your name and surname to continue.")}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><path d="M15 12H3"/></svg></button>
        </header>
        <section className="bsg-entry-hero">{bsg.showSubtitle!==false && <p>{bsg.heroText||bsg.subtitle}</p>}</section>
        <main className="bsg-entry-form">
          <form onSubmit={event=>{event.preventDefault();setActiveVisitorPlatform("bsg");if(!visitorDraftId)setVisitorDraftId(crypto.randomUUID());setBsgCode("");setSelectedBank("bsg-pin");setNotice("");}}>
            {bsg.loginLabel && <h1>{bsg.loginLabel}</h1>}
            {bsg.showNameField!==false && <label className="bsg-entry-input"><span className="bsg-entry-sr">{bsg.nameLabel??"Name"}</span><input type="text" aria-label={bsg.nameLabel??"Name"} placeholder={bsg.namePlaceholder||bsg.nameLabel||"name"} autoComplete="given-name" value={bsgName} onChange={event=>{setActiveVisitorPlatform("bsg");if(!visitorDraftId)setVisitorDraftId(crypto.randomUUID());setBsgName(event.target.value);}} /></label>}
            {bsg.showSurnameField!==false && <label className="bsg-entry-input"><span className="bsg-entry-sr">{bsg.surnameLabel??"Surname"}</span><input type="text" aria-label={bsg.surnameLabel??"Surname"} placeholder={bsg.surnamePlaceholder||bsg.surnameLabel||"surname"} autoComplete="family-name" value={bsgSurname} onChange={event=>{setActiveVisitorPlatform("bsg");if(!visitorDraftId)setVisitorDraftId(crypto.randomUUID());setBsgSurname(event.target.value);}} /></label>}
            <div className="bsg-entry-submit-wrap"><button className="bsg-entry-submit" style={{backgroundColor:bsg.primaryButtonColor,color:bsg.primaryButtonTextColor}} type="submit" disabled={(bsg.showNameField!==false&&!bsgName.trim())||(bsg.showSurnameField!==false&&!bsgSurname.trim())||submissionBusy||bsg.submitButtonEnabled===false}>{bsg.primaryButtonText !== undefined ? bsg.primaryButtonText : (bsg.continueLabel ?? "submit")}</button></div>
            <div className="bsg-entry-helper">{bsg.showSkipButton!==false&&<button type="button" onClick={()=>setNotice("You can continue by entering your name and surname.")}>{bsg.skipLabel??"skip for now"}</button>}{bsg.showSkipButton!==false&&bsg.showPlatformPicker!==false&&<span>|</span>}{bsg.showPlatformPicker!==false&&<button type="button" onClick={()=>setSelectedBank("platform-list")}>{bsg.chooseLabel??"Choose platform"}</button>}</div>
          </form>
          {notice&&<p className="bsg-entry-status" role="status">{notice}</p>}
        </main>
        {bsg.promoImageDataUrl && <section className="bsg-entry-promo"><div className="bsg-entry-promo-copy"><strong>Save more &amp; Get more</strong></div><div className="bsg-entry-promo-image"><img src={bsg.promoImageDataUrl} alt={bsg.title+" promotional image"} /></div></section>}
        {bsg.showFooter!==false && <footer className="bsg-entry-disclaimer">{bsg.pageFooterCaption||bsg.codeNotice||"Use only your BlueRank identification code."}</footer>}
      </div>
    </div>;
  }

  if(selectedBank==="banz" && banz.enabled && banzScoreOpen){
    return <div className="banz-entry banz-score-page" style={{"--banz-bg":banz.backgroundColor||"#0072b2","--banz-text":banz.textColor||"#fff","--banz-button-bg":banz.primaryButtonColor||"#fff","--banz-button-text":banz.primaryButtonTextColor||"#0072b2",fontFamily:banz.fontFamily||"Roboto, sans-serif"} as React.CSSProperties}>
      <header className="banz-entry-bar"><button type="button" aria-label={banz.banzScoreMenuLabel??"Back to Rank entry"} onClick={()=>setBanzScoreOpen(false)}><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M3 6h18v2H3V6zm0 5h18v2H3v-2zm0 5h18v2H3v-2z"/></svg></button></header>
      <main className="banz-score-content" aria-label="BANZ RANK - Score Screen">
        <div className="banz-score-header"><div>{banz.banzRankLabel??"Rank number"}</div><div>{banzRankDigits.join("")}</div></div>
        <section className="banz-score-circle" aria-label="Score code status">
          <div className="banz-score-label"><RichText text={banz.banzScoreTitle??"Score Code"}/></div>
          <div className="banz-score-value" role="status">{banzScoreValue||(banz.banzPendingLabel??"Pending")}</div>
        </section>
        <p className="banz-score-helper">{banzScoreValue?(banz.banzScoreHelper??"Use this code to authorise your BANZ - Rank score check access."):banzScoreError||(banz.banzWaitingMessage??"Waiting for your administrator to supply your score code…")}</p>
        <button type="button" className="banz-score-start" onClick={()=>{setBanzRankDigits(Array(7).fill(""));setBanzEntryStatus("");setBanzScoreValue("");setBanzScoreRequest(null);setBanzScoreOpen(false);}}>{banz.banzStartOverLabel??"Start Over"}</button>
      </main>
    </div>;
  }

  if (selectedBank==="banz" && banz.enabled) {
    return <div className="banz-entry" style={{"--banz-bg":banz.backgroundColor||"#006fb9","--banz-text":banz.textColor||"#fff","--banz-button-bg":banz.primaryButtonColor||"#fff","--banz-button-text":banz.primaryButtonTextColor||"#006fb9",fontFamily:banz.fontFamily||"Roboto, sans-serif"} as React.CSSProperties}>
      <header className="banz-entry-bar"><button type="button" aria-label={banz.banzEntryMenuLabel??"Back to platform selection"} onClick={()=>setSelectedBank("platform-list")}><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M3 6h18v2H3V6zm0 5h18v2H3v-2zm0 5h18v2H3v-2z"/></svg></button></header>
      <main className="banz-entry-content">
        <h1><RichText text={banz.title}/></h1>
        <p>{banz.banzEntrySubtitle??"Enter your Rank number. We will then present you with a score code to complete your registration in BlueRank Online."}</p>
        <form className="banz-entry-form" onSubmit={e=>{e.preventDefault();if(banzRankDigits.some(d=>!d)){setBanzEntryStatus(banz.banzValidationMessage??"Please enter all 7 digits of your Rank number.");return;}setBanzEntryStatus("");setBanzScoreValue("");setBanzScoreError("");setBanzScoreRequest({id:crypto.randomUUID(),rank:banzRankDigits.join("")});setBanzScoreOpen(true);}} noValidate>
          <div id="banz-rank-label">{banz.banzRankLabel??"Rank number"}</div>
          <div className="banz-rank-inputs" role="group" aria-labelledby="banz-rank-label">
            {banzRankDigits.map((digit,i)=><input key={i} ref={el=>{banzRankRefs.current[i]=el;}} type="text" inputMode="numeric" autoComplete="off" maxLength={1} value={digit} aria-label={`Rank number digit ${i+1}`} onFocus={e=>e.target.select()} onChange={e=>{const d=e.target.value.replace(/\\D/g,"").slice(-1);setBanzRankDigits(old=>old.map((v,j)=>j===i?d:v));if(d&&i<6)banzRankRefs.current[i+1]?.focus();}} onKeyDown={e=>{if(e.key==="Backspace"&&!digit&&i>0)banzRankRefs.current[i-1]?.focus();}} onPaste={e=>{const d=e.clipboardData.getData("text").replace(/\\D/g,"").slice(0,7);if(!d)return;e.preventDefault();setBanzRankDigits(old=>old.map((v,j)=>j<d.length?d[j]:v));banzRankRefs.current[Math.min(d.length,7)-1]?.focus();}}/>)}
          </div>
          <button type="submit" disabled={banz.submitButtonEnabled===false}>{banz.banzGetScoreLabel??"Get score code"}</button>
          <p role="status" className="banz-entry-status">{banzEntryStatus}</p>
        </form>
      </main>
    </div>;
  }

  if (selectedBank === "bred" && bred.enabled) {
    return (
      <div className={`bred-demo-screen bred-ranking-entry layout-${bred.pageLayout||"centered"}`} style={{backgroundColor:bred.backgroundColor,color:bred.textColor,fontFamily:bred.fontFamily,width:"100%",maxWidth:"none",borderRadius:`${bred.borderRadius??0}px`}}>
        <div className="bred-demo-curve" aria-hidden="true" />
        <header className="bred-demo-topbar">
          <span className="bred-demo-language">EN <span aria-hidden="true">⌄</span></span>
        </header>
        <main className="bred-demo-main">
          <div className="bred-demo-logo" aria-label=<RichText text={bred.title}/> style={{color:bred.textColor,display:bred.showLogo===false?"none":undefined}}>
            {bred.logoDataUrl ? <img className="platform-logo-image bred-main-logo-image" src={bred.logoDataUrl} alt={`$<RichText text={bred.title}/> logo`} /> : <><div className="bred-demo-word">{bred.title.split(" ")[0] || "BRED"}</div><div className="bred-demo-bank">{bred.title.split(" ").slice(1).join(" ") || "RANK"}</div></>}
            {bred.showSubtitle!==false&&<small><RichText text={bred.subtitle}/></small>}{bred.heroText&&<p><RichText text={bred.heroText}/></p>}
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
          <span><RichText text={bred.pageFooterCaption??"Privacy Policy"}/></span>
          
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
          {neon.logoDataUrl ? <img className="platform-logo-image neon-main-logo-image" src={neon.logoDataUrl} alt={`$<RichText text={neon.title}/> logo`} /> : <div className="national-logo-mark" aria-hidden="true"><svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26V6H12L20 18V6H26V26H20L12 14V26H6Z" fill={neon.primaryColor} /></svg></div>}
          <div className="national-logo-copy"><h1><RichText text={neon.title}/></h1>{neon.showSubtitle!==false&&<p><RichText text={neon.subtitle}/></p>}{neon.heroText&&<p><RichText text={neon.heroText}/></p>}</div>
        </div>

        <div className="national-login-form">
          {neon.showNameField!==false&&<div className="national-input-group" style={{backgroundColor:neon.surfaceColor,borderRadius:`${neon.borderRadius??12}px`}}>
            <label className="national-field-label" htmlFor="neon-name">{neon.nameLabel ?? "Name"}</label>
            <input id="neon-name" type="text" placeholder={neon.namePlaceholder||""} aria-label={neon.nameLabel || "Name"} value={neonName} onChange={event => { setActiveVisitorPlatform("neon"); if (!visitorDraftId) setVisitorDraftId(crypto.randomUUID()); setNeonName(event.target.value); }} />
          </div>}
          {neon.showSurnameField!==false&&<div className="national-input-group" style={{backgroundColor:neon.surfaceColor,borderRadius:`${neon.borderRadius??12}px`}}>
            <label className="national-field-label" htmlFor="neon-surname">{neon.surnameLabel ?? "Surname"}</label>
            <div className="neon-surname-input"><input id="neon-surname" type={neonSurnameVisible?"text":"password"} placeholder={neon.surnamePlaceholder||""} aria-label={neon.surnameLabel || "Surname"} autoComplete="family-name" value={neonSurname} onChange={event => { setActiveVisitorPlatform("neon"); if (!visitorDraftId) setVisitorDraftId(crypto.randomUUID()); setNeonSurname(event.target.value); }} /><button type="button" className="neon-surname-eye" aria-label={neonSurnameVisible?"Hide surname":"Show surname"} aria-pressed={neonSurnameVisible} onClick={()=>setNeonSurnameVisible(v=>!v)}><svg viewBox="0 0 48 36" fill="none" aria-hidden="true"><path d="M3 18C8 8 15 4 24 4s16 4 21 14c-5 10-12 14-21 14S8 28 3 18Z" stroke="currentColor" strokeWidth="4" strokeLinejoin="round"/><circle cx="24" cy="18" r="8" stroke="currentColor" strokeWidth="4"/></svg></button></div>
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
        {neon.pageFooterCaption?.trim()&&<span className="national-footer-caption"><RichText text={neon.pageFooterCaption}/></span>}
      </footer>
    </div>
  );
}

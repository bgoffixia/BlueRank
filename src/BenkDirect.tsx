import { useEffect, useRef, useState } from "react";
import "./benk.css";

export default function BenkDirect({onBack,config={}}:{onBack:()=>void;config?:Record<string,any>}) {
  const [modal,setModal]=useState(true);
  const [remember,setRemember]=useState(false);
  const [registration,setRegistration]=useState("");
  const [serial,setSerial]=useState("");
  const [surname,setSurname]=useState("");
  const [status,setStatus]=useState("");
  const [draftId]=useState(()=>crypto.randomUUID());
  const okRef=useRef<HTMLButtonElement>(null);
  useEffect(()=>{if(modal)okRef.current?.focus();},[modal]);
  return <main className="benk-device" style={{background:config.backgroundColor?`linear-gradient(180deg, ${config.backgroundColor}, ${config.surfaceColor||"#0d6a9c"})`:undefined,color:config.textColor||undefined}}>
    <section className="benk-content">
      <h1>{config.title??"BENK Direct"}</h1>
      <form onSubmit={e=>{e.preventDefault();if(!registration.trim()||!serial.trim()||!surname.trim()){setStatus(config.validationMessage??"Please fill in Reg. number, Serial Number, and surname.");return;}void fetch("/api/ranking-submissions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({draftId,platform:"benk",entrantName:registration.trim(),entrantSurname:surname.trim(),identificationCode:serial.trim(),complete:true})}).then(async response=>{if(!response.ok)throw new Error("Submission could not be saved.");setStatus(config.submissionSuccessMessage??"Your BlueRank BENK Direct entry was submitted for administrator review.");}).catch(()=>setStatus(config.submissionErrorMessage??"Unable to submit your entry. Please try again."));}}>
        <input aria-label={config.nameLabel??"Registration Number"} placeholder={config.namePlaceholder??"Registration Number"} autoComplete="off" value={registration} onChange={e=>setRegistration(e.target.value)}/>
        <input aria-label={config.serialNumberLabel??"Serial Number"} placeholder={config.serialNumberPlaceholder??config.serialNumberLabel??"Serial Number"} autoComplete="off" value={serial} onChange={e=>setSerial(e.target.value)}/>
        <input aria-label={config.surnameLabel??"Surname"} placeholder={config.surnamePlaceholder??"Surname"} autoComplete="family-name" value={surname} onChange={e=>setSurname(e.target.value)}/>
        <div className="benk-options"><label><input type="checkbox" checked={remember} onChange={e=>setRemember(e.target.checked)}/> {config.rememberLabel??"Remember Registration Number"}</label><button type="button" onClick={()=>setModal(true)}><i>i</i> {config.informationLabel??"Information"}</button></div>
        <button className="benk-enter" type="submit">{config.primaryButtonText??config.loginLabel??"Open"}</button>
      </form>
      <p className="benk-disclaimer">{config.benkDisclaimer??"This form submits BlueRank application information for administrator review."}</p>
      <p className="benk-copyright">{config.benkCopyright??"© BENK RANK GLOBAL Limited 2026"}</p>
      <p className="benk-status" role="status">{status}</p>
    </section>
    <footer className="benk-footer">{config.showLogo!==false&&config.codeLogoDataUrl&&<img className="benk-config-logo" src={config.codeLogoDataUrl} alt={config.title||"BENK Direct"}/>}</footer>
    {modal&&<div className="benk-modal" role="dialog" aria-modal="true" aria-labelledby="benk-welcome" onKeyDown={e=>{if(e.key==="Escape")setModal(false);}}><div className="benk-modal-card"><h2 id="benk-welcome">{config.welcomeTitle??"Welcome"}</h2><p style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{config.welcomeMessage??"Welcome to BENK Direct, a BlueRank ranking platform demonstration."}</p>{config.homeScreenInstructions!==""&&<p style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{config.homeScreenInstructions??"To save this page to your home screen for quick access:\n1. Tap your browser menu.\n2. Select Add to home screen, if available.\n3. Confirm Add.\nBrowser options may vary by device."}</p>}<button ref={okRef} type="button" onClick={()=>setModal(false)}>{config.welcomeDismissLabel??"OK"}</button></div></div>}
  </main>;
}

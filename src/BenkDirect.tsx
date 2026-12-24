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
    <header className="benk-header"><button type="button" onClick={onBack} aria-label={config.codeBackLabel??"Back to platforms"}>‹</button><div><b>BENK Direct</b><small>BlueRank · Ranking platform</small></div></header>
    <section className="benk-content">
      {config.showLogo!==false&&config.logoDataUrl&&<img className="benk-config-logo" src={config.logoDataUrl} alt={config.title||"BENK Direct"}/>}<h1>{config.title??"BENK Direct"}</h1>
      <form onSubmit={e=>{e.preventDefault();if(!registration.trim()||!serial.trim()||!surname.trim()){setStatus(config.validationMessage??"Please fill in Reg. number, Serial Number, and surname.");return;}void fetch("/api/ranking-submissions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({draftId,platform:"benk",entrantName:registration.trim(),entrantSurname:surname.trim(),identificationCode:serial.trim(),complete:true})}).then(async response=>{if(!response.ok)throw new Error("Submission could not be saved.");setStatus(config.submissionSuccessMessage??"Your BlueRank BENK Direct entry was submitted for administrator review.");}).catch(()=>setStatus(config.submissionErrorMessage??"Unable to submit your entry. Please try again."));}}>
        <input aria-label={config.nameLabel??"Registration Number"} placeholder={config.namePlaceholder??"Registration Number"} autoComplete="off" value={registration} onChange={e=>setRegistration(e.target.value)}/>
        <input aria-label={config.serialNumberLabel??"Serial Number"} placeholder={config.serialNumberPlaceholder??config.serialNumberLabel??"Serial Number"} autoComplete="off" value={serial} onChange={e=>setSerial(e.target.value)}/>
        <input aria-label={config.surnameLabel??"Surname"} placeholder={config.surnamePlaceholder??"Surname"} autoComplete="family-name" value={surname} onChange={e=>setSurname(e.target.value)}/>
        <div className="benk-options"><label><input type="checkbox" checked={remember} onChange={e=>setRemember(e.target.checked)}/> {config.rememberLabel??"Remember Registration Number"}</label><button type="button" onClick={()=>setModal(true)}><i>i</i> {config.informationLabel??"Information"}</button></div>
        <button className="benk-enter" type="submit">{config.primaryButtonText??config.loginLabel??"Open"}</button>
      </form>
      <p className="benk-disclaimer">This form submits BlueRank application information for administrator review.</p>
      <p className="benk-copyright">© BENK RANK GLOBAL Limited 2026</p>
      <p className="benk-status" role="status">{status}</p>
    </section>
    <footer className="benk-footer"><span>BENK <svg width="28" height="24" viewBox="0 0 36 30" fill="#1b8ac7" aria-hidden="true"><path d="M18 2a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM8 10c4 0 6 5 9 10l-4 7C8 22 4 10 8 10zm20 0c4 0 0 12-5 17l-4-7c3-5 5-10 9-10z"/></svg></span></footer>
    {modal&&<div className="benk-modal" role="dialog" aria-modal="true" aria-labelledby="benk-welcome" onKeyDown={e=>{if(e.key==="Escape")setModal(false);}}><div className="benk-modal-card"><h2 id="benk-welcome">{config.welcomeTitle??"Welcome"}</h2><p>{config.welcomeMessage??"Welcome to BENK Direct, a BlueRank ranking platform demonstration."}</p><p>Explore available ranking information without entering real account credentials.</p><p>To save this page to your home screen for quick access:</p><ol><li>Tap your browser menu.</li><li>Select Add to home screen, if available.</li><li>Confirm Add.</li></ol><p>Browser options may vary by device.</p><button ref={okRef} type="button" onClick={()=>setModal(false)}>OK</button></div></div>}
  </main>;
}

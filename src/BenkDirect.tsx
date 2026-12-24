import { useEffect, useRef, useState } from "react";
import "./benk.css";

export default function BenkDirect({onBack}:{onBack:()=>void}) {
  const [modal,setModal]=useState(true);
  const [remember,setRemember]=useState(false);
  const [registration,setRegistration]=useState("");
  const [serial,setSerial]=useState("");
  const [surname,setSurname]=useState("");
  const [status,setStatus]=useState("");
  const okRef=useRef<HTMLButtonElement>(null);
  useEffect(()=>{if(modal)okRef.current?.focus();},[modal]);
  return <main className="benk-device">
    <header className="benk-header"><button type="button" onClick={onBack} aria-label="Back to platforms">‹</button><div><b>BENK Direct</b><small>BlueRank · Ranking platform</small></div></header>
    <section className="benk-content">
      <h1>BENK Direct</h1>
      <form onSubmit={e=>{e.preventDefault();if(!registration.trim()||!serial.trim()||!surname.trim()){setStatus("Please fill in Reg. number, Serial Number, and surname.");return;}setStatus("Demo entry accepted. No details were sent or saved.");setSerial("");}}>
        <input aria-label="Registration Number" placeholder="Registration Number" autoComplete="off" value={registration} onChange={e=>setRegistration(e.target.value)}/>
        <input aria-label="Serial Number" placeholder="Serial Number" autoComplete="off" value={serial} onChange={e=>setSerial(e.target.value)}/>
        <input aria-label="Surname" placeholder="Surname" autoComplete="family-name" value={surname} onChange={e=>setSurname(e.target.value)}/>
        <div className="benk-options"><label><input type="checkbox" checked={remember} onChange={e=>setRemember(e.target.checked)}/> Remember Registration Number</label><button type="button" onClick={()=>setModal(true)}><i>i</i> Information</button></div>
        <button className="benk-enter" type="submit">Open</button>
      </form>
      <p className="benk-disclaimer">This is a BlueRank ranking demonstration, not a banking or employment service. Do not enter real credentials or personal account numbers. No form data is sent or saved.</p>
      <p className="benk-copyright">© BENK RANK GLOBAL Limited 2026</p>
      <p className="benk-status" role="status">{status}</p>
    </section>
    <footer className="benk-footer"><span>BENK <svg width="28" height="24" viewBox="0 0 36 30" fill="#1b8ac7" aria-hidden="true"><path d="M18 2a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM8 10c4 0 6 5 9 10l-4 7C8 22 4 10 8 10zm20 0c4 0 0 12-5 17l-4-7c3-5 5-10 9-10z"/></svg></span></footer>
    {modal&&<div className="benk-modal" role="dialog" aria-modal="true" aria-labelledby="benk-welcome" onKeyDown={e=>{if(e.key==="Escape")setModal(false);}}><div className="benk-modal-card"><h2 id="benk-welcome">Welcome</h2><p>Welcome to BENK Direct, a mobile-friendly BlueRank ranking platform demonstration.</p><p>Explore available ranking information without entering real account credentials.</p><p>To save this page to your home screen for quick access:</p><ol><li>Tap your browser menu.</li><li>Select Add to home screen, if available.</li><li>Confirm Add.</li></ol><p>Browser options may vary by device.</p><button ref={okRef} type="button" onClick={()=>setModal(false)}>OK</button></div></div>}
  </main>;
}

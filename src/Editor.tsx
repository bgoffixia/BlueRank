import { useEffect, useState } from "react";

type Platform = "neon" | "bred" | "bsg" | "banz";
const platforms: Platform[] = ["neon", "bred", "bsg", "banz"];
const names: Record<Platform,string> = { neon:"NEON RANK", bred:"BRED RANK", bsg:"BSG RANK", banz:"BANZ RANK" };
const descriptions: Record<Platform,string> = {
  neon:"Neon platform settings",
  bred:"BRED platform settings",
  bsg:"BSG platform settings",
  banz:"BANZ platform settings"
};
export default function Editor() {
  const [key,setKey]=useState("");
  const [signedIn,setSignedIn]=useState(false);
  const [platform,setPlatform]=useState<Platform>("bsg");
  const [configs,setConfigs]=useState<Record<Platform,Record<string,unknown>>>({neon:{},bred:{},bsg:{},banz:{}});
  const [json,setJson]=useState("{}");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  async function request(path:string,options:RequestInit={}) {
    const response=await fetch(path,{...options,credentials:"include",headers:{"Content-Type":"application/json",...(options.headers??{})}});
    const data=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(data.error||"Request failed.");
    return data;
  }
  async function load(){
    setBusy(true);setError("");
    try { const data=await request("/api/editor/platform-config"); const next={neon:{...data.platforms?.neon},bred:{...data.platforms?.bred},bsg:{...data.platforms?.bsg},banz:{...data.platforms?.banz}};setConfigs(next);setJson(JSON.stringify(next[platform],null,2));setSignedIn(true);if(window.location.pathname==="/editor/login")window.history.replaceState({}, "", "/editor"); }
    catch(e){const message=e instanceof Error?e.message:"Unable to load configuration.";if(message.toLowerCase().includes("sign in") && window.location.pathname!=="/editor/login")window.history.replaceState({}, "", "/editor/login");else if(!message.toLowerCase().includes("sign in"))setError(message);}
    finally{setBusy(false);}
  }
  useEffect(()=>{ void load(); },[]);
  useEffect(()=>{ if(signedIn)setJson(JSON.stringify(configs[platform],null,2)); },[platform]);
  async function signIn(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");try{await request("/api/editor/bootstrap-login",{method:"POST",body:JSON.stringify({accessKey:key})});setKey("");window.history.replaceState({}, "", "/editor");await load();}catch(e){setError(e instanceof Error?e.message:"Sign-in failed.");}finally{setBusy(false);}}
  async function save(){setBusy(true);setError("");setNotice("");try{const parsed=JSON.parse(json);const data=await request("/api/editor/platform-config/"+platform,{method:"PUT",body:JSON.stringify(parsed)});setConfigs(old=>({...old,[platform]:data.config}));setJson(JSON.stringify(data.config,null,2));setNotice(names[platform]+" settings saved.");}catch(e){setError(e instanceof Error?e.message:"Invalid JSON or save failed.");}finally{setBusy(false);}}
  async function signOut(){try{await request("/api/editor/bootstrap-logout",{method:"POST"});}catch{}setSignedIn(false);setJson("{}");}
  if(!signedIn)return <main className="sa-auth-wrap"><form className="sa-auth-card" onSubmit={signIn}><div className="sa-brand"><span>BR</span><div><b>BLUERANK</b><small>EDITOR WORKSPACE</small></div></div><p className="sa-kicker">RESTRICTED ACCESS</p><h1>Editor sign in</h1><p className="sa-muted">Enter the editor access key to manage ranking app configuration.</p><label>Secret access key<input type="password" autoComplete="current-password" value={key} onChange={e=>setKey(e.target.value)} required/></label>{error&&<p className="sa-error" role="alert">{error}</p>}<button className="sa-primary" disabled={busy||!key}>{busy?"Verifying…":"Enter editor workspace"}</button><a href="/" className="sa-back-link">Return to BlueRank</a></form></main>;
  return <main className="sa-editor-page">
    <header className="sa-header">
      <div className="sa-brand"><span>BR</span><div><b>BLUERANK</b><small>EDITOR WORKSPACE</small></div></div>
      <div className="sa-editor-account"><span className="sa-muted">bg-offixia@gmail.com</span><button type="button" onClick={signOut}>Sign out</button></div>
    </header>
    <section className="sa-panel sa-editor-panel">
      <div className="sa-panel-head"><div><span className="sa-config-eyebrow">APP CONFIGURATION</span><h1>Ranking app editor</h1><p>Manage platform appearance, labels, images, visitor screens and settings.</p></div></div>
      <div className="sa-editor-workspace">
        <nav className="sa-config-switcher" aria-label="Platform navigation">
          <span className="sa-nav-heading">PLATFORMS</span>
          {platforms.map((p,index)=><button type="button" aria-current={platform===p?"page":undefined} className={platform===p?"active":""} onClick={()=>{setPlatform(p);setError("");setNotice("");}} key={p}>
            <span className="sa-nav-index">0{index+1}</span><span className="sa-nav-copy"><b>{names[p]}</b><small>{descriptions[p]}</small></span><span className="sa-nav-arrow" aria-hidden="true">›</span>
          </button>)}
        </nav>
        <div className="sa-editor-content">
          <div className="sa-editor-section-heading"><div><span className="sa-config-eyebrow">EDITING PLATFORM</span><h2>{names[platform]}</h2></div><span className="sa-editor-state">{busy?"WORKING":"CONFIGURATION"}</span></div>
          <label className="sa-config-json-label">Configuration editor<textarea className="sa-config-json" spellCheck={false} value={json} onChange={e=>{setJson(e.target.value);setNotice("");}} rows={25} aria-label={names[platform]+" JSON configuration"}/></label>
          <p className="sa-muted sa-editor-help">Edit the JSON carefully. Use valid JSON; image fields accept data URLs. Server-side validation protects supported settings.</p>
          {error&&<p className="sa-error" role="alert">{error}</p>}
          {notice&&<p className="sa-success" role="status">{notice}</p>}
          <div className="sa-platform-actions"><button className="sa-primary" disabled={busy} onClick={()=>void save()}>{busy?"Saving…":"Save "+names[platform]+" settings"}</button></div>
        </div>
      </div>
    </section>
    <footer className="sa-footer">BlueRank Editor · Configuration access only.</footer>
  </main>;
}

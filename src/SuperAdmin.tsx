import { useCallback, useEffect, useState } from "react";
import { authClient } from "./auth";

type Tab = "overview" | "applications" | "users" | "support" | "platforms";
type PlatformConfig = {
  enabled:boolean; title:string; subtitle:string; primaryColor:string; loginLabel:string;
  loginPlaceholder?:string; nameLabel?:string; surnameLabel?:string; skipLabel?:string;
  chooseLabel?:string; contactEmail?:string; continueLabel?:string; pinPrompt?:string;
};
type Overview = {totalUsers:number;totalApplications:number;totalSupportMessages:number;draft:number;submitted:number;inReview:number;approved:number;declined:number;needsInformation:number};
type Application = {id:string;category:string;status:string;applicantId:string;applicantEmail:string|null;applicantName:string|null;updatedAt:string};
type User = {id:string;email:string;displayName:string|null;role:string;createdAt:string};
type Message = {id:string;body:string;createdAt:string;senderEmail:string|null;senderName:string|null;applicationId:string|null};

const defaults = {
  neon:{enabled:true,title:"NEON RANK",subtitle:"Digital Ranking Platform",primaryColor:"#04a652",loginLabel:"LOGIN",nameLabel:"Name",surnameLabel:"Surname",skipLabel:"Skip for now",chooseLabel:"Choose another ranking platform",contactEmail:"support@infomail.click",pinPrompt:"Please enter your PIN"},
  bred:{enabled:true,title:"BRED RANK",subtitle:"Digital Ranking Platform",primaryColor:"#b51f35",loginLabel:"Login",loginPlaceholder:"Enter login",continueLabel:"CONTINUE",pinPrompt:"Please enter your PIN"},
};

export default function SuperAdmin() {
  const [tab,setTab]=useState<Tab>("overview");
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [signedIn,setSignedIn]=useState(false);
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [overview,setOverview]=useState<Overview|null>(null);
  const [applications,setApplications]=useState<Application[]>([]);
  const [users,setUsers]=useState<User[]>([]);
  const [messages,setMessages]=useState<Message[]>([]);
  const [search,setSearch]=useState("");
  const [platforms,setPlatforms]=useState<{neon:PlatformConfig;bred:PlatformConfig}>(defaults);
  const [savingPlatform,setSavingPlatform]=useState("");

  const token=useCallback(async()=>{
    if(!authClient)throw new Error("Neon Auth is not configured.");
    const jwt=await authClient.getJWTToken();
    if(!jwt)throw new Error("Your session has expired. Sign in again.");
    return jwt;
  },[]);
  const request=useCallback(async(path:string,options:RequestInit={})=>{
    const jwt=await token();
    const response=await fetch(path,{...options,headers:{"Content-Type":"application/json","Authorization":`Bearer ${jwt}`,...(options.headers??{})}});
    const data=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(data.error||"The request could not be completed.");
    return data;
  },[token]);

  const load=useCallback(async()=>{
    setBusy(true);setError("");
    try{
      const [o,a,u,m,p]=await Promise.all([
        request("/api/admin/overview"),request("/api/admin/applications"),
        request("/api/admin/users"),request("/api/admin/support"),
        request("/api/admin/platform-config"),
      ]);
      setOverview(o.overview);setApplications(a.applications);setUsers(u.users);setMessages(m.messages);
      setPlatforms({
        neon:{...defaults.neon,...p.platforms?.neon},
        bred:{...defaults.bred,...p.platforms?.bred},
      });
      setSignedIn(true);
    }catch(e){setError(e instanceof Error?e.message:"Unable to load admin data.");}
    finally{setBusy(false);setLoading(false);}
  },[request]);

  useEffect(()=>{
    let active=true;
    if(!authClient){setLoading(false);setError("Neon Auth is not configured.");return;}
    authClient.getSession().then(result=>{
      if(active&&result.data)void load();
      else if(active)setLoading(false);
    }).catch(()=>{if(active)setLoading(false);});
    return()=>{active=false;};
  },[load]);

  async function signIn(event:React.FormEvent){
    event.preventDefault();setBusy(true);setError("");
    try{
      if(!authClient)throw new Error("Neon Auth is not configured.");
      const result=await authClient.signIn.email({email,password});
      if(result.error)throw new Error(result.error.message||"Sign in failed.");
      setPassword("");await load();
    }catch(e){setError(e instanceof Error?e.message:"Unable to sign in.");}
    finally{setBusy(false);}
  }
  async function signOut(){
    await authClient?.signOut();setSignedIn(false);setOverview(null);
  }
  async function savePlatform(key:"neon"|"bred"){
    setSavingPlatform(key);setError("");
    try{
      const result=await request(`/api/admin/platform-config/${key}`,{method:"PUT",body:JSON.stringify(platforms[key])});
      setPlatforms(current=>({...current,[key]:{...defaults[key],...result.config}}));
    }catch(e){setError(e instanceof Error?e.message:"Unable to save platform settings.");}
    finally{setSavingPlatform("");}
  }
  function updatePlatform(key:"neon"|"bred",field:keyof PlatformConfig,value:string|boolean){
    setPlatforms(current=>({...current,[key]:{...current[key],[field]:value}}));
  }
  async function changeRole(id:string,role:"applicant"|"staff"){
    setBusy(true);setError("");
    try{await request(`/api/admin/users/${encodeURIComponent(id)}/role`,{method:"PATCH",body:JSON.stringify({role})});await load();}
    catch(e){setError(e instanceof Error?e.message:"Unable to update role.");}
    finally{setBusy(false);}
  }

  if(loading)return <div className="sa-loading">Loading secure admin session…</div>;
  if(!signedIn)return <main className="sa-auth-wrap"><form className="sa-auth-card" onSubmit={signIn}>
    <div className="sa-brand"><span>BR</span><div><b>BLUERANK</b><small>CONTROL CENTRE</small></div></div>
    <p className="sa-kicker">RESTRICTED ACCESS</p><h1>Super admin sign in</h1>
    <p className="sa-muted">Sign in with your verified BlueRank administrator account.</p>
    <label>Email address<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
    <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label>
    {error&&<p className="sa-error" role="alert">{error}</p>}
    <button className="sa-primary" disabled={busy}>{busy?"Signing in…":"Sign in securely"}</button>
    <small className="sa-footnote">Administrator privileges are verified by the server.</small>
  </form></main>;

  const filteredUsers=users.filter(u=>`${u.email} ${u.displayName??""} ${u.role}`.toLowerCase().includes(search.toLowerCase()));
  const filteredApps=applications.filter(a=>`${a.category} ${a.applicantEmail??""} ${a.status}`.toLowerCase().includes(search.toLowerCase()));

  return <div className="sa-shell">
    <aside className="sa-sidebar">
      <div className="sa-brand"><span>BR</span><div><b>BLUERANK</b><small>SUPER ADMIN</small></div></div>
      <p className="sa-nav-label">MANAGEMENT</p>
      {(["overview","applications","users","support","platforms"] as Tab[]).map(item=><button key={item} className={tab===item?"active":""} onClick={()=>{setTab(item);setSearch("");}}><span>{({overview:"▦",applications:"▤",users:"♙",support:"✉",platforms:"⚙"} as Record<Tab,string>)[item]}</span>{item==="platforms"?"App configuration":item[0].toUpperCase()+item.slice(1)}</button>)}
      <div className="sa-sidebar-bottom"><span className="sa-online-dot"/> Secure administrator session<button onClick={signOut}>↪ Sign out</button></div>
    </aside>
    <main className="sa-content">
      <header className="sa-topbar"><div><span>BlueRank /</span> {tab[0].toUpperCase()+tab.slice(1)}</div><button onClick={()=>void load()} disabled={busy}>↻ Refresh</button></header>
      <section className="sa-page-head"><div><p className="sa-kicker">CONTROL CENTRE</p><h1>{tab==="overview"?"Platform overview":tab==="applications"?"Application management":tab==="users"?"User management":tab==="support"?"Support inbox":"App configuration"}</h1><p className="sa-muted">Manage the BlueRank platform and its ranking apps.</p></div><span className="sa-secure-pill">● Admin verified</span></section>
      {error&&<div className="sa-error-banner" role="alert">{error}</div>}

      {tab==="overview"&&overview&&<>
        <div className="sa-stats">
          {[["Total users",overview.totalUsers,"♙"],["Applications",overview.totalApplications,"▤"],["Support messages",overview.totalSupportMessages,"✉"],["Awaiting review",overview.submitted+overview.inReview,"◷"]].map(([label,value,icon])=><article className="sa-stat" key={String(label)}><span>{icon}</span><small>{label}</small><strong>{value}</strong></article>)}
        </div>
        <section className="sa-panel"><div className="sa-panel-head"><div><h2>Application pipeline</h2><p>Current application status distribution</p></div><button onClick={()=>setTab("applications")}>View applications →</button></div>
          <div className="sa-pipeline">{[["Draft",overview.draft],["Submitted",overview.submitted],["In review",overview.inReview],["Needs information",overview.needsInformation],["Approved",overview.approved],["Declined",overview.declined]].map(([name,count])=><div key={String(name)}><span>{name}</span><b>{count}</b><i><em style={{width:`${overview.totalApplications?Number(count)/overview.totalApplications*100:0}%`}}/></i></div>)}</div>
        </section>
        <section className="sa-panel"><div className="sa-panel-head"><div><h2>Platform operations</h2><p>Manage both initial and optioned ranking apps.</p></div></div><div className="sa-quick">
          {[["Configure NEON RANK","Edit the initial app appearance and text."],["Configure BRED RANK","Edit the optioned app appearance and text."],["Manage accounts","Review user accounts and staff roles."]].map(([label,desc],i)=><button key={label} onClick={()=>setTab(i===2?"users":"platforms")}><b>{label}</b><span>{desc}</span><strong>→</strong></button>)}
        </div></section>
      </>}

      {tab==="applications"&&<section className="sa-panel"><div className="sa-panel-head"><div><h2>All applications</h2><p>{applications.length} records</p></div><input className="sa-search" placeholder="Search applications…" value={search} onChange={e=>setSearch(e.target.value)}/></div>
        <div className="sa-table-wrap"><table><thead><tr><th>Applicant</th><th>Category</th><th>Status</th><th>Last updated</th></tr></thead><tbody>{filteredApps.map(a=><tr key={a.id}><td><b>{a.applicantName||"Applicant"}</b><small>{a.applicantEmail||a.applicantId}</small></td><td>{a.category}</td><td><span className={`sa-status ${a.status}`}>{a.status.replaceAll("_"," ")}</span></td><td>{new Date(a.updatedAt).toLocaleDateString()}</td></tr>)}</tbody></table>{!filteredApps.length&&<p className="sa-empty">No matching applications.</p>}</div>
      </section>}

      {tab==="users"&&<section className="sa-panel"><div className="sa-panel-head"><div><h2>Registered users</h2><p>{users.length} accounts · administrator roles protected</p></div><input className="sa-search" placeholder="Search users…" value={search} onChange={e=>setSearch(e.target.value)}/></div>
        <div className="sa-table-wrap"><table><thead><tr><th>User</th><th>Joined</th><th>Role</th><th>Manage access</th></tr></thead><tbody>{filteredUsers.map(u=><tr key={u.id}><td><b>{u.displayName||"BlueRank user"}</b><small>{u.email}</small></td><td>{new Date(u.createdAt).toLocaleDateString()}</td><td><span className={`sa-status ${u.role}`}>{u.role}</span></td><td>{u.role==="admin"?<span>Protected</span>:<select value={u.role==="staff"?"staff":"applicant"} disabled={busy} onChange={e=>void changeRole(u.id,e.target.value as "applicant"|"staff")}><option value="applicant">Applicant</option><option value="staff">Staff reviewer</option></select>}</td></tr>)}</tbody></table>{!filteredUsers.length&&<p className="sa-empty">No matching users.</p>}</div>
      </section>}

      {tab==="platforms"&&<div className="sa-platform-grid">
        {(["neon","bred"] as const).map(key=>{const p=platforms[key];return <section className="sa-panel sa-platform-card" key={key}>
          <div className="sa-panel-head"><div><h2>{key==="neon"?"Initial app · NEON RANK":"Optioned app · BRED RANK"}</h2><p>Configure public-facing content and appearance.</p></div><label className="sa-toggle"><input type="checkbox" checked={p.enabled} onChange={e=>updatePlatform(key,"enabled",e.target.checked)}/><span>{p.enabled?"Enabled":"Disabled"}</span></label></div>
          <div className="sa-config-fields">
            <label>Platform title<input value={p.title} maxLength={40} onChange={e=>updatePlatform(key,"title",e.target.value)}/></label>
            <label>Subtitle<input value={p.subtitle} maxLength={100} onChange={e=>updatePlatform(key,"subtitle",e.target.value)}/></label>
            <label>{key==="neon"?"Login button label":"Login field label"}<input value={p.loginLabel} maxLength={30} onChange={e=>updatePlatform(key,"loginLabel",e.target.value)}/></label>
            <label>Primary colour<div className="sa-color-input"><input type="color" value={p.primaryColor} onChange={e=>updatePlatform(key,"primaryColor",e.target.value)}/><code>{p.primaryColor}</code></div></label>
            {key==="neon"?<>
              <label>Name field label<input value={p.nameLabel||"Name"} onChange={e=>updatePlatform(key,"nameLabel",e.target.value)}/></label>
              <label>Surname field label<input value={p.surnameLabel||"Surname"} onChange={e=>updatePlatform(key,"surnameLabel",e.target.value)}/></label>
              <label>Skip button text<input value={p.skipLabel||""} onChange={e=>updatePlatform(key,"skipLabel",e.target.value)}/></label>
              <label>Other platform menu text<input value={p.chooseLabel||""} onChange={e=>updatePlatform(key,"chooseLabel",e.target.value)}/></label>
              <label>Contact email<input type="email" value={p.contactEmail||""} onChange={e=>updatePlatform(key,"contactEmail",e.target.value)}/></label>
              <label>PIN screen instruction<input value={p.pinPrompt||""} onChange={e=>updatePlatform(key,"pinPrompt",e.target.value)}/></label>
            </>:<>
              <label>Login placeholder<input value={p.loginPlaceholder||""} onChange={e=>updatePlatform(key,"loginPlaceholder",e.target.value)}/></label>
              <label>Continue button text<input value={p.continueLabel||""} onChange={e=>updatePlatform(key,"continueLabel",e.target.value)}/></label>
              <label>PIN screen instruction<input value={p.pinPrompt||""} onChange={e=>updatePlatform(key,"pinPrompt",e.target.value)}/></label>
            </>}
          </div>
          <div className="sa-config-note">These settings change page display only. BlueRank does not collect or store external account passwords or PINs.</div>
          <button className="sa-primary sa-save-platform" disabled={savingPlatform!==""} onClick={()=>void savePlatform(key)}>{savingPlatform===key?"Saving…":`Save ${key==="neon"?"NEON RANK":"BRED RANK"} settings`}</button>
        </section>;})}
      </div>}

      {tab==="support"&&<section className="sa-panel"><div className="sa-panel-head"><div><h2>Support inbox</h2><p>{messages.length} messages</p></div></div><div className="sa-messages">{messages.map(m=><article key={m.id}><div><b>{m.senderName||m.senderEmail||"User"}</b><small>{m.senderEmail} · {new Date(m.createdAt).toLocaleString()}</small></div><p>{m.body}</p>{m.applicationId&&<small>Application: {m.applicationId}</small>}</article>)}{!messages.length&&<p className="sa-empty">No support messages yet.</p>}</div></section>}
      <footer className="sa-footer">BlueRank Super Admin · Admin actions are checked by the server.</footer>
    </main>
  </div>;
}

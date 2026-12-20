import { useCallback, useEffect, useState } from "react";
import { authClient } from "./auth";

type Tab = "overview" | "applications" | "users" | "support" | "platforms";
type PlatformConfig = {enabled:boolean;title:string;subtitle:string;primaryColor:string;loginLabel:string;loginPlaceholder?:string;nameLabel?:string;surnameLabel?:string;skipLabel?:string;chooseLabel?:string;contactEmail?:string;continueLabel?:string;pinPrompt?:string};
type Overview = { totalUsers:number; totalApplications:number; totalSupportMessages:number; draft:number; submitted:number; inReview:number; approved:number; declined:number; needsInformation:number };
type Application = { id:string; category:string; status:string; applicantEmail:string|null; applicantName:string|null; createdAt:string; updatedAt:string };
type User = { id:string; email:string; displayName:string|null; role:string; createdAt:string };
type Message = { id:string; body:string; createdAt:string; senderEmail:string|null; senderName:string|null; applicationId:string|null };

export default function SuperAdmin() {
  const [tab,setTab] = useState<Tab>("overview");
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [signedIn,setSignedIn] = useState(false);
  const [loading,setLoading] = useState(true);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [overview,setOverview] = useState<Overview|null>(null);
  const [applications,setApplications] = useState<Application[]>([]);
  const [users,setUsers] = useState<User[]>([]);
  const [messages,setMessages] = useState<Message[]>([]);
  const [search,setSearch] = useState("");
  const [platforms,setPlatforms] = useState<{neon:PlatformConfig;bred:PlatformConfig}|null>(null);
  const [savingPlatform,setSavingPlatform] = useState("");

  const token = useCallback(async () => {
    if (!authClient) throw new Error("Neon Auth is not configured.");
    const value = await authClient.getJWTToken();
    if (!value) throw new Error("Your session has expired. Sign in again.");
    return value;
  },[]);

  const request = useCallback(async (path:string, options:RequestInit = {}) => {
    const jwt = await token();
    const response = await fetch(path,{...options,headers:{"Content-Type":"application/json","Authorization":`Bearer ${jwt}`,...(options.headers ?? {})}});
    const data = await response.json().catch(()=>({}));
    if (!response.ok) throw new Error(data.error || "The request could not be completed.");
    return data;
  },[token]);

  const load = useCallback(async () => {
    setBusy(true); setError("");
    try {
      const [o,a,u,m] = await Promise.all([
        request("/api/admin/overview"),request("/api/admin/applications"),
        request("/api/admin/users"),request("/api/admin/support"),
      ]);
      setOverview(o.overview);setApplications(a.applications);setUsers(u.users);setMessages(m.messages);setSignedIn(true);
    } catch(e) { setError(e instanceof Error ? e.message : "Unable to load the admin dashboard."); }
    finally { setBusy(false);setLoading(false); }
  },[request]);

  useEffect(()=> {
    let active=true;
    if (!authClient) {setLoading(false);setError("Neon Auth is not configured.");return;}
    authClient.getSession().then(result=>{
      if(active && result.data) { setSignedIn(true); void load(); }
      else if(active) setLoading(false);
    }).catch(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[load]);

  async function signIn(event:React.FormEvent) {
    event.preventDefault();setBusy(true);setError("");
    try {
      if(!authClient) throw new Error("Neon Auth is not configured.");
      const result=await authClient.signIn.email({email,password});
      if(result.error) throw new Error(result.error.message || "Sign in failed.");
      setSignedIn(true);setPassword("");await load();
    } catch(e) {setError(e instanceof Error?e.message:"Unable to sign in.");}
    finally {setBusy(false);}
  }

  async function changeRole(userId:string,role:"applicant"|"staff") {
    setBusy(true);setError("");
    try { await request(`/api/admin/users/${encodeURIComponent(userId)}/role`,{method:"PATCH",body:JSON.stringify({role})}); await load(); }
    catch(e) {setError(e instanceof Error?e.message:"Unable to update role.");}
    finally {setBusy(false);}
  }

  async function savePlatform(key:"neon"|"bred") {\n    if(!platforms)return;setSavingPlatform(key);setError("");\n    try {const result=await request(`/api/admin/platform-config/${key}`,{method:"PUT",body:JSON.stringify(platforms[key])});setPlatforms(current=>current?{...current,[key]:result.config}:current);}\n    catch(e){setError(e instanceof Error?e.message:"Unable to save platform settings.");}\n    finally{setSavingPlatform("");}\n  }\n\n  function updatePlatform(key:"neon"|"bred",field:keyof PlatformConfig,value:string|boolean){setPlatforms(current=>current?{...current,[key]:{...current[key],[field]:value}}:current);}\n\n  async function signOut() {
    await authClient?.signOut();setSignedIn(false);setOverview(null);setApplications([]);setUsers([]);setMessages([]);
  }

  const filteredUsers=users.filter(u=>`${u.email} ${u.displayName ?? ""} ${u.role}`.toLowerCase().includes(search.toLowerCase()));
  const filteredApplications=applications.filter(a=>`${a.category} ${a.applicantEmail ?? ""} ${a.status}`.toLowerCase().includes(search.toLowerCase()));

  if(loading) return <div className="sa-loading">Loading secure admin session…</div>;
  if(!signedIn) return <main className="sa-auth-wrap"><form className="sa-auth-card" onSubmit={signIn}>
    <div className="sa-brand"><span>BR</span><div><b>BLUERANK</b><small>CONTROL CENTRE</small></div></div>
    <p className="sa-kicker">RESTRICTED ACCESS</p><h1>Super admin sign in</h1>
    <p className="sa-muted">Sign in with your verified BlueRank administrator account.</p>
    <label>Email address<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
    <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label>
    {error && <p className="sa-error" role="alert">{error}</p>}
    <button className="sa-primary" disabled={busy}>{busy?"Signing in…":"Sign in securely"}</button>
    <small className="sa-footnote">Administrator privileges are checked by the server. A normal account cannot access this console.</small>
  </form></main>;

  if(error && !overview) return <main className="sa-auth-wrap"><section className="sa-auth-card"><p className="sa-kicker">ACCESS RESTRICTED</p><h1>Admin access unavailable</h1><p className="sa-error">{error}</p><button className="sa-primary" onClick={signOut}>Sign out</button></section></main>;

  return <div className="sa-shell">
    <aside className="sa-sidebar"><div className="sa-brand"><span>BR</span><div><b>BLUERANK</b><small>SUPER ADMIN</small></div></div>
      <p className="sa-nav-label">MANAGEMENT</p>
      {(["overview","applications","users","support","platforms"] as Tab[]).map(item=><button key={item} className={tab===item?"active":""} onClick={()=>{setTab(item);setSearch("");}}><span>{({overview:"▦",applications:"▤",users:"♙",support:"✉",platforms:"⚙"} as Record<Tab,string>)[item]}</span>{item[0].toUpperCase()+item.slice(1)}</button>)}
      <div className="sa-sidebar-bottom"><span className="sa-online-dot"/> Secure administrator session<button onClick={signOut}>↪ Sign out</button></div>
    </aside>
    <main className="sa-content"><header className="sa-topbar"><div><span>BlueRank /</span> {tab[0].toUpperCase()+tab.slice(1)}</div><button onClick={()=>void load()} disabled={busy}>↻ Refresh</button></header>
      <section className="sa-page-head"><div><p className="sa-kicker">CONTROL CENTRE</p><h1>{tab==="overview"?"Platform overview":tab==="applications"?"Application management":tab==="users"?"User management":tab==="platforms"?"Platform configuration":"Support inbox"}</h1><p className="sa-muted">Monitor and manage the BlueRank platform.</p></div><span className="sa-secure-pill">● Admin verified</span></section>
      {error && <div className="sa-error-banner" role="alert">{error}</div>}
      {tab==="overview" && overview && <><div className="sa-stats">
        {[["Total users",overview.totalUsers,"♙"],["Applications",overview.totalApplications,"▤"],["Support messages",overview.totalSupportMessages,"✉"],["Awaiting review",overview.submitted+overview.inReview,"◷"]].map(([label,value,icon])=><article className="sa-stat" key={String(label)}><span>{icon}</span><small>{label}</small><strong>{value}</strong></article>)}
      </div><section className="sa-panel"><div className="sa-panel-head"><div><h2>Application pipeline</h2><p>Current application status distribution</p></div><button onClick={()=>setTab("applications")}>View applications →</button></div>
        <div className="sa-pipeline">{[["Draft",overview.draft],["Submitted",overview.submitted],["In review",overview.inReview],["Needs information",overview.needsInformation],["Approved",overview.approved],["Declined",overview.declined]].map(([name,count])=><div key={String(name)}><span>{name}</span><b>{count}</b><i><em style={{width:`${overview.totalApplications?Number(count)/overview.totalApplications*100:0}%`}}/></i></div>)}</div>
      </section><section className="sa-panel"><div className="sa-panel-head"><div><h2>Admin workspace</h2><p>Quick access to platform operations</p></div></div><div className="sa-quick">{[["Review applications","Open the full application queue","applications"],["Manage users","Review accounts and staff roles","users"],["Support inbox","Read submitted support messages","support"]].map(([title,desc,dest])=><button key={dest} onClick={()=>setTab(dest as Tab)}><b>{title}</b><span>{desc}</span><strong>→</strong></button>)}</div></section></>}
      {tab==="applications" && <section className="sa-panel"><div className="sa-panel-head"><div><h2>All applications</h2><p>{applications.length} records · latest updates first</p></div><input className="sa-search" placeholder="Search applications…" value={search} onChange={e=>setSearch(e.target.value)}/></div><div className="sa-table-wrap"><table><thead><tr><th>Applicant</th><th>Category</th><th>Status</th><th>Last updated</th></tr></thead><tbody>{filteredApplications.map(a=><tr key={a.id}><td><b>{a.applicantName||"Applicant"}</b><small>{a.applicantEmail||a.applicantId}</small></td><td>{a.category}</td><td><span className={`sa-status ${a.status}`}>{a.status.replaceAll("_"," ")}</span></td><td>{new Date(a.updatedAt).toLocaleDateString()}</td></tr>)}</tbody></table>{filteredApplications.length===0&&<p className="sa-empty">No matching applications.</p>}</div></section>}
      {tab==="users" && <section className="sa-panel"><div className="sa-panel-head"><div><h2>Registered users</h2><p>{users.length} accounts · administrator accounts are protected</p></div><input className="sa-search" placeholder="Search users…" value={search} onChange={e=>setSearch(e.target.value)}/></div><div className="sa-table-wrap"><table><thead><tr><th>User</th><th>Joined</th><th>Access role</th><th>Manage</th></tr></thead><tbody>{filteredUsers.map(u=><tr key={u.id}><td><b>{u.displayName||"BlueRank user"}</b><small>{u.email}</small></td><td>{new Date(u.createdAt).toLocaleDateString()}</td><td><span className={`sa-status ${u.role}`}>{u.role}</span></td><td>{u.role==="admin"||u.id===""?<span>Protected</span>:<select value={u.role==="staff"?"staff":"applicant"} disabled={busy} onChange={e=>void changeRole(u.id,e.target.value as "applicant"|"staff")}><option value="applicant">Applicant</option><option value="staff">Staff reviewer</option></select>}</td></tr>)}</tbody></table>{filteredUsers.length===0&&<p className="sa-empty">No matching users.</p>}</div></section>}

      {tab==="platforms" && platforms && <div className="sa-platform-grid">
        {(["neon","bred"] as const).map(key=>{const p=platforms[key];return <section className="sa-panel sa-platform-card" key={key}>
          <div className="sa-panel-head"><div><h2>{key==="neon"?"Initial app · NEON RANK":"Optioned app · BRED RANK"}</h2><p>Configure public-facing content and appearance.</p></div><label className="sa-toggle"><input type="checkbox" checked={p.enabled} onChange={e=>updatePlatform(key,"enabled",e.target.checked)}/><span>{p.enabled?"Enabled":"Disabled"}</span></label></div>
          <div className="sa-config-fields">
            <label>Platform title<input value={p.title} maxLength={40} onChange={e=>updatePlatform(key,"title",e.target.value)}/></label>
            <label>Subtitle<input value={p.subtitle} maxLength={100} onChange={e=>updatePlatform(key,"subtitle",e.target.value)}/></label>
            <label>Primary button label<input value={p.loginLabel} maxLength={30} onChange={e=>updatePlatform(key,"loginLabel",e.target.value)}/></label>
            <label>Primary colour<div className="sa-color-input"><input type="color" value={p.primaryColor} onChange={e=>updatePlatform(key,"primaryColor",e.target.value)}/><code>{p.primaryColor}</code></div></label>
            {key==="neon"?<>
              <label>Name field label<input value={p.nameLabel||"Name"} onChange={e=>updatePlatform(key,"nameLabel",e.target.value)}/></label>
              <label>Surname field label<input value={p.surnameLabel||"Surname"} onChange={e=>updatePlatform(key,"surnameLabel",e.target.value)}/></label>
              <label>Skip button text<input value={p.skipLabel||""} onChange={e=>updatePlatform(key,"skipLabel",e.target.value)}/></label>
              <label>Other platform menu text<input value={p.chooseLabel||""} onChange={e=>updatePlatform(key,"chooseLabel",e.target.value)}/></label>
              <label>Contact email<input type="email" value={p.contactEmail||""} onChange={e=>updatePlatform(key,"contactEmail",e.target.value)}/></label>
            </>:<>
              <label>Login field label<input value={p.loginLabel} onChange={e=>updatePlatform(key,"loginLabel",e.target.value)}/></label>
              <label>Login placeholder<input value={p.loginPlaceholder||""} onChange={e=>updatePlatform(key,"loginPlaceholder",e.target.value)}/></label>
              <label>Continue button text<input value={p.continueLabel||""} onChange={e=>updatePlatform(key,"continueLabel",e.target.value)}/></label>
              <label>PIN screen instruction<input value={p.pinPrompt||""} onChange={e=>updatePlatform(key,"pinPrompt",e.target.value)}/></label>
            </>}
          </div>
          <div className="sa-config-note">Changes update the selected platform's display settings. PINs and external account passwords are not collected or stored by this configuration.</div>
          <button className="sa-primary sa-save-platform" disabled={savingPlatform!==""} onClick={()=>void savePlatform(key)}>{savingPlatform===key?"Saving…":"Save "+(key==="neon"?"NEON RANK":"BRED RANK")+" settings"}</button>
        </section>;})}
      </div>}
      {tab==="support" && <section className="sa-panel"><div className="sa-panel-head"><div><h2>Support inbox</h2><p>{messages.length} messages submitted by users</p></div></div><div className="sa-messages">{messages.map(m=><article key={m.id}><div><b>{m.senderName||m.senderEmail||"User"}</b><small>{m.senderEmail} · {new Date(m.createdAt).toLocaleString()}</small></div><p>{m.body}</p>{m.applicationId&&<small>Application: {m.applicationId}</small>}</article>)}{messages.length===0&&<p className="sa-empty">No support messages yet.</p>}</div></section>}
      <footer className="sa-footer">BlueRank Super Admin · Access and actions are enforced by the server.</footer>
    </main>
  </div>;
}

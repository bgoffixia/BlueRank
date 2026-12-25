import {platformRegistry} from "./platformRegistry";
import {richHelp} from "./RichText";
import "./review-workspace.css";
import { useCallback, useEffect, useState } from "react";

type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

type Tab = "overview" | "applications" | "users" | "support" | "platforms";
type PlatformConfig = { enabled:boolean; title:string; subtitle:string; primaryColor:string; primaryButtonColor?:string; primaryButtonTextColor?:string; loginLabel:string; loginPlaceholder?:string; nameLabel?:string; surnameLabel?:string; skipLabel?:string; chooseLabel?:string; contactEmail?:string; continueLabel?:string; pinPrompt?:string; logoDataUrl?:string; codeLogoDataUrl?:string; promoImageDataUrl?:string; backgroundColor?:string; surfaceColor?:string; textColor?:string; fontFamily?:string; borderRadius?:number; contentWidth?:number; pageLayout?:string; showLogo?:boolean; showSubtitle?:boolean; showSkipButton?:boolean; showPlatformPicker?:boolean; showContactLink?:boolean; showSurnameField?:boolean; showNameField?:boolean; showBackButton?:boolean; showFooter?:boolean; submitButtonEnabled?:boolean; namePlaceholder?:string; surnamePlaceholder?:string; primaryButtonText?:string; secondaryButtonText?:string; heroText?:string; codeScreenTitle?:string; codeFieldLabel?:string; codeNotice?:string; codeSuccessMessage?:string; codeFooterLabel?:string; codeBackLabel?:string; codeSubmitLabel?:string; codeDeleteLabel?:string; codeCancelLabel?:string; codeSkipLabel?:string; pageFooterCaption?:string; contactLinkLabel?:string; optionListTitle?:string; optionListLabel?:string; serialNumberLabel?:string; serialNumberPlaceholder?:string; validationMessage?:string; submissionSuccessMessage?:string; submissionErrorMessage?:string; rememberLabel?:string; informationLabel?:string; welcomeTitle?:string; welcomeMessage?:string; homeScreenInstructions?:string; welcomeDismissLabel?:string; benkDisclaimer?:string; benkCopyright?:string; banzRankLabel?:string; banzScoreTitle?:string; };
type Overview = {totalUsers:number;totalApplications:number;totalSupportMessages:number;draft:number;submitted:number;inReview:number;approved:number;declined:number;needsInformation:number};
type Application = {id:string;category:string;status:string;applicantId:string;applicantEmail:string|null;applicantName:string|null;updatedAt:string};
type User = {id:string;email:string;displayName:string|null;role:string;createdAt:string};
type Message = {id:string;body:string;createdAt:string;senderEmail:string|null;senderName:string|null;applicationId:string|null};
type VisitorSubmission = {id:string;platform:string;entrantName:string;entrantSurname:string|null;identificationCode:string|null;createdAt:string};

const defaults = {
  neon:{enabled:true,title:"NEON RANK",subtitle:"Digital Ranking Platform",primaryColor:"#064B2E",loginLabel:"SUBMIT",nameLabel:"Name",surnameLabel:"Surname",skipLabel:"Skip for now",chooseLabel:"Choose another ranking platform",contactEmail:"support@infomail.click",pinPrompt:"Please enter your PIN",backgroundColor:"#064B2E",surfaceColor:"#064B2E",textColor:"#ffffff",fontFamily:"system-ui",borderRadius:0,contentWidth:700,pageLayout:"wide",primaryButtonColor:"#f4f7f6",primaryButtonTextColor:"#5d6a70",showLogo:true,showSubtitle:true,showSkipButton:true,showPlatformPicker:true,showContactLink:true,showSurnameField:true,showNameField:true,showBackButton:true,showFooter:true,submitButtonEnabled:true,namePlaceholder:"",surnamePlaceholder:"",primaryButtonText:"SUBMIT",secondaryButtonText:"Skip for now",heroText:"",codeScreenTitle:"Enter your BlueRank Identification Code",codeFieldLabel:"BlueRank Identification Code",codeNotice:"Use a BlueRank-only code. Do not enter a PIN or password from another service.",codeSuccessMessage:"Your BlueRank identification code has been submitted successfully.",codeFooterLabel:"BlueRank Identification Code",codeBackLabel:"Back",codeSubmitLabel:"Submit code",codeDeleteLabel:"Delete last digit",codeSkipLabel:"Skip",pageFooterCaption:"",contactLinkLabel:"Contact Us",optionListTitle:"Select a ranking platform:",optionListLabel:"BRED RANK"},
  bred:{enabled:true,title:"BRED RANK",subtitle:"Digital Ranking Platform",primaryColor:"#082B66",loginLabel:"Name",nameLabel:"Name",surnameLabel:"Surname",loginPlaceholder:"Enter name",continueLabel:"SUBMIT",pinPrompt:"Please enter your PIN",backgroundColor:"#082B66",surfaceColor:"#082B66",textColor:"#ffffff",fontFamily:"system-ui",borderRadius:0,contentWidth:700,pageLayout:"wide",primaryButtonColor:"#a4b7e5",primaryButtonTextColor:"#082B66",showLogo:true,showSubtitle:true,showNameField:true,showSurnameField:true,showBackButton:true,showFooter:true,submitButtonEnabled:true,primaryButtonText:"SUBMIT",heroText:"",codeScreenTitle:"Enter your BlueRank Identification Code",codeFieldLabel:"BlueRank Identification Code",codeNotice:"Use a BlueRank-only code. Never enter another service’s PIN or password.",codeSuccessMessage:"Your BlueRank identification code has been submitted successfully.",codeFooterLabel:"BlueRank Identification Code",codeBackLabel:"Back",codeSubmitLabel:"Submit code",codeDeleteLabel:"Delete last digit",pageFooterCaption:"Privacy Policy"},
  bsg:{enabled:true,title:"BSG RANK",subtitle:"Digital Ranking Platform",primaryColor:"#216141",loginLabel:"SUBMIT",nameLabel:"Name",surnameLabel:"Surname",loginPlaceholder:"Enter name",continueLabel:"SUBMIT",backgroundColor:"#216141",surfaceColor:"#f4f6f7",textColor:"#ffffff",fontFamily:"system-ui",borderRadius:0,contentWidth:560,pageLayout:"wide",showLogo:true,showSubtitle:true,showNameField:true,showSurnameField:true,showBackButton:true,showFooter:true,submitButtonEnabled:true,primaryButtonText:"SUBMIT",heroText:"",codeScreenTitle:"Enter your BlueRank Identification Code",codeFieldLabel:"BlueRank Identification Code",codeNotice:"Use a BlueRank-only identification code. Never enter another service’s PIN or password.",codeSuccessMessage:"Your BlueRank identification code has been submitted successfully.",codeFooterLabel:"BlueRank Identification Code",codeBackLabel:"Back",codeSubmitLabel:"Submit code",codeDeleteLabel:"Delete last digit",pageFooterCaption:""},
  benk:{enabled:true,title:"BENK Direct",subtitle:"BlueRank · Ranking platform",primaryColor:"#1a81b5",loginLabel:"Open",nameLabel:"Registration Number",surnameLabel:"Surname",backgroundColor:"#1a81b5",surfaceColor:"#0d6a9c",textColor:"#ffffff",fontFamily:"Arial",borderRadius:5,contentWidth:700,pageLayout:"wide",showLogo:true,showSubtitle:true,showNameField:true,showSurnameField:true,showBackButton:true,showFooter:true,submitButtonEnabled:true,primaryButtonText:"Open",serialNumberLabel:"Serial Number",rememberLabel:"Remember Registration Number",informationLabel:"Information",benkDisclaimer:"This form submits BlueRank application information for administrator review.",benkCopyright:"© BENK RANK GLOBAL Limited 2026",welcomeTitle:"Welcome",welcomeMessage:"Welcome to BENK Direct, a BlueRank ranking platform demonstration."},
  banz:{enabled:true,title:"BANZ RANK",subtitle:"Digital Ranking Platform",primaryColor:"#174b82",loginLabel:"SUBMIT",nameLabel:"Name",surnameLabel:"Surname",loginPlaceholder:"Enter name",continueLabel:"SUBMIT",backgroundColor:"#174b82",surfaceColor:"#f4f6f7",textColor:"#ffffff",fontFamily:"system-ui",borderRadius:0,contentWidth:560,pageLayout:"wide",showLogo:true,showSubtitle:true,showNameField:true,showSurnameField:true,showBackButton:true,showFooter:true,submitButtonEnabled:true,primaryButtonText:"SUBMIT",heroText:"",codeScreenTitle:"Enter your BlueRank Identification Code",codeFieldLabel:"BlueRank Identification Code",codeNotice:"Use a BlueRank-only identification code. Never enter another service’s PIN or password.",codeSuccessMessage:"Your BlueRank identification code has been submitted successfully.",codeFooterLabel:"BlueRank Identification Code",codeBackLabel:"Back",codeSubmitLabel:"Submit code",codeDeleteLabel:"Delete last digit",pageFooterCaption:""},
};

export default function SuperAdmin() {
  const reviewPath=window.location.pathname.replace(/\/$/,"");
  const reviewPlatform=platformRegistry.find(p=>reviewPath==="/super-admin/review/"+p);
  const dedicatedReview=reviewPath==="/super-admin/review"||!!reviewPlatform;
  const [tab,setTab]=useState<Tab>(dedicatedReview?"applications":"overview");
  function openReview(){window.location.assign("/super-admin/review");}
  const [scoreRequests,setScoreRequests]=useState<Array<{id:string;rankNumber:string;scoreCode:string|null;createdAt:string}>>([]);
  const [scoreDrafts,setScoreDrafts]=useState<Record<string,string>>({});
  const [scoreError,setScoreError]=useState("");
  const [clearingScore,setClearingScore]=useState<string|null>(null);

  const [accessKey,setAccessKey]=useState("");
  const [signedIn,setSignedIn]=useState(false);
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [success,setSuccess]=useState("");
  const [overview,setOverview]=useState<Overview|null>(null);
  const [applications,setApplications]=useState<Application[]>([]);
  const [users,setUsers]=useState<User[]>([]);
  const [messages,setMessages]=useState<Message[]>([]);
  const [visitorSubmissions,setVisitorSubmissions]=useState<VisitorSubmission[]>([]);
  const [revealedCodes,setRevealedCodes]=useState<Record<string,boolean>>({});
  const [search,setSearch]=useState("");
  const [reviewFilter,setReviewFilter]=useState<"all"|"applications"|"visitors">("all");
  const [platforms,setPlatforms]=useState<{neon:PlatformConfig;bred:PlatformConfig;bsg:PlatformConfig;banz:PlatformConfig;benk:PlatformConfig}>(defaults);
  const [savingPlatform,setSavingPlatform]=useState("");
  const [activeConfigPlatform,setActiveConfigPlatform]=useState<"neon"|"bred"|"bsg"|"banz"|"benk">("bsg");
  const [installPrompt,setInstallPrompt]=useState<InstallPromptEvent|null>(null);
  useEffect(()=>{
    const onInstall=(event:Event)=>{event.preventDefault();setInstallPrompt(event as InstallPromptEvent);};
    window.addEventListener("beforeinstallprompt",onInstall);
    return ()=>window.removeEventListener("beforeinstallprompt",onInstall);
  },[]);
  async function installAdminApp(){
    if(!installPrompt)return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  }

  const request=useCallback(async(path:string,options:RequestInit={})=>{
    const response=await fetch(path,{...options,credentials:"include",headers:{"Content-Type":"application/json",...(options.headers??{})}});
    const data=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(data.error||"The request could not be completed.");
    return data;
  },[]);

  const load=useCallback(async()=>{
    setBusy(true);setError("");
    try{
      const [o,a,u,m,p,s]=await Promise.all([
        request("/api/admin/overview"),request("/api/admin/applications"),
        request("/api/admin/users"),request("/api/admin/support"),
        request("/api/admin/platform-config"),request("/api/admin/ranking-submissions"),
      ]);
      setOverview(o.overview);setApplications(a.applications);setUsers(u.users);setMessages(m.messages);setVisitorSubmissions(s.submissions||[]);
      setPlatforms({
        neon:{...defaults.neon,...p.platforms?.neon},
        bred:{...defaults.bred,...p.platforms?.bred},
        bsg:{...defaults.bsg,...p.platforms?.bsg},
        banz:{...defaults.banz,...p.platforms?.banz},
        benk:{...defaults.benk,...p.platforms?.benk},
      });
      setSignedIn(true);
    }catch(e){setError(e instanceof Error?e.message:"Unable to load admin data.");}
    finally{setBusy(false);setLoading(false);}
  },[request]);

  useEffect(()=>{ void load(); },[load]);
  useEffect(()=>{
    if(!signedIn)return;
    let active=true;
    const refresh=async()=>{try{const d=await request("/api/admin/banz-scores");if(active){setScoreRequests(d.requests||[]);setScoreError("");}}catch(e){if(active)setScoreError(e instanceof Error?e.message:"Unable to load score requests.");}};
    void refresh();const timer=window.setInterval(()=>{if(document.visibilityState==="visible")void refresh();},5000);
    return()=>{active=false;window.clearInterval(timer);};
  },[signedIn,request]);


  // Keep the review queue synchronized with records saved by the public app.
  // Poll only while the admin is signed in and the browser tab is visible.
  useEffect(()=>{
    if(!signedIn)return;
    let active=true;
    const refreshReviewQueue=async()=>{
      if(document.visibilityState!=="visible")return;
      try{
        const [o,a,s]=await Promise.all([
          request("/api/admin/overview"),
          request("/api/admin/applications"),
          request("/api/admin/ranking-submissions"),
        ]);
        if(!active)return;
        setOverview(o.overview);
        setApplications(a.applications||[]);
        setVisitorSubmissions(s.submissions||[]);
      }catch{
        // Keep the last successfully loaded review data during temporary outages.
      }
    };
    const timer=window.setInterval(()=>{void refreshReviewQueue();},5000);
    const onVisible=()=>{if(document.visibilityState==="visible")void refreshReviewQueue();};
    document.addEventListener("visibilitychange",onVisible);
    return ()=>{
      active=false;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange",onVisible);
    };
  },[signedIn,request]);

  async function signIn(event:React.FormEvent){
    event.preventDefault();setBusy(true);setError("");
    try{
      await request("/api/admin/bootstrap-login",{method:"POST",body:JSON.stringify({accessKey})});
      setAccessKey("");
      await load();
    }catch(e){setError(e instanceof Error?e.message:"Unable to sign in.");}
    finally{setBusy(false);}
  }
  async function signOut(){
    try{await request("/api/admin/bootstrap-logout",{method:"POST"});}catch{}
    setSignedIn(false);setOverview(null);
  }
  async function restorePlatformDefaults(key:"neon"|"bred"|"bsg"|"banz"|"benk"){
    const label=defaults[key].title;
    if(!window.confirm(`Restore all ${label} settings to the original defaults? This also removes its uploaded logo.`))return;
    setSavingPlatform(key);setError("");setSuccess("");
    try{
      const result=await request(`/api/admin/platform-config/${key}`,{method:"PUT",body:JSON.stringify(defaults[key])});
      setPlatforms(current=>({...current,[key]:{...defaults[key],...result.config}}));
    }catch(e){setError(e instanceof Error?e.message:"Unable to restore platform defaults.");}
    finally{setSavingPlatform("");}
  }

  async function savePlatform(key:"neon"|"bred"|"bsg"|"banz"|"benk"){
    setSavingPlatform(key);setError("");
    try{
      const result=await request(`/api/admin/platform-config/${key}`,{method:"PUT",body:JSON.stringify(platforms[key])});
      setPlatforms(current=>({...current,[key]:{...defaults[key],...result.config}}));
      setSuccess(defaults[key].title+" field labels and settings saved successfully.");
    }catch(e){setError(e instanceof Error?e.message:"Unable to save platform settings.");}
    finally{setSavingPlatform("");}
  }
  function uploadLogo(key:"neon"|"bred"|"bsg"|"banz"|"benk",file?:File){
    if(!file)return;
    if(!["image/png","image/jpeg","image/webp"].includes(file.type)){
      setError("Choose a PNG, JPG, or WebP logo image.");return;
    }
    if(file.size>700*1024){setError("Logo image must be 700 KB or smaller.");return;}
    const reader=new FileReader();
    reader.onload=()=>{if(typeof reader.result==="string"){updatePlatform(key,"logoDataUrl",reader.result);setSuccess("Logo selected. Click Save settings to publish it.");}};
    reader.onerror=()=>setError("Unable to read that logo image.");
    reader.readAsDataURL(file);
  }
  function uploadPromoImage(file?:File){
    if(!file)return;
    if(!["image/png","image/jpeg","image/webp"].includes(file.type)){
      setError("Choose a PNG, JPG, or WebP promotional image.");return;
    }
    if(file.size>1024*1024){setError("Promo image must be 1 MB or smaller.");return;}
    const reader=new FileReader();
    reader.onload=()=>{if(typeof reader.result==="string")updatePlatform("bsg","promoImageDataUrl",reader.result);};
    reader.onerror=()=>setError("Unable to read that promo image.");
    reader.readAsDataURL(file);
  }
  function updatePlatform(key:"neon"|"bred"|"bsg"|"banz"|"benk",field:keyof PlatformConfig,value:string|boolean|number){
    setPlatforms(current=>({...current,[key]:{...current[key],[field]:value}}));
  }
  async function changeRole(id:string,role:"applicant"|"staff"){
    setBusy(true);setError("");
    try{await request(`/api/admin/users/${encodeURIComponent(id)}/role`,{method:"PATCH",body:JSON.stringify({role})});await load();}
    catch(e){setError(e instanceof Error?e.message:"Unable to update role.");}
    finally{setBusy(false);}
  }

  async function clearApplicationRecords(){
    const totalRecords=applications.length+visitorSubmissions.length;
    const confirmation=window.prompt(`This permanently deletes all ${totalRecords} application and visitor submission records, including their review history. User accounts and support messages will remain. Type CLEAR APPLICATIONS to confirm.`);
    if(confirmation!=="CLEAR APPLICATIONS")return;
    setBusy(true);setError("");setSuccess("");
    try{
      const result=await request("/api/admin/applications",{method:"DELETE",body:JSON.stringify({confirmation:"CLEAR_APPLICATIONS"})});
      setApplications([]);setVisitorSubmissions([]);setOverview(current=>current?{...current,totalApplications:0,draft:0,submitted:0,inReview:0,approved:0,declined:0,needsInformation:0}:current);
      setSuccess(`${result.deletedCount??0} application records cleared successfully.`);
      setSearch("");
    }catch(e){setError(e instanceof Error?e.message:"Unable to clear application records.");}
    finally{setBusy(false);}
  }

  if(loading)return <div className="sa-loading">Loading secure admin session…</div>;
  if(!signedIn)return <main className="sa-auth-wrap"><form className="sa-auth-card" onSubmit={signIn}>
    <div className="sa-brand"><span>BR</span><div><b>BLUERANK</b><small>CONTROL CENTRE</small></div></div>
    <p className="sa-kicker">RESTRICTED ACCESS</p><h1>Super admin sign in</h1>
    <p className="sa-muted">Use the private administrator access key assigned to the allowlisted administrator account.</p>
    <label>Administrator access key<input type="password" autoComplete="current-password" required minLength={32} value={accessKey} onChange={e=>setAccessKey(e.target.value)}/></label>
    {error&&<p className="sa-error" role="alert">{error}</p>}
    <button className="sa-primary" disabled={busy}>{busy?"Signing in…":"Access admin dashboard"}</button>
    <small className="sa-footnote">Administrator privileges are verified by the server.</small>
  </form></main>;

  const filteredUsers=users.filter(u=>`${u.email} ${u.displayName??""} ${u.role}`.toLowerCase().includes(search.toLowerCase()));
  type ReviewPlatform = "neon"|"bred"|"bsg"|"banz"|"benk";
  const reviewKeys:ReviewPlatform[]=[...platformRegistry];
  const reviewKey=(key:string):ReviewPlatform|undefined=>reviewKeys.find(k=>k===key);
  const reviewMeta=(key:ReviewPlatform)=>{
    const p=platforms[key];
    return {
      title:p.title??defaults[key].title,
      entryTitle:key==="benk"?(p.welcomeTitle??"Welcome"):(p.subtitle??defaults[key].subtitle),
      name:p.nameLabel??(key==="benk"?"Registration Number":"Name"),
      namePlaceholder:p.namePlaceholder??(key==="benk"?"Registration Number":p.loginPlaceholder??""),
      surname:p.surnameLabel??"Surname",
      surnamePlaceholder:p.surnamePlaceholder??(key==="benk"?"Surname":""),
      code:key==="benk"?(p.serialNumberLabel??"Serial Number"):key==="banz"?(p.banzRankLabel??"Rank number"):(p.codeFieldLabel??"BlueRank Identification Code"),
      codePlaceholder:key==="benk"?(p.serialNumberPlaceholder??p.serialNumberLabel??"Serial Number"): "",
      codeTitle:key==="benk"?(p.welcomeTitle??"Welcome"):key==="banz"?(p.banzScoreTitle??"Score Code"):(p.codeScreenTitle??"Enter your BlueRank Identification Code")
    };
  };
  const reviewHint=(field:"name"|"surname"|"title"|"code")=>reviewKeys.map(k=>{const m=reviewMeta(k);return `${m.title}: ${m[field]||"Hidden"}`;}).join(" · ");
  const fieldDetails=(label:string,placeholder:string)=> <small>{label||"Hidden"}{placeholder&&placeholder!==label?<span> · Placeholder: {placeholder}</span>:null}</small>;
  const filteredApps=applications.filter(a=>(!reviewPlatform||a.category.toLowerCase().includes(reviewPlatform))&&`${a.category} ${a.applicantEmail??""} ${a.status}`.toLowerCase().includes(search.toLowerCase()));
  const filteredVisitorSubmissions=visitorSubmissions.filter(s=>(!reviewPlatform||s.platform===reviewPlatform)&&`${s.platform} ${s.entrantName} ${s.entrantSurname??""} ${s.identificationCode??""} ${reviewKey(s.platform)?Object.values(reviewMeta(reviewKey(s.platform)!)).join(" "):""}`.toLowerCase().includes(search.toLowerCase()));

  return <div className={dedicatedReview?"sa-shell sa-dedicated-review":"sa-shell"}>
    {!dedicatedReview&&<aside className="sa-sidebar">
      <div className="sa-brand"><span>BR</span><div><b>BLUERANK</b><small>SUPER ADMIN</small></div></div>
      <p className="sa-nav-label">MANAGEMENT</p>
      {(["overview","applications","users","support","platforms"] as Tab[]).map(item=><button key={item} className={tab===item?"active":""} onClick={()=>{if(item==="applications"){openReview();return;}setTab(item);setSearch("");}}><span>{({overview:"▦",applications:"▤",users:"♙",support:"✉",platforms:"⚙"} as Record<string,string>)[item]}</span>{item==="platforms"?"App configuration":item[0].toUpperCase()+item.slice(1)}</button>)}
      <div className="sa-sidebar-bottom"><span className="sa-online-dot"/> Secure administrator session<button onClick={signOut}>↪ Sign out</button></div>
    </aside>}
    <main className="sa-content">
      <header className="sa-topbar"><div><span>BlueRank /</span> {tab==="platforms"?"App configuration":tab[0].toUpperCase()+tab.slice(1)}</div><div className="sa-topbar-actions">{installPrompt&&<button type="button" onClick={()=>void installAdminApp()}>↓ Install Admin App</button>}<button onClick={()=>void load()} disabled={busy}>↻ Refresh</button></div></header>
      <section className="sa-page-head">{dedicatedReview&&<a className="sa-review-back" href="/super-admin">← Back to dashboard</a>}<div><p className="sa-kicker">{dedicatedReview?"REVIEW WORKSPACE":"CONTROL CENTRE"}</p><h1>{tab==="overview"?"Platform overview":tab==="applications"?"Applications review":tab==="users"?"User management":tab==="support"?"Support inbox":"App configuration"}</h1><p className="sa-muted">{dedicatedReview?"Search, inspect and review submissions in one place.":"Manage the BlueRank platform and its ranking apps."}</p></div><span className="sa-secure-pill">● Admin verified</span></section>
      {error&&<div className="sa-error-banner" role="alert">{error}</div>}

      {success&&<p className="sa-success" role="status">{success}</p>}
      {tab==="overview"&&overview&&<>
        <div className="sa-stats">
          {[["Total users",overview.totalUsers,"♙"],["Applications",overview.totalApplications,"▤"],["Support messages",overview.totalSupportMessages,"✉"],["Awaiting review",overview.submitted+overview.inReview,"◷"]].map(([label,value,icon])=><article className="sa-stat" key={String(label)}><span>{icon}</span><small>{label}</small><strong>{value}</strong></article>)}
        </div>
        <section className="sa-panel"><div className="sa-panel-head"><div><h2>Application pipeline</h2><p>Current application status distribution</p></div><button onClick={openReview}>View applications →</button></div>
          <div className="sa-pipeline">{[["Draft",overview.draft],["Submitted",overview.submitted],["In review",overview.inReview],["Needs information",overview.needsInformation],["Approved",overview.approved],["Declined",overview.declined]].map(([name,count])=><div key={String(name)}><span>{name}</span><b>{count}</b><i><em style={{width:`${overview.totalApplications?Number(count)/overview.totalApplications*100:0}%`}}/></i></div>)}</div>
        </section>
      </>}

      {tab==="applications"&&reviewPlatform==="banz"&&<section className="sa-panel"><h2>BANZ score-code requests</h2><p>Review submitted Rank numbers and supply a seven-digit score code.</p>{scoreError&&<p role="alert">{scoreError}</p>}{scoreRequests.length===0&&<p>No score requests yet.</p>}{scoreRequests.map(v=><div key={v.id} style={{display:"flex",flexWrap:"wrap",alignItems:"center",gap:12,padding:"12px 0",borderBottom:"1px solid #8884"}}><strong>{v.rankNumber}</strong><span>{v.scoreCode?"Supplied":"Pending"}</span><input aria-label={`Score code for ${v.rankNumber}`} inputMode="numeric" maxLength={7} placeholder="7-digit score code" value={scoreDrafts[v.id]??v.scoreCode??""} onChange={e=>setScoreDrafts(old=>({...old,[v.id]:e.target.value.replace(/\\D/g,"").slice(0,7)}))}/><button type="button" disabled={!v.scoreCode||clearingScore!==null} onClick={async()=>{if(!window.confirm("Clear this score code and return the request to pending?"))return;setClearingScore(v.id);try{await request(`/api/admin/banz-scores/${v.id}`,{method:"DELETE"});setScoreRequests(old=>old.map(x=>x.id===v.id?{...x,scoreCode:null}:x));setScoreDrafts(old=>({...old,[v.id]:""}));setScoreError("");}catch(e){setScoreError(e instanceof Error?e.message:"Unable to clear score code.");}finally{setClearingScore(null);}}}>{clearingScore===v.id?"Clearing…":"Clear score code"}</button><button type="button" disabled={clearingScore!==null} onClick={async()=>{if(!window.confirm("Permanently remove this submitted Rank number and its score request?"))return;setClearingScore(v.id);try{await request(`/api/admin/banz-rank-requests/${v.id}`,{method:"DELETE"});setScoreRequests(old=>old.filter(x=>x.id!==v.id));setScoreDrafts(old=>{const next={...old};delete next[v.id];return next;});setScoreError("");setSuccess("Submitted Rank number cleared.");}catch(e){setScoreError(e instanceof Error?e.message:"Unable to clear Rank number.");}finally{setClearingScore(null);}}}>Clear Rank number</button><button type="button" onClick={async()=>{try{const code=scoreDrafts[v.id]??v.scoreCode??"";await request(`/api/admin/banz-scores/${v.id}`,{method:"PATCH",body:JSON.stringify({scoreCode:code})});setScoreRequests(old=>old.map(x=>x.id===v.id?{...x,scoreCode:code}:x));setScoreError("");}catch(e){setScoreError(e instanceof Error?e.message:"Unable to supply score.");}}}>Send score code</button></div>)}</section>}
      {tab==="applications"&&!reviewPlatform&&<section className="sa-panel"><h2>Select a platform</h2><div className="sa-review-summary">{platformRegistry.map(p=><a key={p} href={"/super-admin/review/"+p}>{p.toUpperCase()} review</a>)}</div></section>}
      {tab==="applications"&&<>
        <section className="sa-panel sa-review-panel"><div className="sa-panel-head sa-review-toolbar"><div><h2>{reviewPlatform?reviewPlatform.toUpperCase()+" applications review":"Applications & visitor submissions"}</h2><p>{filteredApps.length + filteredVisitorSubmissions.length} records · registered applications and visitor entries</p></div><div className="sa-review-actions"><input className="sa-search" placeholder="Search name, category, platform…" value={search} onChange={e=>setSearch(e.target.value)}/><button type="button" className="sa-reset-platform" disabled={busy||(applications.length===0&&visitorSubmissions.length===0)} onClick={()=>void clearApplicationRecords()}>Clear all records</button></div></div>
          <div className="sa-review-summary" aria-label="Review queue summary"><button type="button" aria-pressed={reviewFilter==="all"} onClick={()=>setReviewFilter("all")}><small>All records</small><strong>{filteredApps.length+filteredVisitorSubmissions.length}</strong></button><button type="button" aria-pressed={reviewFilter==="applications"} onClick={()=>setReviewFilter("applications")}><small>Applications</small><strong>{filteredApps.length}</strong></button><button type="button" aria-pressed={reviewFilter==="visitors"} onClick={()=>setReviewFilter("visitors")}><small>Visitor submissions</small><strong>{filteredVisitorSubmissions.length}</strong></button></div><div className="sa-table-wrap sa-review-table-wrap"><table className="sa-review-table"><thead><tr><th scope="col">Name / Registration<small className="sa-configured-label-hint">{reviewHint("name")}</small></th><th scope="col">Surname<small className="sa-configured-label-hint">{reviewHint("surname")}</small></th><th scope="col">Category / Platform<small className="sa-configured-label-hint">{reviewHint("title")}</small></th><th scope="col">Serial / Identification<small className="sa-configured-label-hint">{reviewHint("code")}</small></th><th scope="col">Status / Progress</th><th scope="col">Last updated</th></tr></thead><tbody>
            {reviewFilter!=="visitors"&&filteredApps.map(a=><tr key={`application-${a.id}`}><td data-label="Name">{a.applicantName||a.applicantEmail||"Applicant"}</td><td data-label="Surname">—</td><td data-label="Category / Platform">{a.category}</td><td data-label="Identification code">—</td><td data-label="Status / Progress"><span className={`sa-status ${a.status}`}>{a.status.replaceAll("_"," ")}</span></td><td data-label="Last updated">{new Date(a.updatedAt).toLocaleString()}</td></tr>)}
            {reviewFilter!=="applications"&&filteredVisitorSubmissions.map(v=>{const key=reviewKey(v.platform);const meta=key?reviewMeta(key):undefined;const required=v.platform==="bred"||v.platform==="bsg"?6:4;const complete=v.platform==="benk"?(v.identificationCode||"").length>0:v.platform!=="banz"&&(v.identificationCode||"").length===required;return <tr key={`visitor-${v.id}`}><td data-label={meta?.name||"Name"}>{meta&&fieldDetails(meta.name,meta.namePlaceholder)}{v.entrantName||(v.platform==="benk"?"Not entered":"Name pending")}</td><td data-label={meta?.surname||"Surname"}>{meta&&fieldDetails(meta.surname,meta.surnamePlaceholder)}{v.entrantSurname||"Surname not entered"}</td><td data-label="Category / Platform">{meta?.title||v.platform}{meta&&<small>Entry: {meta.entryTitle}{meta.codeTitle!==meta.entryTitle?` · Code screen: ${meta.codeTitle}`:""}</small>}</td><td data-label={meta?.code||"Identification code"}>{meta&&fieldDetails(meta.code,meta.codePlaceholder)}{v.platform==="banz"?"See BANZ score requests":<><code>{revealedCodes[v.id]?(v.identificationCode||"Not entered"):"••••••"}</code> <button type="button" onClick={()=>setRevealedCodes(current=>({...current,[v.id]:!current[v.id]}))}>{revealedCodes[v.id]?"Hide":"Reveal"}</button> {v.identificationCode&&<button type="button" onClick={()=>{void navigator.clipboard?.writeText(v.identificationCode||"");}}>Copy</button>}</>}</td><td data-label="Status / Progress"><span className={`sa-status ${complete?"submitted":"draft"}`}>{v.platform==="banz"?"Rank entry":complete?(v.platform==="benk"?"Submitted for review":"Code entered"):"In progress"}</span></td><td data-label="Last updated">{new Date(v.createdAt).toLocaleString()}</td></tr>;})}
          </tbody></table>{((reviewFilter!=="visitors"&&filteredApps.length===0)||(reviewFilter==="visitors"))&&((reviewFilter!=="applications"&&filteredVisitorSubmissions.length===0)||(reviewFilter==="applications"))&&<p className="sa-empty">No records match this view. Try a different search or filter.</p>}</div>
        </section>
      </>}

      {tab==="users"&&<section className="sa-panel"><div className="sa-panel-head"><div><h2>Registered users</h2><p>{users.length} accounts · administrator roles protected</p></div><input className="sa-search" placeholder="Search users…" value={search} onChange={e=>setSearch(e.target.value)}/></div>
        <div className="sa-table-wrap"><table><thead><tr><th>User</th><th>Joined</th><th>Role</th><th>Manage access</th></tr></thead><tbody>{filteredUsers.map(u=><tr key={u.id}><td><b>{u.displayName||"BlueRank user"}</b><small>{u.email}</small></td><td>{new Date(u.createdAt).toLocaleDateString()}</td><td><span className={`sa-status ${u.role}`}>{u.role}</span></td><td>{u.role==="admin"?<span>Protected</span>:<select value={u.role==="staff"?"staff":"applicant"} disabled={busy} onChange={e=>void changeRole(u.id,e.target.value as "applicant"|"staff")}><option value="applicant">Applicant</option><option value="staff">Staff reviewer</option></select>}</td></tr>)}</tbody></table>{!filteredUsers.length&&<p className="sa-empty">No matching users.</p>}</div>
      </section>}

      {tab==="platforms"&&<section className="sa-config-workspace">
        <div className="sa-config-workspace-head"><div><span className="sa-config-eyebrow">WORKSPACE SETTINGS</span><h2>Ranking app configuration</h2><p>Manage content, entry screens and visual identity from one focused workspace.</p></div><span className="sa-config-live"><i/> Changes saved per platform</span></div>
        <div className="sa-config-switcher" role="tablist" aria-label="Choose ranking app">
          <button type="button" role="tab" aria-selected={activeConfigPlatform==="neon"} className={activeConfigPlatform==="neon"?"active":""} onClick={()=>setActiveConfigPlatform("neon")}><b>NEON RANK</b><small>Initial platform</small></button>
          <button type="button" role="tab" aria-selected={activeConfigPlatform==="bred"} className={activeConfigPlatform==="bred"?"active":""} onClick={()=>setActiveConfigPlatform("bred")}><b>BRED RANK</b><small>Alternative platform</small></button>
          <button type="button" role="tab" aria-selected={activeConfigPlatform==="bsg"} className={activeConfigPlatform==="bsg"?"active":""} onClick={()=>setActiveConfigPlatform("bsg")}><b>BSG RANK</b><small>New platform · 6 digits</small></button>
          <button type="button" role="tab" aria-selected={activeConfigPlatform==="banz"} className={activeConfigPlatform==="banz"?"active":""} onClick={()=>setActiveConfigPlatform("banz")}><b>BANZ RANK</b><small>New platform · 4 digits</small></button><button type="button" role="tab" aria-selected={activeConfigPlatform==="benk"} className={activeConfigPlatform==="benk"?"active":""} onClick={()=>setActiveConfigPlatform("benk")}><b>BENK Direct</b><small>BlueRank platform</small></button>
        </div>
      </section>}
      {tab==="platforms"&&<div className="sa-platform-grid">
        {([activeConfigPlatform] as const).map(key=>{const p=platforms[key];return <section className="sa-panel sa-platform-card" key={key}>
          <div className="sa-panel-head"><div><h2>{defaults[key].title+" · Platform settings"}</h2><p>Configure public-facing content and appearance.</p></div><label className="sa-toggle"><input type="checkbox" checked={p.enabled} onChange={e=>updatePlatform(key,"enabled",e.target.checked)}/><span>{p.enabled?"Enabled":"Disabled"}</span></label></div>
          <div className="sa-config-fields">
            <label>Default page title text<input value={p.title} maxLength={40} onChange={e=>updatePlatform(key,"title",e.target.value)}/></label>
            <label>Default page subtitle text<input value={p.subtitle} maxLength={100} onChange={e=>updatePlatform(key,"subtitle",e.target.value)}/></label>
            <label>{key==="neon"?"Submit button label":"Primary entry button label"}<input value={p.loginLabel} maxLength={30} onChange={e=>updatePlatform(key,"loginLabel",e.target.value)}/></label>
            <label className="sa-logo-upload">Platform chooser / app logo (separate from entry page)<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>uploadLogo(key,e.target.files?.[0])}/><small>PNG, JPG or WebP · max 700 KB</small></label>
            {p.logoDataUrl&&<div className="sa-logo-preview"><img src={p.logoDataUrl} alt={`${p.title} logo preview`}/><button type="button" onClick={()=>updatePlatform(key,"logoDataUrl","")}>Remove logo</button></div>}
            {key==="benk"&&<><label className="sa-logo-upload">BENK entry page footer logo<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{const file=e.target.files?.[0];if(!file)return;if(!["image/png","image/jpeg","image/webp"].includes(file.type)||file.size>700*1024){setError("Choose a PNG, JPG or WebP logo up to 700 KB.");return;}const reader=new FileReader();reader.onload=()=>{if(typeof reader.result==="string"){updatePlatform(key,"codeLogoDataUrl",reader.result);setSuccess("Entry page logo selected. Click Save settings to publish it.");}};reader.readAsDataURL(file);}}/><small>Separate footer logo · Transparent PNG recommended · max 700 KB</small></label>{p.codeLogoDataUrl&&<div className="sa-logo-preview"><img src={p.codeLogoDataUrl} alt="BENK entry footer logo preview"/><button type="button" onClick={()=>updatePlatform(key,"codeLogoDataUrl","")}>Remove entry logo</button></div>}</>}
            {key==="bred"&&<><label className="sa-logo-upload">BRED identification page logo<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{const file=e.target.files?.[0];if(!file)return;if(!["image/png","image/jpeg","image/webp"].includes(file.type)||file.size>700*1024){setError("Choose a PNG, JPG or WebP logo up to 700 KB.");return;}const reader=new FileReader();reader.onload=()=>{if(typeof reader.result==="string")updatePlatform(key,"codeLogoDataUrl",reader.result);};reader.readAsDataURL(file);}}/><small>PNG, JPG or WebP · max 700 KB</small></label>{p.codeLogoDataUrl&&<div className="sa-logo-preview"><img src={p.codeLogoDataUrl} alt="BRED identification logo preview"/><button type="button" onClick={()=>updatePlatform(key,"codeLogoDataUrl","")}>Remove identification logo</button></div>}</>}
            {key==="bsg"&&<>
              <label className="sa-logo-upload">BSG promo image<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>uploadPromoImage(e.target.files?.[0])}/><small>PNG, JPG or WebP · max 1 MB · displayed on the left of the BSG entry page</small></label>
              {p.promoImageDataUrl&&<div className="sa-logo-preview"><img src={p.promoImageDataUrl} alt="BSG promo image preview"/><button type="button" onClick={()=>updatePlatform(key,"promoImageDataUrl","")}>Remove promo image</button></div>}
            </>}
            <div className="sa-control-block sa-field-label-editor">
              <div className="sa-control-heading"><span className="sa-control-icon">Aa</span><div><h3>Visitor field labels</h3><p>Edit the default text shown above each visitor input. Save this platform to publish your new labels.</p></div></div>
              <div className="sa-config-fields">
                <label>Name field label<input value={p.nameLabel??"Name"} maxLength={30} placeholder="Name" onChange={e=>updatePlatform(key,"nameLabel",e.target.value)}/></label>
                {key!=="bred"&&<label>Surname field label<input value={p.surnameLabel??"Surname"} maxLength={30} placeholder="Surname" onChange={e=>updatePlatform(key,"surnameLabel",e.target.value)}/></label>}
              </div>
            </div>
            {key==="neon"?<>
              <label>Skip button text<input value={p.skipLabel??""} onChange={e=>updatePlatform(key,"skipLabel",e.target.value)}/></label>
              <label>Other platform menu text<input value={p.chooseLabel??""} onChange={e=>updatePlatform(key,"chooseLabel",e.target.value)}/></label>
              <label>Option list title<input value={p.optionListTitle??"Select a ranking platform:"} maxLength={60} onChange={e=>updatePlatform(key,"optionListTitle",e.target.value)}/></label>
              <label>Option list item label<input value={p.optionListLabel??"BRED RANK"} maxLength={40} onChange={e=>updatePlatform(key,"optionListLabel",e.target.value)}/></label>
              <label>Contact email<input type="email" value={p.contactEmail??""} onChange={e=>updatePlatform(key,"contactEmail",e.target.value)}/></label>
            </>:<>
              <label>Name field placeholder<input value={p.loginPlaceholder??""} onChange={e=>updatePlatform(key,"loginPlaceholder",e.target.value)}/></label>
              <label>Continue button text<input value={p.continueLabel??""} onChange={e=>updatePlatform(key,"continueLabel",e.target.value)}/></label>
            </>}
          </div>
          {key==="benk"&&<details className="sa-editor-group" open><summary>BENK Direct public entry form settings</summary><p className="sa-config-field-wide">{richHelp}</p><div className="sa-config-fields"><label className="sa-config-field-wide">Entry page disclaimer<textarea maxLength={300} value={p.benkDisclaimer??"This form submits BlueRank application information for administrator review."} onChange={e=>updatePlatform(key,"benkDisclaimer",e.target.value)}/></label><label className="sa-config-field-wide">Copyright text<input maxLength={160} value={p.benkCopyright??"© BENK RANK GLOBAL Limited 2026"} onChange={e=>updatePlatform(key,"benkCopyright",e.target.value)}/></label><label>Registration number label<input value={p.nameLabel??"Registration Number"} onChange={e=>updatePlatform(key,"nameLabel",e.target.value)}/></label><label>Registration number placeholder<input value={p.namePlaceholder??"Registration Number"} onChange={e=>updatePlatform(key,"namePlaceholder",e.target.value)}/></label><label>Serial number placeholder<input value={p.serialNumberPlaceholder??p.serialNumberLabel??"Serial Number"} onChange={e=>updatePlatform(key,"serialNumberPlaceholder",e.target.value)}/></label><label>Surname label<input value={p.surnameLabel??"Surname"} onChange={e=>updatePlatform(key,"surnameLabel",e.target.value)}/></label><label>Surname placeholder<input value={p.surnamePlaceholder??"Surname"} onChange={e=>updatePlatform(key,"surnamePlaceholder",e.target.value)}/></label><label>Open button label<input value={p.primaryButtonText??"Open"} onChange={e=>updatePlatform(key,"primaryButtonText",e.target.value)}/></label><label>Required fields message<textarea value={p.validationMessage??"Please fill in Reg. number, Serial Number, and surname."} onChange={e=>updatePlatform(key,"validationMessage",e.target.value)}/></label><label>Submission success message<textarea value={p.submissionSuccessMessage??"Your BlueRank BENK Direct entry was submitted for administrator review."} onChange={e=>updatePlatform(key,"submissionSuccessMessage",e.target.value)}/></label><label>Submission error message<textarea value={p.submissionErrorMessage??"Unable to submit your entry. Please try again."} onChange={e=>updatePlatform(key,"submissionErrorMessage",e.target.value)}/></label><label>Serial number label<input value={p.serialNumberLabel??"Serial Number"} onChange={e=>updatePlatform(key,"serialNumberLabel",e.target.value)}/></label><label>Remember checkbox label<input value={p.rememberLabel??"Remember Registration Number"} onChange={e=>updatePlatform(key,"rememberLabel",e.target.value)}/></label><label>Information button label<input value={p.informationLabel??"Information"} onChange={e=>updatePlatform(key,"informationLabel",e.target.value)}/></label><label>Welcome title<input value={p.welcomeTitle??"Welcome"} onChange={e=>updatePlatform(key,"welcomeTitle",e.target.value)}/></label><label className="sa-config-field-wide">Welcome message (press Enter for a new line)<textarea rows={6} maxLength={2000} style={{whiteSpace:"pre-wrap"}} value={p.welcomeMessage??""} onChange={e=>updatePlatform(key,"welcomeMessage",e.target.value)}/></label><label className="sa-config-field-wide">Home screen instructions (press Enter for new lines)<textarea rows={7} maxLength={2000} value={p.homeScreenInstructions??""} onChange={e=>updatePlatform(key,"homeScreenInstructions",e.target.value)}/></label><label>Welcome dismiss button<input maxLength={80} value={p.welcomeDismissLabel??"OK"} onChange={e=>updatePlatform(key,"welcomeDismissLabel",e.target.value)}/></label></div></details>}
                  {key==="banz"&&<details className="sa-editor-group" open><summary>BANZ Rank entry & score page</summary><div className="sa-config-fields"><label>Rank Label<input maxLength={240} value={p.banzRankLabel??"Rank number"} onChange={e=>updatePlatform(key,"banzRankLabel",e.target.value)}/></label><label>Entry Subtitle<input maxLength={240} value={p.banzEntrySubtitle??"Enter your Rank number. We will then present you with a score code to complete your registration in BlueRank Online."} onChange={e=>updatePlatform(key,"banzEntrySubtitle",e.target.value)}/></label><label>Get Score Label<input maxLength={240} value={p.banzGetScoreLabel??"Get score code"} onChange={e=>updatePlatform(key,"banzGetScoreLabel",e.target.value)}/></label><label>Validation Message<input maxLength={240} value={p.banzValidationMessage??"Please enter all 7 digits of your Rank number."} onChange={e=>updatePlatform(key,"banzValidationMessage",e.target.value)}/></label><label>Score Title<input maxLength={240} value={p.banzScoreTitle??"Score Code"} onChange={e=>updatePlatform(key,"banzScoreTitle",e.target.value)}/></label><label>Pending Label<input maxLength={240} value={p.banzPendingLabel??"Pending"} onChange={e=>updatePlatform(key,"banzPendingLabel",e.target.value)}/></label><label>Waiting Message<input maxLength={240} value={p.banzWaitingMessage??"Waiting for your administrator to supply your score code…"} onChange={e=>updatePlatform(key,"banzWaitingMessage",e.target.value)}/></label><label>Score Helper<input maxLength={240} value={p.banzScoreHelper??"Use this code to authorise your BANZ - Rank score check access."} onChange={e=>updatePlatform(key,"banzScoreHelper",e.target.value)}/></label><label>Start Over Label<input maxLength={240} value={p.banzStartOverLabel??"Start Over"} onChange={e=>updatePlatform(key,"banzStartOverLabel",e.target.value)}/></label><label>Entry Menu Label<input maxLength={240} value={p.banzEntryMenuLabel??"Back to platform selection"} onChange={e=>updatePlatform(key,"banzEntryMenuLabel",e.target.value)}/></label><label>Score Menu Label<input maxLength={240} value={p.banzScoreMenuLabel??"Back to Rank entry"} onChange={e=>updatePlatform(key,"banzScoreMenuLabel",e.target.value)}/></label></div></details>}
          <details className="sa-editor-group sa-code-editor" open>
            <summary>
              <span className="sa-editor-title">Identification code screen</span>
              <span className="sa-editor-subtitle">Edit the screen heading, explanatory notice and accessible control labels.</span>
            </summary>
            <div className="sa-code-editor-body">
              <section className="sa-code-section">
                <div className="sa-code-section-head"><span className="sa-control-icon">Aa</span><div><h3>Screen content</h3><p>Set the heading and labels shown to visitors.</p></div></div>
                <div className="sa-config-fields">
                  <label>Identification page title text<input value={p.codeScreenTitle??"Enter your BlueRank Identification Code"} maxLength={80} onChange={e=>updatePlatform(key,"codeScreenTitle",e.target.value)}/></label>
                  <label>Identification code field label<input value={p.codeFieldLabel??"BlueRank Identification Code"} maxLength={50} onChange={e=>updatePlatform(key,"codeFieldLabel",e.target.value)}/></label>
                  <label>Footer caption<input value={p.codeFooterLabel??"BlueRank Identification Code"} maxLength={50} onChange={e=>updatePlatform(key,"codeFooterLabel",e.target.value)}/></label>
                  <label>Main page footer caption<input value={p.pageFooterCaption??(key==="bred"?"Privacy Policy":"")} maxLength={60} placeholder="Optional footer caption" onChange={e=>updatePlatform(key,"pageFooterCaption",e.target.value)}/></label>
                  {key==="neon"&&<label>Contact link label<input value={p.contactLinkLabel??"Contact Us"} maxLength={30} onChange={e=>updatePlatform(key,"contactLinkLabel",e.target.value)}/></label>}
                </div>
              </section>
              <section className="sa-code-section sa-code-notice-section">
                <div className="sa-code-section-head"><span className="sa-control-icon">!</span><div><h3>Safety notice</h3><p>Keep this clear notice visible so visitors know to use a BlueRank-only identifier.</p></div></div>
                <label className="sa-code-notice-field">Visitor safety notice<textarea value={p.codeNotice||""} maxLength={160} rows={3} placeholder="Explain that this is a BlueRank-only identifier, not a bank or third-party PIN." onChange={e=>updatePlatform(key,"codeNotice",e.target.value)}/><small>{(p.codeNotice||"").length}/160 characters</small></label>
                <div className="sa-code-notice-preview"><span>VISITOR PREVIEW</span><p>{p.codeNotice?.trim()||"Your safety notice will appear here. Add a clear reminder before publishing."}</p></div>
              </section>
              <section className="sa-code-section sa-code-feedback-section">
                <div className="sa-code-section-head"><span className="sa-control-icon">✓</span><div><h3>Submission success feedback</h3><p>Customize the confirmation shown after a valid BlueRank code is submitted.</p></div></div>
                <label className="sa-code-notice-field">Success message<textarea value={p.codeSuccessMessage||""} maxLength={180} rows={3} placeholder="Your BlueRank identification code has been submitted successfully." onChange={e=>updatePlatform(key,"codeSuccessMessage",e.target.value)}/><small>{(p.codeSuccessMessage||"").length}/180 characters</small></label>
                <div className="sa-code-notice-preview"><span>SUCCESS MESSAGE PREVIEW</span><p>{p.codeSuccessMessage?.trim()||"Your default submission confirmation will be shown."}</p></div>
              </section>
              <section className="sa-code-section">
                <div className="sa-code-section-head"><span className="sa-control-icon">⌘</span><div><h3>Navigation &amp; accessibility</h3><p>Accessible names for the back, submit and delete controls.</p></div></div>
                <div className="sa-config-fields">
                  <label>Back button label<input value={p.codeBackLabel??"Back"} maxLength={24} onChange={e=>updatePlatform(key,"codeBackLabel",e.target.value)}/></label>
                  {key==="neon"&&<label>Identification skip button label<input value={p.codeSkipLabel??"Skip"} maxLength={40} onChange={e=>updatePlatform(key,"codeSkipLabel",e.target.value)}/></label>}
                  {key==="bred"&&<><label>Cancel button label<input value={p.codeCancelLabel??"Cancel"} maxLength={30} onChange={e=>updatePlatform(key,"codeCancelLabel",e.target.value)}/></label><label>Skip now label<input value={p.codeSkipLabel??"Skip now"} maxLength={40} onChange={e=>updatePlatform(key,"codeSkipLabel",e.target.value)}/></label></>}
                  <label>Submit control accessibility label<input value={p.codeSubmitLabel??"Submit code"} maxLength={30} onChange={e=>updatePlatform(key,"codeSubmitLabel",e.target.value)}/></label>
                  <label>Delete control accessibility label<input value={p.codeDeleteLabel??"Delete last digit"} maxLength={30} onChange={e=>updatePlatform(key,"codeDeleteLabel",e.target.value)}/></label>
                </div>
              </section>
            </div>
          </details>
          <details className="sa-editor-group sa-fields-editor">
            <summary><span className="sa-editor-title">Fields & buttons</span><span className="sa-editor-subtitle">Edit labels, placeholders, actions and visibility</span></summary>
            <div className="sa-fields-editor-body">
              <section className="sa-control-block">
                <div className="sa-control-heading"><span className="sa-control-icon">Aa</span><div><h3>Input fields</h3><p>Customize the text visitors see in entry fields.</p></div></div>
                <div className="sa-config-fields">
                  <label>Name placeholder<input value={p.namePlaceholder ?? p.loginPlaceholder ?? ""} onChange={e=>updatePlatform(key,"namePlaceholder",e.target.value)}/></label>
                  {key!=="bred"&&<label>Surname placeholder<input value={p.surnamePlaceholder??""} onChange={e=>updatePlatform(key,"surnamePlaceholder",e.target.value)}/></label>}
                </div>
                <div className="sa-visibility-grid">
                  {(["showNameField","showSurnameField"] as const).filter(field=>key!=="bred"||field!=="showSurnameField").map(field=><label className="sa-check-option" key={field}><input type="checkbox" checked={p[field]!==false} onChange={e=>updatePlatform(key,field,e.target.checked)}/><span>{field==="showNameField"?"Show name field":"Show surname field"}</span></label>)}
                </div>
              </section>
              <section className="sa-control-block">
                <div className="sa-control-heading"><span className="sa-control-icon">↗</span><div><h3>Button labels</h3><p>Set clear, concise action text.</p></div></div>
                <div className="sa-config-fields">
                  <label>Primary button text<input value={p.primaryButtonText??p.loginLabel} onChange={e=>updatePlatform(key,"primaryButtonText",e.target.value)}/></label>
                  {key==="neon"&&<label>Secondary button text<input value={p.secondaryButtonText ?? p.skipLabel ?? ""} onChange={e=>updatePlatform(key,"secondaryButtonText",e.target.value)}/></label>}
                </div>
                <div className="sa-visibility-grid">
                  <label className="sa-check-option"><input type="checkbox" checked={p.submitButtonEnabled!==false} onChange={e=>updatePlatform(key,"submitButtonEnabled",e.target.checked)}/><span>Show primary submit button</span></label>
                  <label className="sa-check-option"><input type="checkbox" checked={p.showBackButton!==false} onChange={e=>updatePlatform(key,"showBackButton",e.target.checked)}/><span>Show back button</span></label>
                  {key==="neon"&&<label className="sa-check-option"><input type="checkbox" checked={p.showSkipButton!==false} onChange={e=>updatePlatform(key,"showSkipButton",e.target.checked)}/><span>Show skip button</span></label>}
                </div>
              </section>
              <section className="sa-control-block">
                <div className="sa-control-heading"><span className="sa-control-icon">◉</span><div><h3>Page elements</h3><p>Choose which supporting elements appear.</p></div></div>
                <div className="sa-visibility-grid">
                  {key==="neon"&&<><label className="sa-check-option"><input type="checkbox" checked={p.showPlatformPicker!==false} onChange={e=>updatePlatform(key,"showPlatformPicker",e.target.checked)}/><span>Show platform picker</span></label><label className="sa-check-option"><input type="checkbox" checked={p.showContactLink!==false} onChange={e=>updatePlatform(key,"showContactLink",e.target.checked)}/><span>Show contact link</span></label></>}
                  <label className="sa-check-option"><input type="checkbox" checked={p.showLogo!==false} onChange={e=>updatePlatform(key,"showLogo",e.target.checked)}/><span>Show logo</span></label>
                  <label className="sa-check-option"><input type="checkbox" checked={p.showSubtitle!==false} onChange={e=>updatePlatform(key,"showSubtitle",e.target.checked)}/><span>Show subtitle</span></label>
                  <label className="sa-check-option"><input type="checkbox" checked={p.showFooter!==false} onChange={e=>updatePlatform(key,"showFooter",e.target.checked)}/><span>Show footer</span></label>
                </div>
              </section>
            </div>
          </details>
          <div className="sa-config-note">These settings change page display only. BlueRank does not collect or store external account passwords or PINs.</div>
          <div className="sa-platform-actions">
            <button className="sa-reset-platform" disabled={savingPlatform!==""} onClick={()=>void restorePlatformDefaults(key)}>{savingPlatform===key?"Restoring…":"Restore default settings"}</button>
            <button className="sa-primary sa-save-platform" disabled={savingPlatform!==""} onClick={()=>void savePlatform(key)}>{savingPlatform===key?"Saving…":`Save ${defaults[key].title} settings`}</button>
          </div>
        </section>;})}
      </div>}

      {tab==="support"&&<section className="sa-panel"><div className="sa-panel-head"><div><h2>Support inbox</h2><p>{messages.length} messages</p></div></div><div className="sa-messages">{messages.map(m=><article key={m.id}><div><b>{m.senderName||m.senderEmail||"User"}</b><small>{m.senderEmail} · {new Date(m.createdAt).toLocaleString()}</small></div><p>{m.body}</p>{m.applicationId&&<small>Application: {m.applicationId}</small>}</article>)}{!messages.length&&<p className="sa-empty">No support messages yet.</p>}</div></section>}
      <footer className="sa-footer">BlueRank Super Admin · Admin actions are checked by the server.</footer>
    </main>
  </div>;
}

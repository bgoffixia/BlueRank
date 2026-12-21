import { useEffect, useState } from "react";

type Platform = "neon" | "bred" | "bsg" | "banz";
type Config = Record<string, any>;
const platforms: Platform[] = ["neon", "bred", "bsg", "banz"];
const names: Record<Platform,string> = { neon:"NEON RANK", bred:"BRED RANK", bsg:"BSG RANK", banz:"BANZ RANK" };
const descriptions: Record<Platform,string> = { neon:"Neon platform settings", bred:"BRED platform settings", bsg:"BSG platform settings", banz:"BANZ platform settings" };
const sections = [
  {title:"General & branding",description:"Set the platform name, availability and main visitor-facing copy.",fields:[
    ["enabled","Platform enabled","toggle"],["title","Platform title","text"],["heroText","Hero text","text"],["subtitle","Subtitle","textarea"],["logoDataUrl","Platform logo","image"],["promoImageDataUrl","Promotional image","image"]
  ]},
  {title:"Appearance",description:"Customize colours, typography and page dimensions.",fields:[
    ["primaryColor","Primary colour","color"],["primaryButtonColor","Primary button colour","color"],["primaryButtonTextColor","Primary button text colour","color"],["backgroundColor","Background colour","color"],["surfaceColor","Surface colour","color"],["textColor","Text colour","color"],["fontFamily","Font family","select"],["pageLayout","Page layout","select"],["borderRadius","Corner radius (px)","number"],["contentWidth","Content width (px)","number"]
  ]},
  {title:"Visitor form",description:"Configure the visitor identity fields and form prompts.",fields:[
    ["loginLabel","Form heading","text"],["loginPlaceholder","Form placeholder","text"],["nameLabel","Name field label","text"],["namePlaceholder","Name placeholder","text"],["surnameLabel","Surname field label","text"],["surnamePlaceholder","Surname placeholder","text"],["chooseLabel","Choice prompt","text"],["optionListTitle","Options title","text"],["optionListLabel","Options label","text"],["pinPrompt","PIN prompt","text"],["primaryButtonText","Primary button text","text"],["secondaryButtonText","Secondary button text","text"],["continueLabel","Continue button label","text"],["skipLabel","Skip button label","text"]
  ]},
  {title:"Identification screen",description:"Set the identification code screen instructions and responses.",fields:[
    ["codeScreenTitle","Screen title","text"],["codeFieldLabel","Code field label","text"],["codeNotice","Information notice","textarea"],["codeSuccessMessage","Success message","textarea"],["codeSubmitLabel","Submit button label","text"],["codeBackLabel","Back button label","text"],["codeDeleteLabel","Delete button label","text"],["codeFooterLabel","Code footer label","text"]
  ]},
  {title:"Visibility & contact",description:"Choose which visitor elements are displayed.",fields:[
    ["showLogo","Show logo","toggle"],["showSubtitle","Show subtitle","toggle"],["showNameField","Show name field","toggle"],["showSurnameField","Show surname field","toggle"],["showSkipButton","Show skip button","toggle"],["showBackButton","Show back button","toggle"],["showPlatformPicker","Show platform picker","toggle"],["showContactLink","Show contact link","toggle"],["showFooter","Show footer","toggle"],["submitButtonEnabled","Enable submit button","toggle"],["contactEmail","Contact email","email"],["contactLinkLabel","Contact link label","text"],["pageFooterCaption","Footer caption","text"]
  ]}
] as const;
type FieldKind = "text"|"textarea"|"toggle"|"color"|"select"|"number"|"email"|"image";
const selectOptions: Record<string,string[]> = {fontFamily:["Inter","Arial","Georgia","Verdana","system-ui"],pageLayout:["centered","wide","compact","minimal"]};
function fieldLabel(key:string){return key.replace(/([A-Z])/g," $1").replace(/^./,s=>s.toUpperCase());}
export default function Editor() {
  const [key,setKey]=useState("");
  const [signedIn,setSignedIn]=useState(false);
  const [platform,setPlatform]=useState<Platform>("bsg");
  const [configs,setConfigs]=useState<Record<Platform,Config>>({neon:{},bred:{},bsg:{},banz:{}});
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [section,setSection]=useState(0);
  async function request(path:string,options:RequestInit={}) {
    const response=await fetch(path,{...options,credentials:"include",headers:{"Content-Type":"application/json",...(options.headers??{})}});
    const data=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(data.error||"Request failed.");
    return data;
  }
  async function load(){
    setBusy(true);setError("");
    try { const data=await request("/api/editor/platform-config"); const next={neon:{...data.platforms?.neon},bred:{...data.platforms?.bred},bsg:{...data.platforms?.bsg},banz:{...data.platforms?.banz}};setConfigs(next);setSignedIn(true);if(window.location.pathname==="/editor/login")window.history.replaceState({}, "", "/editor"); }
    catch(e){const message=e instanceof Error?e.message:"Unable to load configuration.";if(message.toLowerCase().includes("sign in") && window.location.pathname!=="/editor/login")window.history.replaceState({}, "", "/editor/login");else if(!message.toLowerCase().includes("sign in"))setError(message);}
    finally{setBusy(false);}
  }
  useEffect(()=>{ void load(); },[]);
  async function signIn(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");try{await request("/api/editor/bootstrap-login",{method:"POST",body:JSON.stringify({accessKey:key})});setKey("");window.history.replaceState({}, "", "/editor");await load();}catch(e){setError(e instanceof Error?e.message:"Sign-in failed.");}finally{setBusy(false);}}
  function update(field:string,value:unknown){setConfigs(old=>({...old,[platform]:{...old[platform],[field]:value}}));setNotice("");}
  async function save(){setBusy(true);setError("");setNotice("");try{const data=await request("/api/editor/platform-config/"+platform,{method:"PUT",body:JSON.stringify(configs[platform])});setConfigs(old=>({...old,[platform]:data.config}));setNotice(names[platform]+" settings saved successfully.");}catch(e){setError(e instanceof Error?e.message:"Save failed. Check the fields and try again.");}finally{setBusy(false);}}
  async function signOut(){try{await request("/api/editor/bootstrap-logout",{method:"POST"});}catch{}setSignedIn(false);}
  async function uploadImage(field:string,file?:File){if(!file)return;if(!["image/png","image/jpeg","image/webp"].includes(file.type)){setError("Choose a PNG, JPG or WebP image.");return;}const limit=field==="promoImageDataUrl"?1024*1024:700*1024;if(file.size>limit){setError("The selected image is larger than the allowed size.");return;}const reader=new FileReader();reader.onload=()=>update(field,String(reader.result||""));reader.onerror=()=>setError("The image could not be read.");reader.readAsDataURL(file);}
  function renderField(field:readonly [string,string,string]){
    const [name,label,kind]=field as readonly [string,string,FieldKind];const value=configs[platform]?.[name];
    if(kind==="toggle")return <label className="sa-form-toggle" key={name}><span><b>{label}</b><small>{value?"Visible / enabled":"Hidden / disabled"}</small></span><input type="checkbox" checked={Boolean(value)} onChange={e=>update(name,e.target.checked)}/></label>;
    if(kind==="image")return <div className="sa-form-field sa-logo-field" key={name}><label>{label}</label><div className="sa-logo-control">{value?<img src={value} alt={"Current "+label}/>:<span className="sa-logo-placeholder">No image uploaded</span>}<div><input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>void uploadImage(name,e.target.files?.[0])}/><small>PNG, JPG or WebP · {name==="promoImageDataUrl"?"Max 1 MB":"Max 700 KB"}</small>{value&&<button type="button" className="sa-text-button" onClick={()=>update(name,"")}>Remove image</button>}</div></div></div>;
    if(kind==="color")return <label className="sa-form-field" key={name}><span>{label}</span><div className="sa-color-control"><input type="color" value={typeof value==="string"&&/^#[0-9a-fA-F]{6}$/.test(value)?value:"#216141"} onChange={e=>update(name,e.target.value)}/><input value={value??""} placeholder="#216141" onChange={e=>update(name,e.target.value)} aria-label={label+" hex value"}/></div></label>;
    if(kind==="select")return <label className="sa-form-field" key={name}><span>{label}</span><select value={value??selectOptions[name][0]} onChange={e=>update(name,e.target.value)}>{selectOptions[name].map(option=><option key={option} value={option}>{option}</option>)}</select></label>;
    if(kind==="textarea")return <label className="sa-form-field sa-form-field-wide" key={name}><span>{label}</span><textarea rows={3} value={value??""} onChange={e=>update(name,e.target.value)} placeholder={"Enter "+label.toLowerCase()}/></label>;
    return <label className="sa-form-field" key={name}><span>{label}</span><input type={kind==="number"?"number":kind==="email"?"email":"text"} value={value??(name==="contentWidth"?560:name==="borderRadius"?12:"")} onChange={e=>update(name,kind==="number"?Number(e.target.value):e.target.value)} /></label>;
  }
  if(!signedIn)return <main className="sa-auth-wrap"><form className="sa-auth-card" onSubmit={signIn}><div className="sa-brand"><span>BR</span><div><b>BLUERANK</b><small>EDITOR WORKSPACE</small></div></div><p className="sa-kicker">RESTRICTED ACCESS</p><h1>Editor sign in</h1><p className="sa-muted">Enter the editor access key to manage ranking app configuration.</p><label>Secret access key<input type="password" autoComplete="current-password" value={key} onChange={e=>setKey(e.target.value)} required/></label>{error&&<p className="sa-error" role="alert">{error}</p>}<button className="sa-primary" disabled={busy||!key}>{busy?"Verifying…":"Enter editor workspace"}</button><a href="/" className="sa-back-link">Return to BlueRank</a></form></main>;
  return <main className="sa-editor-page">
    <header className="sa-header"><div className="sa-brand"><span>BR</span><div><b>BLUERANK</b><small>EDITOR WORKSPACE</small></div></div><div className="sa-editor-account"><span className="sa-muted">bg-offixia@gmail.com</span><button type="button" onClick={signOut}>Sign out</button></div></header>
    <section className="sa-panel sa-editor-panel">
      <div className="sa-panel-head"><div><span className="sa-config-eyebrow">VISUAL CONFIGURATION</span><h1>Ranking app editor</h1><p>Customize each platform using simple forms. No JSON editing required.</p></div></div>
      <div className="sa-editor-workspace">
        <nav className="sa-config-switcher" aria-label="Platform navigation"><span className="sa-nav-heading">PLATFORMS</span>{platforms.map((p,index)=><button type="button" aria-current={platform===p?"page":undefined} className={platform===p?"active":""} onClick={()=>{setPlatform(p);setSection(0);setError("");setNotice("");}} key={p}><span className="sa-nav-index">0{index+1}</span><span className="sa-nav-copy"><b>{names[p]}</b><small>{descriptions[p]}</small></span><span className="sa-nav-arrow" aria-hidden="true">›</span></button>)}</nav>
        <div className="sa-editor-content">
          <div className="sa-editor-section-heading"><div><span className="sa-config-eyebrow">EDITING PLATFORM</span><h2>{names[platform]}</h2></div><span className="sa-editor-state">{busy?"SAVING":"EDIT MODE"}</span></div>
          <nav className="sa-settings-tabs" aria-label="Configuration sections">{sections.map((item,index)=><button type="button" key={item.title} className={section===index?"active":""} onClick={()=>setSection(index)}>{item.title}</button>)}</nav>
          <section className="sa-settings-card"><div className="sa-settings-card-head"><div><h3>{sections[section].title}</h3><p>{sections[section].description}</p></div><span>{sections[section].fields.length} SETTINGS</span></div><div className="sa-form-grid">{sections[section].fields.map(field=>renderField(field as readonly [string,string,string]))}</div></section>
          <div className="sa-editor-bottom"><span className="sa-muted">Changes are saved only when you select Save settings.</span><button className="sa-primary" disabled={busy} onClick={()=>void save()}>{busy?"Saving…":"Save "+names[platform]+" settings"}</button></div>
          {error&&<p className="sa-error" role="alert">{error}</p>}{notice&&<p className="sa-success" role="status">{notice}</p>}
        </div>
      </div>
    </section><footer className="sa-footer">BlueRank Editor · Configuration access only.</footer>
  </main>;
}

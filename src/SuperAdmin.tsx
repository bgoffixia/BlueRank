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
      const [o,a,u,m,p] = await Promise.all([
        request("/api/admin/overview"),request("/api/admin/applications"),
        request("/api/admin/users"),request("/api/admin/support"),
        request("/api/admin/platform-config"),
      ]);
      setOverview(o.overview);setApplications(a.applications);setUsers(u.users);setMessages(m.messages);
      setPlatforms({
        neon:{enabled:true,title:"NEON RANK",subtitle:"Digital Ranking Platform",primaryColor:"#04a652",loginLabel:"LOGIN",nameLabel:"Name",surnameLabel:"Surname",skipLabel:"Skip for now",chooseLabel:"Choose another ranking platform",contactEmail:"support@infomail.click",...p.platforms?.neon},
        bred:{enabled:true,title:"BRED RANK",subtitle:"Digital Ranking Platform",primaryColor:"#b51f35",loginLabel:"Login",loginPlaceholder:"Enter login",continueLabel:"CONTINUE",pinPrompt:"Please enter your PIN",...p.platforms?.bred},
      });
      setSignedIn(true);
    } catch(e) { setError(e instanceof Error ? e.message : "Unable to load the admin dashboard."); }
    finally { setBusy(false);setLoading(false); }
  },[request]);  async function savePlatform(key:"neon"|"bred") {
    if(!platforms)return;
    setSavingPlatform(key);setError("");
    try {
      const result=await request(`/api/admin/platform-config/${key}`,{method:"PUT",body:JSON.stringify(platforms[key])});
      setPlatforms(current=>current?{...current,[key]:result.config}:current);
    } catch(e) { setError(e instanceof Error?e.message:"Unable to save platform settings."); }
    finally { setSavingPlatform(""); }
  }

  function updatePlatform(key:"neon"|"bred",field:keyof PlatformConfig,value:string|boolean) {
    setPlatforms(current=>current?{...current,[key]:{...current[key],[field]:value}}:current);
  }

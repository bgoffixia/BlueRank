import React from "react";
export function RichText({text=""}:{text?:string}){
 const parts=text.split(/(\*\*[^*\n]+\*\*|__[^_\n]+__|\[\[[^\]\n]+\]\]|\[[^\]\n]+\]\(https?:\/\/[^\s)]+\))/g);
 return <>{parts.map((p,i)=>{if(p.startsWith("**")||p.startsWith("__"))return <strong key={i}>{p.slice(2,-2)}</strong>;if(p.startsWith("[["))return <u key={i}>{p.slice(2,-2)}</u>;const m=p.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);if(m)return <a key={i} href={m[2]} target="_blank" rel="noopener noreferrer" style={{textDecoration:"underline"}}>{m[1]}</a>;return p;})}</>;
}
export const richHelp="Formatting: **bold**, __bold__, [[underline]], [link text](https://example.com). New lines are preserved. HTML is displayed as text.";

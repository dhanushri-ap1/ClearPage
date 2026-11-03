"use client";
import { ReactNode } from "react";
import { Check, X } from "lucide-react";

export function Button({ children, onClick, variant="primary", type="button", disabled=false }: {children:ReactNode; onClick?:()=>void; variant?:"primary"|"secondary"|"soft"; type?:"button"|"submit"; disabled?:boolean}) {
  return <button type={type} disabled={disabled} onClick={onClick} className={`btn ${variant==="primary"?"btn-primary":variant==="soft"?"btn-soft":"btn-secondary"} disabled:opacity-50`}>{children}</button>;
}
export function SectionTitle({eyebrow,title,description,action}:{eyebrow?:string;title:string;description?:string;action?:ReactNode}) {
  return <div className="flex flex-wrap items-end justify-between gap-4 mb-7"><div>{eyebrow&&<div className="eyebrow mb-2">{eyebrow}</div>}<h1 className="page-title">{title}</h1>{description&&<p className="muted mt-2 text-sm">{description}</p>}</div>{action}</div>;
}
export function Progress({value}:{value:number}) { return <div className="progress-track"><div className="progress-fill" style={{width:`${Math.max(0,Math.min(100,value))}%`}}/></div>; }
export function Status({children,tone="green"}:{children:ReactNode;tone?:"green"|"yellow"|"grey"|"red"}) { return <span className={`pill ${tone==="green"?"pill-green":tone==="yellow"?"pill-yellow":""}`}>{children}</span>; }
export function Toast({message,onClose}:{message:string;onClose:()=>void}) { if(!message)return null; return <div role="status" className="toast flex items-center gap-3">{message}<button aria-label="Dismiss notification" onClick={onClose}><X size={15}/></button></div>; }
export function CheckItem({children,done,onChange}:{children:ReactNode;done:boolean;onChange:()=>void}) { return <label className="flex items-center gap-3 text-sm cursor-pointer"><input type="checkbox" checked={done} onChange={onChange} className="accent-[#234B3A] w-4 h-4"/><span className={done?"line-through text-gray-400":""}>{children}</span>{done&&<Check size={14} className="ml-auto text-green-700"/>}</label>; }

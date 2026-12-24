"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { getAnonId } from "@/lib/anon";

interface Item { id:number; title:string; category:string; created_at:string;
  want_count:number; done_count:number; my_want:boolean; my_done:boolean; mine:boolean; }
const CATS = ["体験","観光","挑戦","季節","朝活","スピリチュアル","アウトドア","インドア","オンライン","飲み会","スイーツ","推し活","習い事","その他"];

export default function YaritaiPage() {
  const [items,setItems]=useState<Item[]>([]);
  const [title,setTitle]=useState(""); const [cat,setCat]=useState("その他");
  const [sort,setSort]=useState<"popular"|"newest">("popular");
  const [filter,setFilter]=useState("すべて"); const [q,setQ]=useState("");
  const [msg,setMsg]=useState("");
  const load=useCallback(async()=>{
    const {data}=await getSupabase().rpc("yaritai_list",{p_anon_id:getAnonId()});
    setItems((data??[]) as Item[]);
  },[]);
  useEffect(()=>{load();},[load]);
  const dupes=useMemo(()=>{const t=title.trim(); if(t.length<2) return [];
    return items.filter(i=>i.title.includes(t)||t.includes(i.title)).slice(0,5);},[title,items]);
  const shown=useMemo(()=>{
    let xs=items.filter(i=>(filter==="すべて"||i.category===filter)&&(!q||i.title.includes(q)));
    xs=[...xs].sort((a,b)=>sort==="newest"?+new Date(b.created_at)-+new Date(a.created_at)
      :(b.want_count+b.done_count)-(a.want_count+a.done_count));
    return xs;},[items,filter,q,sort]);
  async function add(){
    if(!title.trim())return;
    const {error}=await getSupabase().rpc("yaritai_add",{p_title:title.trim(),p_category:cat,p_anon_id:getAnonId()});
    if(error){setMsg("追加できませんでした");return;}
    setTitle("");setMsg("追加しました！");load();
  }
  async function react(id:number,kind:string){
    await getSupabase().rpc("yaritai_react",{p_item_id:id,p_kind:kind,p_anon_id:getAnonId()});load();
  }
  async function report(id:number){
    if(!confirm("この項目を通報しますか？"))return;
    await getSupabase().rpc("yaritai_report",{p_item_id:id,p_anon_id:getAnonId()});
    setMsg("通報しました");load();
  }
  async function del(id:number){
    if(!confirm("自分の項目を削除しますか？"))return;
    await getSupabase().rpc("yaritai_delete_mine",{p_item_id:id,p_anon_id:getAnonId()});load();
  }
  return (<div>
    <h1>やりたいことリスト</h1>
    <p className="note">みんなの「やりたいこと」を集める場所。登録なしで追加・反応できます。</p>
    <div className="card">
      <input value={title} onChange={e=>setTitle(e.target.value)} maxLength={100}
        placeholder="やりたいことを書く（例：富士山に登る）" style={{width:"100%",padding:10}} />
      {dupes.length>0&&<div className="note">似た項目があります：{dupes.map(d=>`「${d.title}」`).join(" ")}</div>}
      <div style={{display:"flex",gap:6,flexWrap:"wrap",marginTop:10}}>
        {CATS.map(c=><button key={c} type="button" className={cat===c?"chip selected":"chip"}
          onClick={()=>setCat(c)}>{c}</button>)}
      </div>
      <div style={{marginTop:10}}>
        <button onClick={add}>追加する</button>
      </div>
      {msg&&<p className="note">{msg}</p>}
    </div>
    <div style={{display:"flex",gap:6,flexWrap:"wrap",margin:"16px 0 8px"}}>
      {["すべて",...CATS].map(c=><button key={c} type="button"
        className={filter===c?"chip selected":"chip"} onClick={()=>setFilter(c)}>
        {c}{c==="すべて"?` ${items.length}`:` ${items.filter(i=>i.category===c).length}`}</button>)}
    </div>
    <div style={{display:"flex",gap:8,flexWrap:"wrap",margin:"8px 0 12px"}}>
      <button onClick={()=>setSort("popular")} disabled={sort==="popular"}>人気順</button>
      <button onClick={()=>setSort("newest")} disabled={sort==="newest"}>新着順</button>
      <input value={q} onChange={e=>setQ(e.target.value)} placeholder="検索" />
    </div>
    {shown.length===0?<p>まだ項目がありません。最初の一つを追加してみよう。</p>:
      shown.map(i=>(<div key={i.id} className="card">
        <div><strong>{i.title}</strong> <span className="badge">{i.category}</span></div>
        <div style={{display:"flex",gap:8,marginTop:8,flexWrap:"wrap"}}>
          <button onClick={()=>react(i.id,"want")}>{i.my_want?"✓ ":""}やりたい！ {i.want_count}</button>
          <button onClick={()=>react(i.id,"done")}>{i.my_done?"✓ ":""}やった！ {i.done_count}</button>
          {i.mine?<button onClick={()=>del(i.id)}>削除</button>
                :<button onClick={()=>report(i.id)}>通報</button>}
        </div>
      </div>))}
  </div>);
}

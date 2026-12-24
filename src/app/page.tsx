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
  const [req,setReq]=useState(""); const [reqMsg,setReqMsg]=useState("");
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
  async function sendRequest(){
    if(!req.trim())return;
    const {error}=await getSupabase().rpc("yaritai_request_add",
      {p_body:req.trim(),p_anon_id:getAnonId()});
    if(error){setReqMsg("送信できませんでした。少し時間をおいて試してください");return;}
    setReq("");setReqMsg("リクエストを送りました。ありがとう！");
  }
  async function del(id:number){
    if(!confirm("自分の項目を削除しますか？"))return;
    await getSupabase().rpc("yaritai_delete_mine",{p_item_id:id,p_anon_id:getAnonId()});load();
  }
  return (<div>
    <h1>やりたいことリスト</h1>
    <p className="note">みんなの「やりたいこと」を集める場所。登録なしで追加できます。</p>

    <div className="card">
      <h2>やりたいことを追加</h2>
      <p className="label">1. やりたいことを書く</p>
      <input value={title} onChange={e=>setTitle(e.target.value)} maxLength={100}
        placeholder="例：富士山に登る" style={{width:"100%",padding:12,fontSize:16}} />
      {dupes.length>0&&<p className="note">似た項目があります：{dupes.map(d=>`「${d.title}」`).join(" ")}</p>}
      <p className="label">2. ジャンルを選ぶ</p>
      <div className="chips">
        {CATS.map(c=><button key={c} type="button" className={cat===c?"chip selected":"chip"}
          onClick={()=>setCat(c)}>{c}</button>)}
      </div>
      <button className="primary" onClick={add} disabled={!title.trim()}>追加する</button>
      {msg&&<p className="note">{msg}</p>}
    </div>

    <h2 style={{marginTop:32}}>みんなのやりたいこと（{items.length}件）</h2>
    <p className="label">ジャンルで絞り込む</p>
    <div className="chips">
      {["すべて",...CATS].map(c=><button key={c} type="button"
        className={filter===c?"chip selected":"chip"} onClick={()=>setFilter(c)}>
        {c} {c==="すべて"?items.length:items.filter(i=>i.category===c).length}</button>)}
    </div>
    <div style={{display:"flex",gap:8,flexWrap:"wrap",margin:"12px 0",alignItems:"center"}}>
      <button className={sort==="popular"?"chip selected":"chip"} onClick={()=>setSort("popular")}>人気順</button>
      <button className={sort==="newest"?"chip selected":"chip"} onClick={()=>setSort("newest")}>新着順</button>
      <input value={q} onChange={e=>setQ(e.target.value)} placeholder="ことばで検索" style={{flex:1,minWidth:140}} />
    </div>
    {shown.length===0?<p className="note">{items.length===0
      ?"まだ何もありません。上のフォームから最初の一つを追加してみよう。"
      :"この条件の項目はありません。"}</p>:
      shown.map(i=>(<div key={i.id} className="card">
        <div style={{fontSize:17}}><strong>{i.title}</strong><span className="badge">{i.category}</span></div>
        <div style={{display:"flex",gap:8,marginTop:10,flexWrap:"wrap",alignItems:"center"}}>
          <button className={i.my_want?"chip selected":"chip"} onClick={()=>react(i.id,"want")}>
            {i.my_want?"✓ ":""}やりたい！ {i.want_count}</button>
          <button className={i.my_done?"chip selected":"chip"} onClick={()=>react(i.id,"done")}>
            {i.my_done?"✓ ":""}やった！ {i.done_count}</button>
          <span style={{flex:1}} />
          {i.mine?<button className="small" onClick={()=>del(i.id)}>削除</button>
                :<button className="small" onClick={()=>report(i.id)}>通報</button>}
        </div>
      </div>))}

    <div className="card" style={{marginTop:32}}>
      <h2>リクエスト欄</h2>
      <p className="note">ジャンルの追加、機能の要望、直してほしいところなど。管理者だけが見ます。</p>
      <textarea value={req} onChange={e=>setReq(e.target.value)} maxLength={500} rows={3}
        placeholder="例：ジャンルに「グルメ」を追加してほしい"
        style={{width:"100%",padding:12,fontSize:16,border:"1px solid #ccc",borderRadius:8}} />
      <button className="primary" onClick={sendRequest} disabled={!req.trim()}>リクエストを送る</button>
      {reqMsg&&<p className="note">{reqMsg}</p>}
    </div>
  </div>);
}

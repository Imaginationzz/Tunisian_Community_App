"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState,useEffect } from "react";
import { boards,categories,fields,offerService,text,type Board } from "@/lib/boards";
import type { Locale } from "@/lib/i18n/config";
import type { Post } from "@/lib/board-data";
import { savePost } from "@/lib/board-actions";
import s from "./board.module.css";
import dynamic from "next/dynamic";
const PinPicker=dynamic(()=>import("@/components/CommunityMap").then(m=>m.PinPicker),{ssr:false});

export default function PostForm({lang,board,post,admin,uploads}:{lang:Locale;board:Board;post?:Post;admin:boolean;uploads:boolean}) {
  const t=text(lang), spec=boards[board], path="/"+lang+"/community/"+board;
  const router=useRouter();
  const [photos,setPhotos]=useState(post?.photos||[]);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [time,setTime]=useState("");
  useEffect(()=>{
    if(post?.expiresAt) {
      const d=new Date(post.expiresAt);
      setTime(new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,16));
    }
  },[post]);
  async function upload(files:File[]) {
    setBusy(true);
    setError("");
    try {
      if(files.length+photos.length>5||files.some(f=>f.size>4194304)) throw Error();
      for(const file of files) {
        const data=new FormData();
        data.set("file",file);
        const res=await fetch("/api/upload",{method:"POST",body:data});
        if(!res.ok) throw Error();
        const {url}=await res.json();
        setPhotos(prev=>[...prev,url]);
      }
    } catch {setError(t("Upload failed. Use up to five images, 4 MB each.","تعذر الرفع. أقصى حد خمس صور، ٤ ميغابايت للصورة.","Échec du transfert. Maximum 5 images de 4 Mo."));}
    finally {setBusy(false);}
  }
  return <div className={"container page-section "+s.narrow}>
    <Link href={path}>{spec.name[lang]}</Link>
    <h1>{post?t("Edit post","تعديل المنشور","Modifier"):board==="services"?offerService[lang]:t("New post","منشور جديد","Nouvelle publication")}</h1>
    <form className={s.card} onSubmit={async e=>{
      e.preventDefault();
      if(busy) return;
      const data=new FormData(e.currentTarget);
      setBusy(true);
      setError("");
      try {
        if(time) data.set("departure",new Date(time).toISOString());
        const id=await savePost(data);
        if(!id) throw Error();
        router.push(path+"/"+id);
        router.refresh();
      } catch {
        setError(t("Could not save. Check required fields and future departure times.","تعذر الحفظ. تحقق من الحقول ووقت المغادرة.","Échec. Vérifiez les champs et la date de départ."));
        setBusy(false);
      }
    }}>
      {!admin&&<p>{t("New and edited posts need admin approval.","تخضع المنشورات الجديدة والمعدلة لمراجعة الإدارة.","Les publications nouvelles ou modifiées sont soumises à approbation.")}</p>}
      <input type="hidden" name="board" value={board}/>
      {(board==="businesses"||board==="services")&&<PinPicker lang={lang} value={post?.details.pin}/>}
      {post&&<input type="hidden" name="id" value={post.id}/>}
      <label>{t("Title","العنوان","Titre")} *<input required minLength={3} maxLength={120} name="title" defaultValue={post?.title}/></label>
      <label>{t("Type","النوع","Type")} *<select name="category" defaultValue={post?.category}>{spec.types.map(k=><option key={k} value={k}>{categories[k][lang]}</option>)}</select></label>
      {board!=="discussions"&&<label>{board==="services"?t("Area served","منطقة تقديم الخدمة","Secteur desservi"):spec.fields.includes("departure")?t("From","من","Origine"):t("Location or neighbourhood","الموقع أو الحي","Lieu ou quartier")} *
        <input required name="location" maxLength={100} defaultValue={post?.location}/></label>}
      {board==="services"&&<p>{t("Members can message you privately. Only add a phone number if you want it shown publicly.","يمكن للأعضاء مراسلتك على الخاص. أضف رقم الهاتف فقط إذا أردت عرضه للجميع.","Les membres peuvent vous écrire en privé. Indiquez un numéro seulement si vous souhaitez le rendre public.")}</p>}
      {spec.fields.map(k=>{
        const props={name:k,required:spec.required.includes(k)}, value=post?.details[k];
        if(k==="comparison") return null;
        if(k==="freeEstimate") return <label className={s.check} key={k}><input name={k} type="checkbox" value="yes" defaultChecked={value==="yes"}/>{fields[k][lang]}</label>;
        if(k==="experience") return <label key={k}>{fields[k][lang]}<input name={k} type="number" min="0" max="99" step="1" defaultValue={value}/></label>;
        if(k==="whatsapp") return <label key={k}>{fields[k][lang]}<input name={k} type="tel" dir="ltr" pattern="[+]?[1-9][0-9]{7,14}" placeholder="+16135550123" defaultValue={value}/></label>;
        const price=k==="rent"||k==="cost";
        return <label key={k}>{board==="businesses" && k==="link"?t("Website URL","رابط الموقع الإلكتروني","Adresse du site web"):fields[k][lang]}{props.required?" *":""}
          {k==="intent"?<select {...props} defaultValue={value}>{["offer","request"].map(key=><option key={key} value={key}>{categories[key][lang]}</option>)}</select>:
          k==="departure"?<input {...props} type="datetime-local" value={time} onChange={e=>setTime(e.target.value)}/>:
          <input {...props} defaultValue={value} type={price||k==="seats"?"number":k==="date"?"date":k==="link"?"url":k==="phone"?"tel":"text"}
            min={price?0:k==="seats"?1:undefined} max={price?999999:k==="seats"?8:undefined} step={price?0.01:undefined} maxLength={k==="link"?500:180}/>}
        </label>;
      })}
      <label>{t("Description","التفاصيل","Description")} *<textarea name="description" rows={6} required minLength={10} maxLength={3000} defaultValue={post?.description}/></label>
      {(board==="housing"||board==="services")&&uploads&&<label>{t("Photos (5 max, 4 MB each)","خمس صور كحد أقصى، ٤ ميغابايت للصورة","Photos (5 max, 4 Mo chacune)")}
        <input type="file" multiple disabled={busy||photos.length>=5} accept="image/png,image/jpeg,image/webp" onChange={e=>{void upload(Array.from(e.target.files||[]));e.target.value="";}}/></label>}
      {photos.map((src,i)=><div key={src} className={s.row}><input type="hidden" name="photo" value={src}/><img width={100} alt="" src={src}/>
        <button type="button" disabled={busy} onClick={()=>setPhotos(photos.filter((_,j)=>i!==j))}>{t("Remove","إزالة","Retirer")}</button></div>)}
      {board==="services"&&photos.length>=2&&<label className={s.check}>
        <input type="checkbox" name="comparison" value="yes" defaultChecked={post?.details.comparison==="yes"}/>{fields.comparison[lang]}
      </label>}
      {error&&<p role="alert">{error}</p>}
      <button disabled={busy} className="btn btn-primary">{busy?"…":admin?t("Publish","نشر","Publier"):t("Submit for review","إرسال للمراجعة","Soumettre pour approbation")}</button>
    </form>
  </div>;
}

"use client";
import { useState, useRef } from "react";
import type { Locale } from "@/lib/i18n/config";
import styles from "./ListingDetail.module.css";

export function Gallery({ photos,title,locale }:{photos:string[];title:string;locale:Locale}) {
  const [index,setIndex]=useState(0);
  const start=useRef(0);
  return <div className={styles.gallery} onTouchStart={e=>{start.current=e.touches[0].clientX;}}
    onTouchEnd={e=>{
      const delta=(start.current-e.changedTouches[0].clientX)*(locale==="ar"?-1:1);
      if (Math.abs(delta)>45) setIndex(i=>(i+Math.sign(delta)+photos.length)%photos.length);
    }}>
    <img src={photos[index]} alt={title} className={styles.image}/>
    {photos.length>1 && <div>{photos.map((src,i)=><button type="button" key={i} aria-pressed={i===index}
      aria-label={`${title} ${i+1}/${photos.length}`} onClick={()=>setIndex(i)}><img alt="" src={src}/></button>)}</div>}
  </div>;
}

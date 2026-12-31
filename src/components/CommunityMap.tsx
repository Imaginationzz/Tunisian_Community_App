"use client";
import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMap } from "leaflet";
import Link from "next/link";
import { boards, text } from "@/lib/boards";
import { distanceKm,parsePoint,type Point } from "@/lib/points";
import type { Locale } from "@/lib/i18n/config";
import "leaflet/dist/leaflet.css";
import s from "./CommunityMap.module.css";

type Place={id:string;board:string;title:string;location:string;point:Point|null};
const ottawa:Point=[45.4215,-75.6972];

function Canvas({places,center,onPick,onSelect,label}:{places:Place[];center:Point|null;
  onPick?:(point:Point)=>void;onSelect?:(place:Place)=>void;label:string}) {
  const host=useRef<HTMLDivElement>(null);
  const [map,setMap]=useState<LeafletMap>();
  useEffect(()=>{
    let disposed=false;
    let instance:LeafletMap|undefined;
    void import("leaflet").then(L=>{
      if(disposed || !host.current) return;
      instance=L.map(host.current,{scrollWheelZoom:false}).setView(ottawa,11);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{
        maxZoom:19, attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      }).addTo(instance);
      setMap(instance);
    });
    return ()=>{disposed=true;instance?.remove();};
  },[]);
  useEffect(()=>{
    if(!map) return;
    let active=true;
    const layer=import("leaflet").then(L=>{
      if(!active) return;
      const group=L.layerGroup().addTo(map);
      const points:Point[]=[];
      for(const place of places) {
        if(!place.point) continue;
        points.push(place.point);
        const node=document.createElement("bdi");
        node.textContent=place.title;
        L.circleMarker(place.point,{radius:10,color:"#fff",weight:2,fillOpacity:1,
          fillColor:place.board==="services"?"#10507f":"#bd4629"}).addTo(group)
          .bindTooltip(node).on("click",()=>onSelect?.(place));
      }
      if(center) map.setView(center,Math.max(map.getZoom(),14));
      else if(points.length && !onPick) map.fitBounds(points,{padding:[32,32],maxZoom:14});
      return group;
    });
    const pick=(e:import("leaflet").LeafletMouseEvent)=>onPick?.([+e.latlng.lat.toFixed(5),+e.latlng.lng.toFixed(5)]);
    if(onPick) map.on("click",pick);
    return ()=>{active=false;map.off("click",pick);void layer.then(g=>g?.remove());};
  },[map,places,center,onPick,onSelect]);
  return <div ref={host} dir="ltr" role="region" aria-label={label} className={s.map} data-picker={!!onPick}/>;
}

export function PinPicker({lang,value}:{lang:Locale;value?:string}) {
  const t=text(lang);
  const [pin,setPin]=useState(parsePoint(value));
  const title=t("Public map pin (optional)","موقع عام على الخريطة (اختياري)","Repère public (facultatif)");
  return <div className={s.picker}>
    <strong>{title}</strong>
    <p>{t("Tap the map to share a storefront or service area. Avoid private addresses.","حدّد موقع المتجر أو منطقة الخدمة. تجنّب العناوين الخاصة.","Indiquez votre boutique ou zone de service. Évitez les adresses privées.")}</p>
    <Canvas label={title} center={pin} onPick={setPin} places={pin?[{id:"",title,location:"",board:"",point:pin}]:[]}/>
    <input type="hidden" name="pin" value={pin?.join(",")??""}/>
    {pin&&<button className="btn btn-secondary btn-sm" type="button" onClick={()=>setPin(null)}>{t("Remove pin","إزالة الموقع","Retirer le repère")}</button>}
  </div>;
}

export function CommunityMap({lang,places}:{lang:Locale;places:Place[]}) {
  const t=text(lang);
  const [filter,setFilter]=useState("");
  const [query,setQuery]=useState("");
  const [selected,select]=useState<Place|null>(null);
  const [near,setNear]=useState<Point|null>(null);
  const [failed,fail]=useState(false);
  const visible=places.filter(p=>(!filter||p.board===filter)&&
    (p.title+" "+p.location).toLowerCase().includes(query.trim().toLowerCase()));
  if(near) visible.sort((a,b)=>(a.point?distanceKm(a.point,near):Infinity)-(b.point?distanceKm(b.point,near):Infinity));
  const focus=selected&&visible.includes(selected)?selected:null;
  const name=(p:Place)=>boards[p.board==="services"?"services":"businesses"].name[lang];
  const href=(p:Place)=>`/${lang}/community/${p.board}/${encodeURIComponent(p.id)}`;
  const search=t("Name or neighbourhood","الاسم أو الحي","Nom ou quartier");
  return <>
    <div className={s.filters}>
      <input type="search" value={query} aria-label={search} placeholder={search} onChange={e=>{select(null);setQuery(e.target.value)}}/>
      {(["","businesses","services"] as const).map(k=><button key={k} className={"btn btn-sm "+(filter===k?"btn-primary":"btn-secondary")}
        aria-pressed={filter===k} onClick={()=>{select(null);setFilter(k)}}>{k?boards[k].name[lang]:t("All","الكل","Tout")}</button>)}
      <button className="btn btn-secondary btn-sm" aria-pressed={!!near} onClick={()=>{
        select(null);fail(false);
        if(near) return setNear(null);
        if(!navigator.geolocation) return fail(true);
        navigator.geolocation.getCurrentPosition(p=>setNear([p.coords.latitude,p.coords.longitude]),()=>fail(true),{timeout:10000});
      }}>{near?t("Reset location","إلغاء الموقع","Réinitialiser"):t("Near me","بالقرب مني","À proximité")}</button>
    </div>
    {failed&&<p role="status">{t("Location unavailable. Search by area.","تعذّر تحديد موقعك. ابحث بالحي.","Position indisponible. Cherchez par quartier.")}</p>}
    <div className={s.layout}>
      <div>
        <Canvas label={t("Community map","خريطة الجالية","Carte locale")} places={visible} center={focus?.point??near} onSelect={select}/>
        {focus&&<Link className={s.focus} href={href(focus)}><bdi>{focus.title}</bdi> · {t("View details","عرض التفاصيل","Voir la fiche")} ↗</Link>}
        <p>{t("Only places with public pins appear on the map.","تظهر على الخريطة المواقع المحددة علنًا فقط.","Seuls les repères publics apparaissent sur la carte.")}</p>
      </div>
      <div className={s.results}>
        <strong>{visible.length} · {t("Results","نتائج","Résultats")}</strong>
        {visible.map(p=><article key={p.id} data-selected={p===focus}>
          <small data-board={p.board}>{name(p)} {near&&p.point&&" · "+distanceKm(near,p.point).toFixed(1)+" km"}</small>
          <Link dir="auto" href={href(p)}>{p.title}</Link>
          <span dir="auto">{p.location}</span>
          {p.point&&<button onClick={()=>select(p)}>{t("Locate on map","عرض على الخريطة","Situer sur la carte")}</button>}
        </article>)}
      </div>
    </div>
  </>;
}

export type Point = [number,number];
export function parsePoint(raw?:string|null):Point|null {
  if(!raw || !/^-?\d{1,3}(?:\.\d{1,7})?,-?\d{1,3}(?:\.\d{1,7})?$/.test(raw)) return null;
  const [lat,lng]=raw.split(",").map(Number);
  return Math.abs(lat)<=85 && Math.abs(lng)<=180 ? [lat,lng] : null;
}
export function distanceKm(a:Point,b:Point) {
  const rad=Math.PI/180;
  const h=Math.sin((b[0]-a[0])*rad/2)**2+Math.cos(a[0]*rad)*Math.cos(b[0]*rad)*Math.sin((b[1]-a[1])*rad/2)**2;
  return 12742*Math.asin(Math.sqrt(Math.min(1,h)));
}

import test from "node:test";
import assert from "node:assert/strict";
import { boards,boardKeys,categories,isBoard,isActiveBoard } from "./boards";
import { parsePost } from "./board-validation";

function parse(values:Record<string,string>,photos:string[]=[]){
  const data=new FormData();
  for(const [k,v] of Object.entries({title:"Hello Ottawa",description:"Community post",location:"Ottawa",...values})) data.set(k,v);
  for(const src of photos) data.append("photo",src);
  return parsePost(data,"alice",new Date("2030-01-01T00:00:00Z"));
}

test("only businesses and services can share valid map pins",()=>{
  const pin="45.4215,-75.6972";
  for(const board of ["services","businesses"] as const){
    const category=boards[board].types[0];
    assert.equal(parse({board,category,pin})?.details.pin,pin);
    assert.equal(parse({board,category,pin:"500,200"}),null);
  }
  assert.equal(parse({board:"jobs",category:"full",employer:"Local",pin})?.details.pin,undefined);
});

test("retired boards keep existing post links but reject new submissions",()=>{
  for(const board of ["volunteering","students","travel"] as const){
    assert.ok(isBoard(board));
    assert.equal(isActiveBoard(board),false);
    assert.equal(parse({board,category:boards[board].types[0],destination:"Tunis",departure:"2030-02-01T12:00:00Z"}),null);
  }
});

test("Each board accepts its own categories and ignores client-controlled approval",()=>{
  for(const board of boardKeys) {
    for(const category of boards[board].types){
      assert.ok(categories[category]);
      const post=parse({board,category,status:"approved",intent:"request",rent:"800",date:"2030-03-01",
        employer:"Employer",destination:"Montreal",departure:"2030-02-01T12:00:00Z",seats:"2",cost:"0"});
      assert.ok(post,board);
      assert.ok(!("status" in post));
    }
    assert.equal(parse({board,category:"unknown"}),null);
  }
});

test("Rides require a future departure, valid seats and contribution",()=>{
  const ride={board:"rides",category:"offer",destination:"Toronto",departure:"2030-01-01T01:00:00Z",seats:"1",cost:"12.50"};
  assert.equal(parse(ride)?.expiresAt?.toISOString(),"2030-01-01T01:00:00.000Z");
  for(const invalid of [{seats:"0"},{seats:"9"},{cost:"-1"},{departure:"2030-01-01T00:00:00Z"}]) assert.equal(parse({...ride,...invalid}),null);
});

test("Housing requires valid rent, dates and up to five photos under the owner's path",()=>{
  const room={board:"housing",category:"room",intent:"offer",date:"2030-01-01",rent:"950"};
  const src="https://example.public.blob.vercel-storage.com/listings/alice/room.jpg";
  assert.ok(parse(room,[src]));
  assert.equal(parse(room,[src.replace("alice","bob")]),null);
  assert.equal(parse(room,Array(6).fill(src)),null);
  assert.equal(parse({...room,date:"2030-02-30"}),null);
  assert.equal(parse({...room,rent:"-100"}),null);
});

test("Only web links can be published",()=>{
  const job={board:"jobs",category:"full",employer:"Example"};
  assert.equal(parse({...job,link:"javascript:alert(1)"}),null);
  assert.ok(parse({...job,link:"https://example.com/apply"}));
});

test("Service offers allow private contact and only the provider's own work photos",()=>{
  const photo="https://example.public.blob.vercel-storage.com/listings/alice/work.jpg";
  for(const category of ["painter","carpenter","mechanic"]) {
    const offer={board:"services",category,rate:"45 CAD/hour",availability:"Weekends"};
    const post=parse(offer,[photo]);
    assert.ok(post);
    assert.deepEqual(post.details,{rate:offer.rate,availability:offer.availability});
    assert.deepEqual(post.photos,[photo]);
    assert.equal(parse({...offer,location:""}),null);
    assert.equal(parse(offer,[photo.replace("alice","bob")]),null);
    assert.equal(parse(offer,Array(6).fill(photo)),null);
    assert.equal(parse({...offer,link:"javascript:alert(1)"}),null);
    assert.equal(parse({...offer,board:"jobs",employer:"Shop"}),null);
  }
});

test("Professional profile validates experience, contact and comparison photos",()=>{
  const offer={board:"services",category:"painter",businessName:"Ottawa Paint",experience:"12",
    languages:"French, Arabic",whatsapp:"+16135550123",freeEstimate:"yes",comparison:"yes"};
  const base="https://example.public.blob.vercel-storage.com/listings/alice/";
  const photos=[base+"before.jpg",base+"after.jpg"];
  const result=parse(offer,photos);
  assert.equal(result?.details.businessName,offer.businessName);
  assert.equal(result?.details.whatsapp,offer.whatsapp);
  assert.equal(result?.details.comparison,"yes");
  assert.equal(parse(offer,[photos[0]]),null);
  assert.equal(parse(offer,[photos[0],photos[0]]),null);
  for(const invalid of [{experience:"-1"},{experience:"1.5"},{whatsapp:"no"},{freeEstimate:"false"}]){
    assert.equal(parse({...offer,...invalid},photos),null);
  }
});

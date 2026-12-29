import test from "node:test";
import assert from "node:assert/strict";
import { reviewStatement } from "./review-statement";

function request(action:string,extra:Record<string,string>={}) {
  const data=new FormData();
  for(const [k,v] of Object.entries({id:"service",action,rating:"4",body:"Great work",...extra})) data.set(k,v);
  return data;
}

test("Review inputs require a member, whole stars and a written review",()=>{
  assert.equal(reviewStatement("",false,request("review")),null);
  for(const rating of ["0","-1","3.5","6","NaN"]) assert.equal(reviewStatement("a",false,request("review",{rating})),null);
  for(const body of ["   ","a".repeat(1201)]) assert.equal(reviewStatement("a",false,request("review",{body})),null);
  assert.ok(reviewStatement("a",false,request("review")));
  assert.equal(reviewStatement("a",false,request("report",{reason:"other"})),null);
});

test("Submitted admin fields never authorize moderation or verification",()=>{
  for(const action of ["verify","revoke","hide","restore","dismiss"]){
    const form=request(action,{admin:"true",role:"admin"});
    assert.equal(reviewStatement("member",false,form),null);
    assert.ok(reviewStatement("admin",true,form));
  }
});

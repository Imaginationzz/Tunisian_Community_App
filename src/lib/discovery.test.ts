import assert from "node:assert/strict";
import test from "node:test";
import { PgDialect } from "drizzle-orm/pg-core";
import { publicSearch } from "./search";
import { defaults, isTopic, topicPath, topics } from "./topics";
import { publicationQuery } from "./publication-query";
import { conversationQuery } from "./conversations";
import { distanceKm, parsePoint } from "./points";

const dialect=new PgDialect();
test("public search treats wildcards as text and excludes hidden and expired posts",()=>{
  const {sql,params}=dialect.sqlToQuery(publicSearch("50%_!","services",2));
  assert.ok(params.includes("%50!%!_!!%"));
  assert.ok(!sql.includes("50%"));
  assert.match(sql,/NOT hidden/);
  assert.match(sql,/expires_at>now/);
  assert.ok(params.includes("services"));
});
test("publication subscriptions preserve existing defaults before migration",()=>{
  assert.deepEqual(defaults,["events","giveaways"]);
  for(const key of topics) {
    assert.equal(!!publicationQuery(key,"id",false),defaults.includes(key));
    const statement=publicationQuery(key,"id",true)!;
    assert.match(dialect.sqlToQuery(statement).sql,/ANY\(pref.topics\)/);
  }
  assert.equal(isTopic("travel"),false);
  assert.equal(topicPath("businesses"),"community/businesses");
});
test("live changes use the same membership checks as private conversations",()=>{
  assert.throws(()=>conversationQuery("",1,"","","",true));
  const query=dialect.sqlToQuery(conversationQuery("viewer",1,"community","post","member",true));
  assert.match(query.sql,/participant_id IS NOT NULL/);
  assert.match(query.sql,/SELECT id FROM visible/);
  assert.ok(query.params.includes("viewer"));
  assert.ok(query.params.includes("member"));
});
test("map distances and coordinate validation",()=>{
  assert.equal(distanceKm([45,-75],[45,-75]),0);
  assert.equal(Math.round(distanceKm([45,-75],[46,-75])),111);
  for(const value of ["NaN,1","-91,4","0,181","1,2,3",""]) assert.equal(parsePoint(value),null);
});

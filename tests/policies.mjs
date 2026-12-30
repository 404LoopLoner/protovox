import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
const p = new PGlite();
await p.exec(
  "create role authenticated;create role anon;create schema auth;create schema storage;create table auth.users(id uuid primary key,email text);create function auth.uid() returns uuid language sql as $$select current_setting('app.id',true)::uuid$$;create table storage.buckets(id text,name text,public boolean,file_size_limit int,allowed_mime_types text[]);create table storage.objects(bucket_id text);grant usage on schema auth to authenticated;",
);
for (let f of ["001_core", "002_listings"])
  await p.exec(fs.readFileSync("supabase/migrations/" + f + ".sql", "utf8"));
const id = (n) => "aaaaaaaa-aaaa-aaaa-aaaa-00000000000" + n;
await p.exec(
  `insert into auth.users values ('${id(1)}','a'),('${id(2)}','b'),('${id(3)}','c');insert into staff values ('${id(3)}');set role authenticated;set app.id='${id(1)}';insert into requests(kind,subject,brief) values ('idea','robot','robot project');`,
);
async function check(sql, n) {
  if ((await p.query(sql)).rows.length !== n) throw Error(sql);
}
await check("update requests set status='Accepted' returning *", 0);
await check("select * from profiles", 1);
await p.exec(`set app.id='${id(2)}'`);
await check("select * from requests", 0);
await p.exec(`set app.id='${id(3)}'`);
await check("update requests set status='Accepted' returning *", 1);
await check("select * from listings", 11);
console.log("PASS");
await p.close();

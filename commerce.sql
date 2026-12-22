begin;
drop policy if exists "Public can submit ProtoVox requests" on public.proto_requests;
create policy pv_intake on public.proto_requests for insert to anon,authenticated with check(status='new' and length(subject)<=180 and length(sender_name)<=120 and length(email)<=180 and length(payload::text)<=32000);

alter table public.proto_requests add column if not exists student uuid default auth.uid();
create policy student_history on public.proto_requests for select to authenticated using(student=auth.uid());
create function public.bind_student() returns trigger language plpgsql as $$begin new.student:=auth.uid();new.status:='new';return new;end$$;
create trigger pv_identity before insert on public.proto_requests for each row execute function public.bind_student();
create table public.pv_products(slug text primary key, price int not null check(price between 1 and 100000),stock int default 0 check(stock>=0) not null);
create table public.pv_zones(pin text primary key check(pin~'^[1-9][0-9]{5}$'),fee int not null check(fee between 0 and 9999));
create table public.pv_content(id uuid primary key default gen_random_uuid(),kind text check(kind in ('Challenge','Internship','Workshop','Research','Announcement','Demonstration','Policy')),title text not null,body text not null,link text default '');
create table public.pv_work(id uuid primary key default gen_random_uuid(),student uuid default auth.uid() references auth.users not null,title text not null check(length(title) between 1 and 120),notes text check(length(notes)<=3000),progress int check(progress between 0 and 100),link text);
create table public.pv_orders(id uuid primary key default gen_random_uuid(),student uuid references auth.users not null,created timestamptz default now(),items jsonb not null,delivery jsonb not null,shipping int not null,total int not null,stage text default 'Pending' check(stage in ('Pending','Confirmed','Dispatched','Delivered','Cancelled')),tracking text default '',gateway text unique,payment text unique);
create table public.pv_reviews(student uuid default auth.uid() references auth.users,slug text references public.pv_products,rating int not null check(rating between 1 and 5),body text not null check(length(body) between 2 and 600),approved boolean default false,primary key(student,slug));
do $$declare t text;begin
foreach t in array array['pv_products','pv_zones','pv_content','pv_work','pv_orders','pv_reviews'] loop
execute format('alter table public.%I enable row level security',t);
execute format('revoke all on public.%I from anon,authenticated',t);
execute format('grant all on public.%I to service_role',t);
execute format('grant select on public.%I to authenticated',t);
if t in ('pv_products','pv_zones','pv_content') then
execute format('grant select on public.%I to anon',t);
execute format('create policy published on public.%I for select using(true)',t);
execute format('grant insert,update,delete on public.%I to authenticated',t);
execute format('create policy managers on public.%I to authenticated using(public.is_proto_founder()) with check(public.is_proto_founder())',t);
end if;end loop;end$$;
grant insert,update,delete on public.pv_work to authenticated;
create policy mine on public.pv_work to authenticated using(student=auth.uid()) with check(student=auth.uid());
create policy history on public.pv_orders for select to authenticated using(student=auth.uid() or public.is_proto_founder());
grant insert(slug,body,rating),update(approved) on public.pv_reviews to authenticated;
create policy review_write on public.pv_reviews for insert to authenticated with check(student=auth.uid() and approved=false and exists(select from public.pv_orders o where o.student=auth.uid() and stage='Delivered' and items ? slug));
create policy review_read on public.pv_reviews for select to authenticated using(student=auth.uid() or public.is_proto_founder());
create policy moderation on public.pv_reviews for update to authenticated using(public.is_proto_founder());
create view public.pv_public_reviews as select slug,rating,body from public.pv_reviews where approved;
grant select on public.pv_public_reviews to anon,authenticated;
create function public.pv_purchase(cart jsonb,contact jsonb) returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare k text;q int;n int;cost int:=0;fee int:=0;result uuid;physical boolean:=false;
begin
if auth.uid() is null or jsonb_typeof(cart) is distinct from 'object' or cart='{}' or length(contact::text)>1600 or coalesce(length(trim(contact->>'name')),0)<2 or coalesce(contact->>'email','') !~ '^.+@.+[.].+$' then raise exception 'Check order details';end if;
for k in select jsonb_object_keys(cart) order by 1 loop
q:=(cart->>k)::int;
if q is null or q not between 1 and 10 then raise exception 'Invalid quantity';end if;
update pv_products set stock=stock-q where slug=k and stock>=q returning price into n;
if not found then raise exception 'Stock unavailable for %. Contact ProtoVox.',k;end if;
cost:=cost+n*q;
physical:=physical or k not in ('neural-signal-classifier','ai-plant-health-assistant','campus-lost-and-found','voice-controlled-desktop-assistant');
end loop;
if physical then
select z.fee into fee from pv_zones z where pin=contact->>'pin';
if fee is null or coalesce(length(trim(contact->>'address')),0)<10 or coalesce(contact->>'phone','') !~ '^[0-9]{10}$' then raise exception 'Check address, phone and delivery PIN';end if;end if;
if (contact->>'expected')::int is distinct from cost+fee then raise exception 'Price changed. Refresh your cart.';end if;
insert into pv_orders(student,items,delivery,total,shipping) values(auth.uid(),cart,contact,cost+fee,fee) returning id into result;return result;end$$;
create function public.pv_stage(oid uuid,next_stage text,reference text) returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare o pv_orders;k text;begin
if public.is_proto_founder() is not true then raise exception 'Restricted';end if;
select * into strict o from pv_orders where id=oid for update;
if next_stage='Cancelled' and o.stage in ('Pending','Confirmed') and o.gateway is null and o.payment is null then
for k in select jsonb_object_keys(o.items) order by 1 loop update pv_products set stock=stock+(o.items->>k)::int where slug=k;end loop;
elsif (o.stage='Pending' and next_stage='Confirmed') or (o.stage='Confirmed' and next_stage='Dispatched' and o.payment is not null) or (o.stage='Dispatched' and next_stage='Delivered') then null;
else raise exception 'Invalid stage or payment pending';end if;
update pv_orders set stage=next_stage,tracking=left(reference,200) where id=oid;end$$;
revoke execute on function public.pv_stage(uuid,text,text),public.pv_purchase(jsonb,jsonb) from public,anon;
grant execute on function public.pv_stage(uuid,text,text),public.pv_purchase(jsonb,jsonb) to authenticated;

insert into pv_products(slug,price) values ('smart-disaster-monitoring',1499);
insert into pv_products(slug,price) values ('neural-signal-classifier',1899);
insert into pv_products(slug,price) values ('gesture-controlled-robot',2299);
insert into pv_products(slug,price) values ('solar-energy-tracker',1899);
insert into pv_products(slug,price) values ('ai-plant-health-assistant',1699);
insert into pv_products(slug,price) values ('smart-room-energy-saver',1499);
insert into pv_products(slug,price) values ('campus-lost-and-found',999);
insert into pv_products(slug,price) values ('iot-water-quality-monitor',2499);
insert into pv_products(slug,price) values ('voice-controlled-desktop-assistant',799);
commit;

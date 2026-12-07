-- Ids: each process takes a block of numbers, so two processes never
-- give out the same id.
create table id_counter (
  name text primary key,
  next bigint not null
);
insert into id_counter (name, next) values ('main', 1);

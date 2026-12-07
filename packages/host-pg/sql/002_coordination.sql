-- The run lease of a client for one purpose, and the invoice numbers
-- of every client. A lease is decided in one statement, so two
-- connections racing for one lease cannot both win.
create table run_leases (
  client text not null,
  purpose text not null,
  owner text not null,
  until_ms double precision not null,
  primary key (client, purpose)
);

create table invoice_numbers (
  issuer text not null,
  year integer not null,
  number integer not null check (number >= 1),
  client text not null,
  charge text not null,
  invoice json not null,
  primary key (issuer, year, number),
  unique (client, charge)
);

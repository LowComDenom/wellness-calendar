create table users (
    id serial primary key,
    username text unique not null,
    password_hash text not null
);

create table notes (
    id serial primary key,
    user_id int not null references users(id) on delete cascade,
    date date not null,
    title text,
    description text,
    type text not null,
    fields json not null check (json_typeof(fields) = 'array')
);

create index notes_user_id_date_idx on notes (user_id, date);
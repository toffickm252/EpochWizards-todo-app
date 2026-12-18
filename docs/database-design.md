# Database Design

## Users
Managed by Supabase Auth.

## Lists
- id
- user_id
- name

## Tasks
- id
- list_id
- title
- is_done

## Relationships
- A user can have many lists.
- A list can have many tasks.
- Each task belongs to one list.
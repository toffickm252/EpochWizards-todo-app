# Database Design

## Users
Managed by Firebase Authentication (each user has a unique `uid`).

## Lists (`lists` collection)
- `id` (Firestore document ID)
- `userId` (owner's Auth `uid`)
- `name` (string)

## Tasks (`tasks` collection)
- `id` (Firestore document ID)
- `userId` (owner's Auth `uid`)
- `listId` (parent list document ID)
- `title` (string)
- `isDone` (boolean)

## Relationships & Access Control
- A user can have many lists.
- A list can have many tasks.
- Each task belongs to one list.
- Firestore Security Rules restrict read/write access to documents where `userId == request.auth.uid`.

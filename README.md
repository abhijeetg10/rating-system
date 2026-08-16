# Rating System

This is my intern coding challenge project. It is a web application where users can submit ratings for registered stores.

## Features
- **System Administrator**: Can add new users, add new stores, and see a dashboard of total users, stores, and ratings.
- **Store Owner**: Can log in to see their store's average rating and the users who rated their store.
- **Normal User**: Can search for stores by name or address, and submit or update a rating (1 to 5) for individual stores.

## Tech Stack
- Frontend: ReactJs
- Backend: ExpressJs
- Database: MySQL

## How to run locally
1. Open MySQL Workbench and import the `Database.sql` file.
2. Make sure your MySQL username and password match what's in `backend/.env`.
3. Open a terminal in the `backend` folder and run `npm install` followed by `node app.js`.
4. Open another terminal in the `frontend` folder and run `npm install` followed by `npm run dev`.

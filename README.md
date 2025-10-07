## Ishlatish
```bash
1. npm install
2. cd .env
Bu yerdan postgres malumotlarini uziyzga moslang >>
3. databaseda table  yarating 
npm run setup-db
4.Server ishga tushurish
npm run dev
```
### Users
 `POST /api/users` - Create user
 `GET /api/users` - Get all users
 `GET /api/users/:id` - Get user by ID
 `PUT /api/users/:id` - Update user
 `DELETE /api/users/:id` - Delete user
 `POST /api/users/auth` - Authenticate user

### Posts
 `POST /api/posts` - Create post
 `GET /api/posts` - Get all posts
 `GET /api/posts/:id` - Get post by ID
 `GET /api/posts/slug/:slug` - Get post by slug
 `GET /api/posts/user/:userId` - Get posts by user
 `PUT /api/posts/:id` - Update post
 `DELETE /api/posts/:id` - Delete post
 `GET /api/posts/search?q=term` - Search posts

### Comments
 `POST /api/comments` - Create comment
 `GET /api/comments` - Get all comments
 `GET /api/comments/:id` - Get comment by ID
 `GET /api/comments/post/:postId` - Get comments by post
 `GET /api/comments/user/:userId` - Get comments by user
 `PUT /api/comments/:id` - Update comment
 `DELETE /api/comments/:id` - Delete comment
 `GET /api/comments/recent` - Get recent comments
 `GET /api/comments/post/:postId/count` - Get comment count
```



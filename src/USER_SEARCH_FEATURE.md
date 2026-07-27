# User Search & Discovery Feature

## 🎯 Overview

This feature adds comprehensive user search and discovery capabilities to Qwitter, enabling users to find and connect with other users on the platform. It includes:

- **User Search**: Search for users by username or display name
- **Trending Users**: Discover popular users sorted by follower count
- **User Profiles**: View detailed user profiles with statistics
- **Follow/Unfollow**: Connect with other users with real-time updates
- **Followers/Following Lists**: View and manage user connections

## ✨ Features

### 1. 🔍 User Search Page (`/search`)

**Search Functionality**:
- Real-time search input with instant feedback
- Search by username or display name
- Case-insensitive matching
- Prioritizes exact username matches
- Clear button to reset search

**Trending Users Section**:
- Displays when no search is active
- Shows up to 12 most popular users
- Sorted by follower count (descending)
- Helps users discover new accounts to follow

**User Cards**:
- Avatar with fallback to generated avatar
- Display name and username
- User bio (if available)
- Statistics: Qweets, Followers, Following
- Join date
- Follow/Unfollow button
- View Profile link

### 2. 👤 User Profile Page (`/user/:userId`)

**Profile Header**:
- Large user avatar (120px)
- Display name and username
- Bio/description
- Edit Profile button (for own profile)
- Follow/Unfollow button (for other profiles)

**User Statistics**:
- Total Qweets posted
- Followers count
- Following count
- Likes received

**Followers/Following Tabs**:
- Switch between followers and following lists
- Display user cards for each connection
- Empty states with helpful messages
- Real-time updates when following/unfollowing

**Edit Profile Dialog** (own profile only):
- Edit display name (50 character limit)
- Edit bio (160 character limit with counter)
- Save changes with confirmation

### 3. 👥 User Card Component

Reusable component for displaying user information:
- Avatar with hover effects
- User stats at a glance
- Follow/Unfollow button
- Quick profile view link
- Responsive design

## 🏗️ Architecture

### File Structure

```
src/
├── pages/
│   ├── PageUserSearch.vue      # User search and trending page
│   └── PageUserProfile.vue     # Detailed user profile page
├── components/
│   └── UserCard.vue            # Reusable user card component
├── router/
│   └── routes.js               # Updated with new routes
└── layouts/
    └── MainLayout.vue          # Updated with search navigation
```

### Data Flow

```
User Search Page
├── Search Input
│   └── performSearch()
│       ├── Query Firestore users collection
│       ├── Filter by username/displayName
│       └── Display results
│
├── Trending Users
│   └── loadTrendingUsers()
│       ├── Query users ordered by followerCount
│       ├── Limit to 12 results
│       └── Display in grid
│
└── User Cards
    ├── Display user info
    ├── Follow/Unfollow toggle
    └── Navigate to profile

User Profile Page
├── Load User Data
│   └── getDoc(users/{userId})
│
├── Load Followers
│   └── For each follower ID, fetch user data
│
├── Load Following
│   └── For each following ID, fetch user data
│
└── Follow/Unfollow
    ├── Update current user's following array
    └── Update target user's followers array
```

### Firestore Schema

**Users Collection**:
```javascript
{
  id: "uid",
  username: "john_doe",
  displayName: "John Doe",
  bio: "Software developer and coffee enthusiast",
  avatar: "https://...",
  followers: ["uid1", "uid2", ...],
  following: ["uid3", "uid4", ...],
  followerCount: 42,
  followingCount: 15,
  qweetCount: 128,
  likeCount: 342,
  createdAt: 1234567890,
  updatedAt: 1234567890
}
```

## 🚀 Usage

### Accessing User Search

1. Click "Find Users" in the left sidebar navigation
2. Or navigate directly to `/search`

### Searching for Users

1. Type a username or display name in the search box
2. Results update as you type
3. Click "View Profile" on any user card to see their full profile

### Viewing Trending Users

1. Visit the search page without entering a search query
2. Scroll through the trending users grid
3. Click "View Profile" to see more details

### Following Users

1. Click the "Follow" button on any user card
2. The button changes to "Following" when active
3. View followers/following lists on the user's profile page

### Editing Your Profile

1. Navigate to your own profile (click "View Profile" on your own user card)
2. Click "Edit Profile" button
3. Update your display name and bio
4. Click "Save" to confirm changes

## 🔐 Security Considerations

### Firestore Rules

The following rules should be implemented:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      // Anyone can read user profiles
      allow read: if true;
      
      // Only authenticated users can write to their own profile
      allow write: if request.auth.uid == userId;
      
      // Allow updating followers/following arrays
      allow update: if request.auth != null;
    }
  }
}
```

### Privacy

- User profiles are public by default
- Follower/following lists are visible to all users
- Users can only edit their own profile information

## 📊 Real-Time Updates

The feature uses Firestore's real-time listeners for:
- Follower count updates
- Following count updates
- Profile information changes
- Followers/following list changes

## 🎨 UI/UX Features

### Responsive Design
- Mobile-first approach
- Adapts to tablet and desktop screens
- Touch-friendly buttons and interactions

### Visual Feedback
- Loading spinners during data fetch
- Toast notifications for actions (follow/unfollow)
- Hover effects on user cards
- Disabled state for buttons during operations

### Empty States
- Helpful messages when no results found
- Encouraging messages for empty followers/following lists
- Clear call-to-action buttons

## 🔄 Integration with Existing Features

This feature integrates seamlessly with:
- **User Profiles**: Links to detailed profile pages
- **Bookmarks**: Users can bookmark qweets from followed users
- **Trending Hashtags**: Users can explore content from followed users
- **Qweet Feed**: Can be extended to show feed from followed users only

## 🚧 Future Enhancements

Potential improvements for future versions:

1. **Mutual Followers**: Show if users follow each other
2. **User Recommendations**: Suggest users to follow based on interests
3. **Follower Notifications**: Notify users when someone follows them
4. **Block/Mute Users**: Hide content from specific users
5. **User Verification**: Badge system for verified accounts
6. **Advanced Search**: Filter by join date, follower count, etc.
7. **Follower Feed**: Show qweets only from followed users
8. **User Statistics**: Analytics dashboard for user growth

## 🐛 Known Limitations

1. Search is case-insensitive but doesn't support partial matching
2. Trending users are sorted only by follower count
3. No pagination for large follower/following lists
4. Avatar generation uses external service (dicebear.com)

## 📝 Testing Checklist

- [ ] Search functionality works with various inputs
- [ ] Trending users load correctly
- [ ] User profiles display accurate information
- [ ] Follow/Unfollow buttons work correctly
- [ ] Followers/Following lists update in real-time
- [ ] Profile editing works for own profile
- [ ] Navigation between pages works smoothly
- [ ] Responsive design works on mobile/tablet/desktop
- [ ] Error handling displays appropriate messages
- [ ] Loading states display correctly

## 🤝 Contributing

When extending this feature:

1. Maintain the component structure
2. Use Firestore for data persistence
3. Add appropriate error handling
4. Include loading states
5. Test on multiple screen sizes
6. Update this documentation

## 📚 Related Documentation

- [ARCHITECTURE.md](ARCHITECTURE.md) - Overall project architecture
- [PHOTO_FEATURE.md](PHOTO_FEATURE.md) - Photo upload feature
- [README.md](README.md) - Project overview

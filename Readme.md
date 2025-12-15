# User Service

A Node.js microservice for managing user profiles, contacts, settings, and account information in the Chatt messaging application.

## API Endpoints

This microservice provides 16 endpoints for user management, organized into 6 categories:

### 1. Health Check

#### **GET** `/` - Health Check
- **Description**: Verify the service is running
- **Authentication**: None required
- **Response**: "User Service is running"

---

### 2. User Profile Endpoints

#### 2.1 **GET** `/api/users/` - Get All Users
- **Description**: Retrieve a list of all users in the system with basic profile information
- **Authentication**: None required
- **Response**: Returns array of users with `name`, `contact`, `status`, `online`, and `lastSeen` fields
- **HTTP Status**: 200 (Success), 500 (Server error)

#### 2.2 **GET** `/api/users/:id` - Get User by ID
- **Description**: Retrieve detailed profile information for a specific user
- **Authentication**: Required (Bearer token)
- **Parameters**: 
  - `id` (path parameter): MongoDB user ID
- **Response**: Returns user object excluding password field
- **HTTP Status**: 200 (Success), 404 (User not found), 500 (Server error)

#### 2.3 **GET** `/api/users/search?query=searchterm` - Search Users
- **Description**: Search for users by name or contact information (email/phone)
- **Authentication**: Required (Bearer token)
- **Query Parameters**:
  - `query` (required): Search term to match against user names or contact info
- **Response**: Returns array of matching users with fields: `name`, `contact`, `status`, `online`, `lastSeen`
- **HTTP Status**: 200 (Success), 400 (Missing query), 500 (Server error)

#### 2.4 **PUT** `/api/users/update` - Update User Profile
- **Description**: Update the current authenticated user's profile information
- **Authentication**: Required (Bearer token)
- **Request Body**:
  ```json
  {
    "name": "New Name",          // optional
    "status": "Away",            // optional
    "avatar": "url-or-data"      // optional
  }
  ```
- **Response**: Returns updated user object (200 status)
- **HTTP Status**: 200 (Success), 500 (Server error)
- **Note**: Only provided fields are updated; password is never included in response

#### 2.5 **POST** `/api/users/init` - Initialize New User
- **Description**: Create a new user profile (typically called during registration by auth service)
- **Authentication**: None required (internal service call)
- **Request Body**:
  ```json
  {
    "userId": "unique_id",       // required
    "name": "John Doe",          // required
    "contact": "john@email.com", // required (email or phone)
    "password": "hashed_pwd"     // required
  }
  ```
- **Response**: Returns created user profile with message "Profile created successfully"
- **HTTP Status**: 201 (Created), 200 (Already exists), 400 (Missing fields), 500 (Server error)

---

### 3. User Settings Endpoints

#### 3.1 **GET** `/api/users/settings/me` - Get User Settings
- **Description**: Retrieve the current user's application settings and preferences
- **Authentication**: Required (Bearer token)
- **Response**: Returns user's `settings` object with structure:
  ```json
  {
    "notifications": { ... },
    "privacy": { ... },
    "theme": { ... }
  }
  ```
- **HTTP Status**: 200 (Success), 404 (User not found), 500 (Server error)

#### 3.2 **PUT** `/api/users/settings/update` - Update User Settings
- **Description**: Update the current user's preferences for notifications, privacy, and theme
- **Authentication**: Required (Bearer token)
- **Request Body** (all optional):
  ```json
  {
    "notifications": {
      "enabled": true,
      "sound": true,
      "push": false
    },
    "privacy": {
      "profileVisible": true,
      "allowMessages": "friends"
    },
    "theme": {
      "mode": "dark",
      "fontSize": "medium"
    }
  }
  ```
- **Response**: Returns updated `settings` object
- **HTTP Status**: 200 (Success), 500 (Server error)
- **Note**: Only provided fields are updated; others remain unchanged

---

### 4. User Contacts Endpoints

#### 4.1 **GET** `/api/users/contacts/me` - Get User Contacts
- **Description**: Retrieve the current user's contact list with detailed contact information
- **Authentication**: Required (Bearer token)
- **Response**: Returns array of contacts with populated details: `name`, `contact`, `avatar`, `status`, `online`, `lastSeen`
- **HTTP Status**: 200 (Success), 404 (User not found), 500 (Server error)
- **Response Example**:
  ```json
  {
    "contacts": [
      {
        "userId": { "name": "Alice", "contact": "alice@email.com", ... },
        "_id": "contact_id"
      }
    ]
  }
  ```

#### 4.2 **POST** `/api/users/contacts/add` - Add Contact
- **Description**: Add a new user to the current user's contact list
- **Authentication**: Required (Bearer token)
- **Request Body**:
  ```json
  {
    "contactId": "target_user_id"  // required - ID of user to add
  }
  ```
- **Response**: Returns updated contacts array
- **HTTP Status**: 200 (Success), 400 (Already added or invalid ID), 404 (Contact user not found), 500 (Server error)

#### 4.3 **DELETE** `/api/users/contacts/:contactId` - Remove Contact
- **Description**: Remove a user from the current user's contact list
- **Authentication**: Required (Bearer token)
- **Parameters**:
  - `contactId` (path parameter): MongoDB ID of the contact to remove
- **Response**: Returns updated contacts array after removal
- **HTTP Status**: 200 (Success), 500 (Server error)

---

### 5. Blocked Users Endpoints

#### 5.1 **GET** `/api/users/blocked/me` - Get Blocked Users
- **Description**: Retrieve the current user's list of blocked users
- **Authentication**: Required (Bearer token)
- **Response**: Returns array of blocked users with populated details: `name`, `contact`, `avatar`
- **HTTP Status**: 200 (Success), 404 (User not found), 500 (Server error)
- **Response Example**:
  ```json
  {
    "blockedUsers": [
      {
        "userId": { "name": "Bob", "contact": "bob@email.com", ... },
        "reason": "Spam",
        "blockedAt": "2025-12-15T10:30:00Z"
      }
    ]
  }
  ```

#### 5.2 **POST** `/api/users/blocked/add` - Block User
- **Description**: Block a user to prevent them from contacting or viewing the current user
- **Authentication**: Required (Bearer token)
- **Request Body**:
  ```json
  {
    "userId": "target_user_id",  // required
    "reason": "Spam or harassment"  // optional
  }
  ```
- **Response**: Returns updated blockedUsers array
- **HTTP Status**: 200 (Success), 400 (Already blocked or invalid ID), 500 (Server error)

#### 5.3 **DELETE** `/api/users/blocked/:userId` - Unblock User
- **Description**: Remove a user from the current user's blocked list
- **Authentication**: Required (Bearer token)
- **Parameters**:
  - `userId` (path parameter): MongoDB ID of the user to unblock
- **Response**: Returns updated blockedUsers array
- **HTTP Status**: 200 (Success), 500 (Server error)

---

### 6. Account Metadata Endpoints

#### 6.1 **GET** `/api/users/metadata/me` - Get Account Metadata
- **Description**: Retrieve account verification and security status metadata
- **Authentication**: Required (Bearer token)
- **Response**: Returns `accountMetadata` object with structure:
  ```json
  {
    "emailVerified": false,
    "phoneVerified": true,
    "twoFactorEnabled": false
  }
  ```
- **HTTP Status**: 200 (Success), 404 (User not found), 500 (Server error)

#### 6.2 **PUT** `/api/users/metadata/update` - Update Account Metadata
- **Description**: Update account verification status and security settings
- **Authentication**: Required (Bearer token)
- **Request Body** (all optional):
  ```json
  {
    "emailVerified": true,
    "phoneVerified": false,
    "twoFactorEnabled": true
  }
  ```
- **Response**: Returns updated `accountMetadata` object
- **HTTP Status**: 200 (Success), 500 (Server error)
- **Note**: Only boolean values are accepted for these fields

---

## Authentication

### Protected Endpoints
Most endpoints (those marked with "Required" authentication) require Bearer token authentication. Include the token in the `Authorization` header:

```
Authorization: Bearer <jwt_token>
```

The authentication middleware (`auth.js`) validates the token and extracts the user ID, making it available as `req.user.id` in the controller.

### Public Endpoints
The following endpoints do **not** require authentication:
- `GET /` (Health check)
- `GET /api/users/` (Get all users - returns minimal public info)
- `POST /api/users/init` (Initialize user - internal service call)

---

## Error Handling

All endpoints return standardized error responses with appropriate HTTP status codes:

| Status Code | Description | Common Causes |
|---|---|---|
| 200 | Success | Request completed successfully |
| 201 | Created | New user profile successfully created |
| 400 | Bad Request | Missing required fields, invalid data, duplicate entry |
| 404 | Not Found | User doesn't exist or resource not found |
| 500 | Server Error | Database error or unexpected server issue |

### Error Response Format
```json
{
  "message": "Error description",
  "error": "Detailed error message (in some cases)"
}
```

---

## Service Details

- **Port**: 5002 (default, configurable via `PORT` environment variable)
- **Base URL**: `http://localhost:5002`
- **Database**: MongoDB (configured in `config/db.js`)
- **Authentication Provider**: External (JWT tokens expected from auth service)

---

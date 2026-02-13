# Multimodal AI Hub - Database Design

## Overview
The database schema supports a comprehensive multimedia creation platform with project management, media generation, gallery storage, and user preferences.

## Core Tables

### 1. Users Table (Already Exists)
```sql
- id: Primary Key
- openId: Manus OAuth identifier
- name: User name
- email: User email
- role: admin | user
- createdAt: Account creation timestamp
- updatedAt: Last update timestamp
- lastSignedIn: Last login timestamp
```

### 2. Projects Table
Manages user projects and campaigns for organizing multimedia content creation.

**Fields:**
- `id` (Primary Key): Auto-increment integer
- `userId` (Foreign Key): Reference to users.id
- `title` (String, 255): Project name
- `description` (Text): Project details
- `thumbnail` (String, 500): S3 URL to project thumbnail
- `status` (Enum): draft | active | archived | completed
- `category` (String, 100): Project type (e.g., "commercial", "social_media", "educational")
- `createdAt` (Timestamp): Creation date
- `updatedAt` (Timestamp): Last modification date
- `archivedAt` (Timestamp, nullable): Archive date

**Purpose:** Organize user's creative work into projects/campaigns

---

### 3. Media Items Table
Stores all generated media (images, videos, audio files) with metadata.

**Fields:**
- `id` (Primary Key): Auto-increment integer
- `projectId` (Foreign Key): Reference to projects.id
- `userId` (Foreign Key): Reference to users.id
- `title` (String, 255): Media title
- `description` (Text): Media description
- `type` (Enum): image | video | audio
- `mediaUrl` (String, 500): S3 URL to media file
- `mediaKey` (String, 300): S3 file key for reference
- `mimeType` (String, 100): File MIME type
- `fileSize` (Integer): File size in bytes
- `duration` (Integer, nullable): Duration in seconds (for video/audio)
- `width` (Integer, nullable): Image/video width in pixels
- `height` (Integer, nullable): Image/video height in pixels
- `aspectRatio` (String, 20, nullable): Aspect ratio (e.g., "16:9", "9:16")
- `resolution` (String, 50, nullable): Resolution (e.g., "720p", "1080p", "4k")
- `generatedAt` (Timestamp): Generation timestamp
- `createdAt` (Timestamp): Record creation timestamp
- `updatedAt` (Timestamp): Last update timestamp

**Purpose:** Track all generated media with full metadata

---

### 4. Generation Tasks Table
Tracks the status of media generation operations for monitoring and retry logic.

**Fields:**
- `id` (Primary Key): Auto-increment integer
- `mediaId` (Foreign Key, nullable): Reference to media_items.id
- `userId` (Foreign Key): Reference to users.id
- `type` (Enum): image_generation | video_generation | audio_generation | sound_effects
- `prompt` (Text): User's input prompt
- `status` (Enum): pending | processing | completed | failed
- `progress` (Integer, 0-100): Generation progress percentage
- `apiResponse` (JSON, nullable): API response data
- `errorMessage` (Text, nullable): Error details if failed
- `estimatedDuration` (Integer, nullable): Estimated seconds to completion
- `startedAt` (Timestamp, nullable): Task start time
- `completedAt` (Timestamp, nullable): Task completion time
- `createdAt` (Timestamp): Record creation timestamp

**Purpose:** Monitor generation operations and provide user feedback

---

### 5. Media References Table
Stores reference images for character consistency in video generation (Veo 3.1 --cref feature).

**Fields:**
- `id` (Primary Key): Auto-increment integer
- `mediaId` (Foreign Key): Reference to media_items.id (the video being generated)
- `referenceImageUrl` (String, 500): S3 URL to reference image
- `referenceImageKey` (String, 300): S3 file key
- `referenceType` (Enum): character | object | scene | style
- `description` (String, 255): Description of what this reference represents
- `orderIndex` (Integer): Order of reference images (1-3)
- `createdAt` (Timestamp): Upload timestamp

**Purpose:** Maintain reference images for consistent character/object generation

---

### 6. Audio Configurations Table
Stores text-to-speech and sound effect settings for reuse and consistency.

**Fields:**
- `id` (Primary Key): Auto-increment integer
- `userId` (Foreign Key): Reference to users.id
- `name` (String, 255): Configuration name (e.g., "Professional Narrator")
- `type` (Enum): tts | sound_effects
- `language` (String, 20): Language code (e.g., "ar", "en")
- `voiceId` (String, 100): ElevenLabs voice ID
- `voiceName` (String, 255): Voice display name
- `emotionalTone` (Enum): neutral | enthusiastic | serious | warm | sad | professional
- `stability` (Float, 0-1): Voice stability setting
- `similarityBoost` (Float, 0-1): Voice similarity setting
- `isDefault` (Boolean): Mark as default configuration
- `createdAt` (Timestamp): Creation timestamp
- `updatedAt` (Timestamp): Last update timestamp

**Purpose:** Store user's preferred audio settings for quick reuse

---

### 7. Gallery Items Table
Manages the gallery/portfolio of user's best works.

**Fields:**
- `id` (Primary Key): Auto-increment integer
- `mediaId` (Foreign Key): Reference to media_items.id
- `userId` (Foreign Key): Reference to users.id
- `galleryTitle` (String, 255): Title for gallery display
- `galleryDescription` (Text): Description for gallery
- `tags` (JSON): Array of tags for filtering
- `isPublic` (Boolean): Whether to show in public gallery
- `viewCount` (Integer, default 0): Number of views
- `likeCount` (Integer, default 0): Number of likes
- `addedAt` (Timestamp): When added to gallery
- `updatedAt` (Timestamp): Last update timestamp

**Purpose:** Organize and showcase user's best creations

---

### 8. Generation Presets Table
Stores saved generation configurations for quick reuse.

**Fields:**
- `id` (Primary Key): Auto-increment integer
- `userId` (Foreign Key): Reference to users.id
- `name` (String, 255): Preset name
- `type` (Enum): image | video | audio
- `config` (JSON): Generation parameters (resolution, aspect ratio, style, etc.)
- `description` (String, 500): Preset description
- `isPublic` (Boolean): Share with other users
- `usageCount` (Integer, default 0): Times used
- `createdAt` (Timestamp): Creation timestamp
- `updatedAt` (Timestamp): Last update timestamp

**Purpose:** Store and reuse generation settings

---

### 9. User Preferences Table
Stores user settings and preferences.

**Fields:**
- `id` (Primary Key): Auto-increment integer
- `userId` (Foreign Key, unique): Reference to users.id
- `defaultLanguage` (String, 20): Default language (ar | en)
- `defaultImageResolution` (String, 50): Default image resolution (1k | 2k | 4k)
- `defaultVideoResolution` (String, 50): Default video resolution (720p | 1080p | 4k)
- `defaultAspectRatio` (String, 20): Default aspect ratio (16:9 | 9:16 | 1:1)
- `defaultAudioLanguage` (String, 20): Default TTS language
- `defaultAudioVoiceId` (String, 100): Default ElevenLabs voice ID
- `autoSaveToGallery` (Boolean): Auto-add to gallery
- `emailNotifications` (Boolean): Email on generation complete
- `theme` (String, 20): UI theme (light | dark)
- `createdAt` (Timestamp): Creation timestamp
- `updatedAt` (Timestamp): Last update timestamp

**Purpose:** Personalize user experience

---

### 10. Generation History Table
Audit log for all generation operations.

**Fields:**
- `id` (Primary Key): Auto-increment integer
- `userId` (Foreign Key): Reference to users.id
- `mediaId` (Foreign Key, nullable): Reference to media_items.id
- `type` (Enum): image_generation | video_generation | audio_generation | sound_effects
- `prompt` (Text): The prompt used
- `parameters` (JSON): All generation parameters
- `result` (Enum): success | failed
- `tokensUsed` (Integer, nullable): API tokens consumed
- `costEstimate` (Decimal, nullable): Estimated cost
- `generatedAt` (Timestamp): Generation timestamp

**Purpose:** Track usage for analytics and billing

---

## Relationships Diagram

```
Users (1) ──────── (N) Projects
  │
  ├──────── (N) Media Items
  │
  ├──────── (N) Audio Configurations
  │
  ├──────── (N) Gallery Items
  │
  ├──────── (N) Generation Presets
  │
  ├──────── (1) User Preferences
  │
  └──────── (N) Generation History

Projects (1) ──────── (N) Media Items

Media Items (1) ──────── (N) Media References
           (1) ──────── (N) Generation Tasks
           (1) ──────── (N) Gallery Items
```

---

## Indexing Strategy

**High-Priority Indexes:**
- `projects.userId` - Filter projects by user
- `media_items.projectId` - Filter media by project
- `media_items.userId` - Filter media by user
- `media_items.type` - Filter by media type
- `generation_tasks.userId` - Filter tasks by user
- `generation_tasks.status` - Find pending/processing tasks
- `gallery_items.userId` - Filter gallery by user
- `generation_history.userId` - Filter history by user

**Composite Indexes:**
- `(userId, createdAt)` on projects - Recent projects
- `(userId, type)` on media_items - Media by type
- `(userId, status)` on generation_tasks - Active tasks

---

## Data Retention & Cleanup

- **Media Items:** Keep indefinitely (users may want to re-download)
- **Generation Tasks:** Archive after 90 days
- **Generation History:** Keep for 1 year for analytics
- **Temporary Files:** Clean S3 failed uploads after 7 days


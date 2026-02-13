# Multimodal AI Hub - Technical Requirements & Architecture

## System Architecture

### Frontend Architecture
- **Framework:** React 19 with TypeScript
- **Styling:** Tailwind CSS 4 with custom theme
- **UI Components:** shadcn/ui component library
- **State Management:** React Query (TanStack Query) via tRPC
- **Routing:** Wouter for client-side routing
- **Build Tool:** Vite with HMR support
- **Animation:** Framer Motion for smooth transitions

### Backend Architecture
- **Runtime:** Node.js with Express 4
- **API Layer:** tRPC 11 for type-safe RPC
- **Database:** MySQL/TiDB with Drizzle ORM
- **File Storage:** AWS S3 via Manus built-in storage
- **Authentication:** Manus OAuth 2.0
- **Environment:** Docker-ready, production-optimized

### External Services Integration
- **Image Generation:** Google Gemini API (Nano Banana Pro)
- **Video Generation:** Google Gemini API (Veo 3.1)
- **Text-to-Speech:** Google Cloud TTS + ElevenLabs API
- **Sound Effects:** ElevenLabs Sound Effects API
- **LLM Capabilities:** Gemini 3 Pro for advanced features

---

## Database Schema Implementation

### Tables to Create

**1. Projects Table**
```sql
CREATE TABLE projects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  userId INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  thumbnail VARCHAR(500),
  status ENUM('draft', 'active', 'archived', 'completed') DEFAULT 'draft',
  category VARCHAR(100),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  archivedAt TIMESTAMP NULL,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  INDEX (userId),
  INDEX (status),
  INDEX (createdAt)
);
```

**2. Media Items Table**
```sql
CREATE TABLE media_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  projectId INT,
  userId INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  type ENUM('image', 'video', 'audio') NOT NULL,
  mediaUrl VARCHAR(500) NOT NULL,
  mediaKey VARCHAR(300) NOT NULL,
  mimeType VARCHAR(100),
  fileSize INT,
  duration INT,
  width INT,
  height INT,
  aspectRatio VARCHAR(20),
  resolution VARCHAR(50),
  generatedAt TIMESTAMP,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (projectId) REFERENCES projects(id) ON DELETE SET NULL,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  INDEX (projectId),
  INDEX (userId),
  INDEX (type),
  INDEX (generatedAt)
);
```

**3. Generation Tasks Table**
```sql
CREATE TABLE generation_tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  mediaId INT,
  userId INT NOT NULL,
  type ENUM('image_generation', 'video_generation', 'audio_generation', 'sound_effects') NOT NULL,
  prompt TEXT NOT NULL,
  status ENUM('pending', 'processing', 'completed', 'failed') DEFAULT 'pending',
  progress INT DEFAULT 0,
  apiResponse JSON,
  errorMessage TEXT,
  estimatedDuration INT,
  startedAt TIMESTAMP NULL,
  completedAt TIMESTAMP NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (mediaId) REFERENCES media_items(id) ON DELETE SET NULL,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  INDEX (userId),
  INDEX (status),
  INDEX (createdAt)
);
```

**4. Media References Table**
```sql
CREATE TABLE media_references (
  id INT AUTO_INCREMENT PRIMARY KEY,
  mediaId INT NOT NULL,
  referenceImageUrl VARCHAR(500) NOT NULL,
  referenceImageKey VARCHAR(300) NOT NULL,
  referenceType ENUM('character', 'object', 'scene', 'style') NOT NULL,
  description VARCHAR(255),
  orderIndex INT NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (mediaId) REFERENCES media_items(id) ON DELETE CASCADE,
  INDEX (mediaId)
);
```

**5. Audio Configurations Table**
```sql
CREATE TABLE audio_configurations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  userId INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  type ENUM('tts', 'sound_effects') NOT NULL,
  language VARCHAR(20),
  voiceId VARCHAR(100),
  voiceName VARCHAR(255),
  emotionalTone ENUM('neutral', 'enthusiastic', 'serious', 'warm', 'sad', 'professional') DEFAULT 'neutral',
  stability FLOAT DEFAULT 0.5,
  similarityBoost FLOAT DEFAULT 0.75,
  isDefault BOOLEAN DEFAULT FALSE,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  INDEX (userId),
  UNIQUE KEY unique_default_per_user (userId, type, isDefault)
);
```

**6. Gallery Items Table**
```sql
CREATE TABLE gallery_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  mediaId INT NOT NULL,
  userId INT NOT NULL,
  galleryTitle VARCHAR(255) NOT NULL,
  galleryDescription TEXT,
  tags JSON,
  isPublic BOOLEAN DEFAULT FALSE,
  viewCount INT DEFAULT 0,
  likeCount INT DEFAULT 0,
  addedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (mediaId) REFERENCES media_items(id) ON DELETE CASCADE,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  INDEX (userId),
  INDEX (isPublic),
  INDEX (viewCount)
);
```

**7. Generation Presets Table**
```sql
CREATE TABLE generation_presets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  userId INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  type ENUM('image', 'video', 'audio') NOT NULL,
  config JSON NOT NULL,
  description VARCHAR(500),
  isPublic BOOLEAN DEFAULT FALSE,
  usageCount INT DEFAULT 0,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  INDEX (userId),
  INDEX (type)
);
```

**8. User Preferences Table**
```sql
CREATE TABLE user_preferences (
  id INT AUTO_INCREMENT PRIMARY KEY,
  userId INT NOT NULL UNIQUE,
  defaultLanguage VARCHAR(20) DEFAULT 'en',
  defaultImageResolution VARCHAR(50) DEFAULT '2k',
  defaultVideoResolution VARCHAR(50) DEFAULT '1080p',
  defaultAspectRatio VARCHAR(20) DEFAULT '16:9',
  defaultAudioLanguage VARCHAR(20) DEFAULT 'en',
  defaultAudioVoiceId VARCHAR(100),
  autoSaveToGallery BOOLEAN DEFAULT TRUE,
  emailNotifications BOOLEAN DEFAULT TRUE,
  theme VARCHAR(20) DEFAULT 'light',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);
```

**9. Generation History Table**
```sql
CREATE TABLE generation_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  userId INT NOT NULL,
  mediaId INT,
  type ENUM('image_generation', 'video_generation', 'audio_generation', 'sound_effects') NOT NULL,
  prompt TEXT NOT NULL,
  parameters JSON,
  result ENUM('success', 'failed') NOT NULL,
  tokensUsed INT,
  costEstimate DECIMAL(10, 4),
  generatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (mediaId) REFERENCES media_items(id) ON DELETE SET NULL,
  INDEX (userId),
  INDEX (generatedAt)
);
```

---

## API Endpoints (tRPC Procedures)

### Image Generation Router
- `image.generate` - Generate image from prompt
- `image.edit` - Edit existing image
- `image.getHistory` - Get user's image generation history
- `image.delete` - Delete generated image

### Video Generation Router
- `video.generate` - Generate video from prompt or image
- `video.generateWithReferences` - Generate with character references
- `video.extend` - Extend video duration
- `video.getHistory` - Get video generation history
- `video.delete` - Delete generated video

### Audio Generation Router
- `audio.generateTTS` - Text-to-speech generation
- `audio.generateSoundEffects` - Sound effects for video
- `audio.getVoices` - List available voices
- `audio.getHistory` - Get audio generation history
- `audio.delete` - Delete generated audio

### Project Management Router
- `projects.create` - Create new project
- `projects.list` - List user's projects
- `projects.get` - Get project details
- `projects.update` - Update project
- `projects.delete` - Delete project
- `projects.duplicate` - Duplicate project
- `projects.archive` - Archive project

### Media Management Router
- `media.list` - List media in project
- `media.get` - Get media details
- `media.update` - Update media metadata
- `media.delete` - Delete media
- `media.download` - Get download URL
- `media.addToGallery` - Add to gallery

### Gallery Router
- `gallery.add` - Add media to gallery
- `gallery.list` - List gallery items
- `gallery.get` - Get gallery item
- `gallery.update` - Update gallery item
- `gallery.remove` - Remove from gallery
- `gallery.search` - Search gallery
- `gallery.getPublic` - Get public gallery

### Settings Router
- `settings.getPreferences` - Get user preferences
- `settings.updatePreferences` - Update preferences
- `settings.getAudioConfigs` - Get saved audio configs
- `settings.saveAudioConfig` - Save audio configuration
- `settings.deleteAudioConfig` - Delete audio config
- `settings.getPresets` - Get generation presets
- `settings.savePreset` - Save generation preset
- `settings.deletePreset` - Delete preset

### System Router
- `system.getStats` - Get user statistics
- `system.getUsage` - Get API usage stats
- `system.notifyOwner` - Notify platform owner

---

## External API Integration Points

### Google Gemini API
**Endpoints Used:**
- `models.generateContent` - For Nano Banana Pro image generation
- `models.generateVideos` - For Veo 3.1 video generation
- `models.generateContent` - For text-to-speech (Gemini 2.5 Pro)

**Implementation Location:** `server/_core/imageGeneration.ts`, `server/_core/videoGeneration.ts`

### ElevenLabs API
**Endpoints Used:**
- `/v1/text-to-speech/{voice_id}` - TTS generation
- `/v1/sound-generation/generate` - Sound effects generation
- `/v1/voices` - List available voices
- `/v1/models` - Get available models

**Implementation Location:** `server/routers/audio.ts`

### S3 Storage
**Operations:**
- `storagePut()` - Upload media files
- `storageGet()` - Get presigned URLs
- File management and cleanup

**Implementation Location:** `server/storage.ts` (pre-configured)

---

## Environment Variables Required

**Pre-configured by Manus:**
- `GEMINI_API_KEY` - Google Gemini API key
- `DATABASE_URL` - MySQL/TiDB connection string
- `JWT_SECRET` - Session signing secret
- `VITE_APP_ID` - Manus OAuth app ID
- `OAUTH_SERVER_URL` - Manus OAuth server

**To Add (via webdev_request_secrets):**
- `ELEVENLABS_API_KEY` - ElevenLabs API key
- `ELEVENLABS_VOICE_IDS` - JSON mapping of voice presets

---

## Performance Optimization

### Caching Strategy
- Cache generated media URLs for 24 hours
- Cache user preferences in memory
- Cache voice list from ElevenLabs (refresh daily)
- Cache generation presets in Redis (optional)

### Database Optimization
- Connection pooling (default: 10 connections)
- Query optimization with proper indexing
- Pagination for large result sets (default: 20 items)

### Frontend Optimization
- Code splitting by route
- Lazy loading of media previews
- Image optimization and compression
- Service worker for offline support (optional)

### API Rate Limiting
- Implement rate limiting for generation endpoints
- Queue system for concurrent requests
- Exponential backoff for retries

---

## Security Considerations

### Authentication & Authorization
- All endpoints protected with `protectedProcedure`
- User ID validation on all queries
- Role-based access control (admin features)

### File Upload Security
- Validate file types and sizes
- Scan for malware (optional)
- Restrict file access to owner
- Secure S3 bucket configuration

### API Key Security
- Store API keys in environment variables
- Never expose keys in frontend code
- Rotate keys periodically
- Audit API key usage

### Data Privacy
- Encrypt sensitive data at rest
- Use HTTPS for all communications
- Implement data retention policies
- GDPR compliance for user data

---

## Deployment Considerations

### Production Checklist
- Environment variables properly configured
- Database migrations applied
- S3 bucket created and configured
- API keys validated
- Rate limiting enabled
- Error logging configured
- Monitoring and alerting set up
- Backup strategy implemented

### Scaling Strategy
- Horizontal scaling with load balancer
- Database read replicas for high traffic
- CDN for media delivery
- Message queue for async tasks
- Cache layer (Redis) for performance


CREATE TABLE `audio_configurations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`type` enum('tts','sound_effects') NOT NULL,
	`language` varchar(20),
	`voiceId` varchar(100),
	`voiceName` varchar(255),
	`emotionalTone` enum('neutral','enthusiastic','serious','warm','sad','professional') DEFAULT 'neutral',
	`stability` float DEFAULT 0.5,
	`similarityBoost` float DEFAULT 0.75,
	`isDefault` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `audio_configurations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `gallery_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`mediaId` int NOT NULL,
	`userId` int NOT NULL,
	`galleryTitle` varchar(255) NOT NULL,
	`galleryDescription` text,
	`tags` json,
	`isPublic` boolean DEFAULT false,
	`viewCount` int DEFAULT 0,
	`likeCount` int DEFAULT 0,
	`addedAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `gallery_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `generation_history` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`mediaId` int,
	`type` enum('image_generation','video_generation','audio_generation','sound_effects') NOT NULL,
	`prompt` text NOT NULL,
	`parameters` json,
	`result` enum('success','failed') NOT NULL,
	`tokensUsed` int,
	`costEstimate` decimal(10,4),
	`generatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `generation_history_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `generation_presets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`type` enum('image','video','audio') NOT NULL,
	`config` json NOT NULL,
	`description` varchar(500),
	`isPublic` boolean DEFAULT false,
	`usageCount` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `generation_presets_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `generation_tasks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`mediaId` int,
	`userId` int NOT NULL,
	`type` enum('image_generation','video_generation','audio_generation','sound_effects') NOT NULL,
	`prompt` text NOT NULL,
	`status` enum('pending','processing','completed','failed') NOT NULL DEFAULT 'pending',
	`progress` int DEFAULT 0,
	`apiResponse` json,
	`errorMessage` text,
	`estimatedDuration` int,
	`startedAt` timestamp,
	`completedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `generation_tasks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `media_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`projectId` int,
	`userId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`type` enum('image','video','audio') NOT NULL,
	`mediaUrl` varchar(500) NOT NULL,
	`mediaKey` varchar(300) NOT NULL,
	`mimeType` varchar(100),
	`fileSize` int,
	`duration` int,
	`width` int,
	`height` int,
	`aspectRatio` varchar(20),
	`resolution` varchar(50),
	`generatedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `media_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `media_references` (
	`id` int AUTO_INCREMENT NOT NULL,
	`mediaId` int NOT NULL,
	`referenceImageUrl` varchar(500) NOT NULL,
	`referenceImageKey` varchar(300) NOT NULL,
	`referenceType` enum('character','object','scene','style') NOT NULL,
	`description` varchar(255),
	`orderIndex` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `media_references_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `projects` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`thumbnail` varchar(500),
	`status` enum('draft','active','archived','completed') NOT NULL DEFAULT 'draft',
	`category` varchar(100),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`archivedAt` timestamp,
	CONSTRAINT `projects_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_preferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`defaultLanguage` varchar(20) DEFAULT 'en',
	`defaultImageResolution` varchar(50) DEFAULT '2k',
	`defaultVideoResolution` varchar(50) DEFAULT '1080p',
	`defaultAspectRatio` varchar(20) DEFAULT '16:9',
	`defaultAudioLanguage` varchar(20) DEFAULT 'en',
	`defaultAudioVoiceId` varchar(100),
	`autoSaveToGallery` boolean DEFAULT true,
	`emailNotifications` boolean DEFAULT true,
	`theme` varchar(20) DEFAULT 'light',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_preferences_id` PRIMARY KEY(`id`),
	CONSTRAINT `user_preferences_userId_unique` UNIQUE(`userId`)
);

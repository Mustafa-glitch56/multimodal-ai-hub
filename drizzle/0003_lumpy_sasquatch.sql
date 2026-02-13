CREATE TABLE `batchJobPricing` (
	`id` int AUTO_INCREMENT NOT NULL,
	`type` enum('image_batch','video_batch','audio_batch','mixed_batch') NOT NULL,
	`taskCount` int NOT NULL,
	`discountPercentage` float DEFAULT 0,
	`description` varchar(500),
	`isActive` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `batchJobPricing_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `coinTransactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`amount` int NOT NULL,
	`type` enum('generation','purchase','referral','bonus','refund') NOT NULL,
	`description` varchar(500),
	`relatedId` int,
	`relatedType` varchar(100),
	`balanceBefore` int,
	`balanceAfter` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `coinTransactions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `conversionFunnel` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`step` varchar(100) NOT NULL,
	`action` varchar(255) NOT NULL,
	`metadata` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `conversionFunnel_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cryptoPayments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`paymentHistoryId` int NOT NULL,
	`cryptocurrency` enum('bitcoin','litecoin','tron','ethereum','usdt') NOT NULL,
	`network` varchar(50) NOT NULL,
	`walletAddress` varchar(255) NOT NULL,
	`amount` decimal(20,8) NOT NULL,
	`amountUSD` decimal(12,2) NOT NULL,
	`transactionHash` varchar(255),
	`confirmations` int DEFAULT 0,
	`requiredConfirmations` int DEFAULT 3,
	`status` enum('pending','confirmed','failed','expired') NOT NULL DEFAULT 'pending',
	`expiresAt` timestamp,
	`confirmedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `cryptoPayments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cryptoWallets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`cryptocurrency` enum('bitcoin','litecoin','tron','ethereum','usdt') NOT NULL,
	`network` varchar(50) NOT NULL,
	`walletAddress` varchar(255) NOT NULL,
	`isActive` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `cryptoWallets_id` PRIMARY KEY(`id`),
	CONSTRAINT `cryptoWallets_cryptocurrency_unique` UNIQUE(`cryptocurrency`),
	CONSTRAINT `cryptoWallets_walletAddress_unique` UNIQUE(`walletAddress`)
);
--> statement-breakpoint
CREATE TABLE `generationPricing` (
	`id` int AUTO_INCREMENT NOT NULL,
	`type` enum('image','video','audio') NOT NULL,
	`resolution` varchar(50) NOT NULL,
	`fps` int,
	`duration` int,
	`coinsRequired` int NOT NULL,
	`description` varchar(500),
	`isActive` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `generationPricing_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `knowledgeBase` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`content` text NOT NULL,
	`category` varchar(100) NOT NULL,
	`tags` json,
	`viewCount` int DEFAULT 0,
	`helpful` int DEFAULT 0,
	`notHelpful` int DEFAULT 0,
	`isPublished` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `knowledgeBase_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `paymentHistory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`type` enum('subscription','coin_purchase','crypto') NOT NULL,
	`amount` decimal(12,2) NOT NULL,
	`currency` varchar(10) NOT NULL,
	`status` enum('pending','completed','failed','refunded') NOT NULL DEFAULT 'pending',
	`paymentMethod` varchar(100),
	`transactionId` varchar(255),
	`description` varchar(500),
	`metadata` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `paymentHistory_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `referralCommissions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`referrerId` int NOT NULL,
	`referredUserId` int NOT NULL,
	`referralProgramId` int NOT NULL,
	`coinsEarned` int NOT NULL,
	`status` enum('pending','earned','withdrawn') NOT NULL DEFAULT 'pending',
	`earnedAt` timestamp,
	`withdrawnAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `referralCommissions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `referralProgram` (
	`id` int AUTO_INCREMENT NOT NULL,
	`referrerId` int NOT NULL,
	`referralCode` varchar(50) NOT NULL,
	`coinsPerReferral` int DEFAULT 10,
	`totalReferrals` int DEFAULT 0,
	`totalCoinsEarned` int DEFAULT 0,
	`isActive` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `referralProgram_id` PRIMARY KEY(`id`),
	CONSTRAINT `referralProgram_referralCode_unique` UNIQUE(`referralCode`)
);
--> statement-breakpoint
CREATE TABLE `subscriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`plan` enum('free','premium','vip') NOT NULL DEFAULT 'free',
	`status` enum('active','inactive','cancelled','expired') NOT NULL DEFAULT 'inactive',
	`stripeSubscriptionId` varchar(255),
	`stripeCustomerId` varchar(255),
	`currentPeriodStart` timestamp,
	`currentPeriodEnd` timestamp,
	`cancelledAt` timestamp,
	`autoRenew` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `subscriptions_id` PRIMARY KEY(`id`),
	CONSTRAINT `subscriptions_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `supportTickets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text NOT NULL,
	`category` varchar(100) NOT NULL,
	`priority` enum('low','medium','high','urgent') NOT NULL DEFAULT 'medium',
	`status` enum('open','in_progress','waiting_user','resolved','closed') NOT NULL DEFAULT 'open',
	`assignedTo` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`resolvedAt` timestamp,
	CONSTRAINT `supportTickets_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userAnalytics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`totalGenerations` int DEFAULT 0,
	`totalImagesGenerated` int DEFAULT 0,
	`totalVideosGenerated` int DEFAULT 0,
	`totalAudioGenerated` int DEFAULT 0,
	`totalCoinsSpent` int DEFAULT 0,
	`averageGenerationTime` int,
	`lastGenerationDate` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `userAnalytics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userCoins` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`totalCoins` int DEFAULT 0,
	`availableCoins` int DEFAULT 0,
	`usedCoins` int DEFAULT 0,
	`lastRefillDate` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `userCoins_id` PRIMARY KEY(`id`),
	CONSTRAINT `userCoins_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `vipAccounts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`email` varchar(320) NOT NULL,
	`status` enum('active','inactive','revoked') NOT NULL DEFAULT 'active',
	`unlimitedAccess` boolean DEFAULT true,
	`priorityQueue` boolean DEFAULT true,
	`customResolutions` boolean DEFAULT true,
	`addedBy` int,
	`addedAt` timestamp NOT NULL DEFAULT (now()),
	`revokedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `vipAccounts_id` PRIMARY KEY(`id`),
	CONSTRAINT `vipAccounts_userId_unique` UNIQUE(`userId`),
	CONSTRAINT `vipAccounts_email_unique` UNIQUE(`email`)
);

import { mysqlTable, mysqlSchema, AnyMySqlColumn, int, varchar, mysqlEnum, float, timestamp, text, index, decimal, foreignKey, json, boolean } from "drizzle-orm/mysql-core"
import { sql } from "drizzle-orm"

export const audioConfigurations = mysqlTable("audio_configurations", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
	name: varchar({ length: 255 }).notNull(),
	type: mysqlEnum(['tts','sound_effects']).notNull(),
	language: varchar({ length: 20 }),
	voiceId: varchar({ length: 100 }),
	voiceName: varchar({ length: 255 }),
	emotionalTone: mysqlEnum(['neutral','enthusiastic','serious','warm','sad','professional']).default('neutral'),
	stability: float().default(0.5),
	similarityBoost: float().default(0.75),
	isDefault: boolean().default(false),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
});

export const batchJobPricing = mysqlTable("batchJobPricing", {
	id: int().autoincrement().notNull(),
	batchJobId: int().notNull(),
	totalCoinsRequired: int().notNull(),
		totalCoinsSpent: int().default(0).notNull(),
	status: mysqlEnum(['pending','processing','completed','failed']).default('pending').notNull(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
});

export const batchJobs = mysqlTable("batch_jobs", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
	projectId: int(),
	name: varchar({ length: 255 }).notNull(),
	description: text(),
	type: mysqlEnum(['image_batch','video_batch','audio_batch','mixed_batch']).notNull(),
	status: mysqlEnum(['queued','processing','completed','failed','paused','cancelled']).default('queued').notNull(),
	totalTasks: int().notNull(),
		completedTasks: int().default(0),
		failedTasks: int().default(0),
		overallProgress: int().default(0),
	priority: int().default(5),
	estimatedDuration: int(),
	actualDuration: int(),
	startedAt: timestamp({ mode: 'string' }),
	completedAt: timestamp({ mode: 'string' }),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
});

export const batchStatistics = mysqlTable("batch_statistics", {
	id: int().autoincrement().notNull(),
	batchJobId: int().notNull(),
	userId: int().notNull(),
		totalTokensUsed: int().default(0),
	totalCost: decimal({ precision: 10, scale: 4 }).default('0'),
	averageProcessingTime: int(),
	successRate: float(),
	failureRate: float(),
	queueWaitTime: int(),
	totalExecutionTime: int(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("batch_statistics_batchJobId_unique").on(table.batchJobId),
]);

export const coinTransactions = mysqlTable("coinTransactions", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
	amount: int().notNull(),
	type: mysqlEnum(['daily_refill','image_generation','video_generation','audio_generation','batch_processing','admin_adjustment']).notNull(),
	description: text(),
	mediaItemId: int(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
});

export const conversionFunnel = mysqlTable("conversion_funnel", {
	id: int().autoincrement().notNull(),
	userId: int().notNull().references(() => users.id),
	step: varchar({ length: 100 }).notNull(),
	completedAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
});

export const cryptoPayments = mysqlTable("crypto_payments", {
	id: int().autoincrement().notNull(),
	userId: int().notNull().references(() => users.id),
	cryptoType: mysqlEnum(['bitcoin','litecoin','tron','ethereum','usdt']).notNull(),
	network: varchar({ length: 50 }).notNull(),
	amount: varchar({ length: 100 }).notNull(),
	coinsAmount: int().notNull(),
	walletAddress: varchar({ length: 255 }).notNull(),
	transactionHash: varchar({ length: 255 }),
	status: mysqlEnum(['pending','confirmed','failed','cancelled']).default('pending').notNull(),
		confirmations: int().default(0).notNull(),
	requiredConfirmations: int().notNull(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	confirmedAt: timestamp({ mode: 'string' }),
	expiresAt: timestamp({ mode: 'string' }).notNull(),
});

export const cryptoWallets = mysqlTable("crypto_wallets", {
	id: int().autoincrement().notNull(),
	cryptoType: mysqlEnum(['bitcoin','litecoin','tron','ethereum','usdt']).notNull(),
	network: varchar({ length: 50 }).notNull(),
	walletAddress: varchar({ length: 255 }).notNull(),
	publicKey: text(),
	balance: varchar({ length: 100 }).default('0').notNull(),
	isActive: boolean().default(true).notNull(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("crypto_wallets_walletAddress_unique").on(table.walletAddress),
]);

export const galleryItems = mysqlTable("gallery_items", {
	id: int().autoincrement().notNull(),
	mediaId: int().notNull(),
	userId: int().notNull(),
	galleryTitle: varchar({ length: 255 }).notNull(),
	galleryDescription: text(),
	tags: json(),
	isPublic: boolean().default(false),
		viewCount: int().default(0),
		likeCount: int().default(0),
	addedAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
});

export const generationPricing = mysqlTable("generationPricing", {
	id: int().autoincrement().notNull(),
	mediaType: mysqlEnum(['image','video','audio']).notNull(),
	resolution: varchar({ length: 50 }).notNull(),
	fps: int(),
	coinCost: int().notNull(),
	description: text(),
	requiresPremium: boolean().default(false).notNull(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
});

export const generationHistory = mysqlTable("generation_history", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
	mediaId: int(),
	type: mysqlEnum(['image_generation','video_generation','audio_generation','sound_effects']).notNull(),
	prompt: text().notNull(),
	parameters: json(),
	result: mysqlEnum(['success','failed']).notNull(),
	tokensUsed: int(),
	costEstimate: decimal({ precision: 10, scale: 4 }),
	generatedAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
});

export const generationPresets = mysqlTable("generation_presets", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
	name: varchar({ length: 255 }).notNull(),
	type: mysqlEnum(['image','video','audio']).notNull(),
	config: json().notNull(),
	description: varchar({ length: 500 }),
	isPublic: boolean().default(false),
		usageCount: int().default(0),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
});

export const generationTasks = mysqlTable("generation_tasks", {
	id: int().autoincrement().notNull(),
	mediaId: int(),
	userId: int().notNull(),
	type: mysqlEnum(['image_generation','video_generation','audio_generation','sound_effects']).notNull(),
	prompt: text().notNull(),
	status: mysqlEnum(['pending','processing','completed','failed']).default('pending').notNull(),
		progress: int().default(0),
	apiResponse: json(),
	errorMessage: text(),
	estimatedDuration: int(),
	startedAt: timestamp({ mode: 'string' }),
	completedAt: timestamp({ mode: 'string' }),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
});

export const knowledgeBase = mysqlTable("knowledge_base", {
	id: int().autoincrement().notNull(),
	title: varchar({ length: 255 }).notNull(),
	content: text().notNull(),
	category: varchar({ length: 100 }).notNull(),
	tags: varchar({ length: 500 }),
		views: int().default(0).notNull(),
		helpful: int().default(0).notNull(),
		notHelpful: int().default(0).notNull(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
});

export const mediaItems = mysqlTable("media_items", {
	id: int().autoincrement().notNull(),
	projectId: int(),
	userId: int().notNull(),
	title: varchar({ length: 255 }).notNull(),
	description: text(),
	type: mysqlEnum(['image','video','audio']).notNull(),
	mediaUrl: varchar({ length: 500 }).notNull(),
	mediaKey: varchar({ length: 300 }).notNull(),
	mimeType: varchar({ length: 100 }),
	fileSize: int(),
	duration: int(),
	width: int(),
	height: int(),
	aspectRatio: varchar({ length: 20 }),
	resolution: varchar({ length: 50 }),
	generatedAt: timestamp({ mode: 'string' }),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
});

export const mediaReferences = mysqlTable("media_references", {
	id: int().autoincrement().notNull(),
	mediaId: int().notNull(),
	referenceImageUrl: varchar({ length: 500 }).notNull(),
	referenceImageKey: varchar({ length: 300 }).notNull(),
	referenceType: mysqlEnum(['character','object','scene','style']).notNull(),
	description: varchar({ length: 255 }),
	orderIndex: int().notNull(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
});

export const paymentHistory = mysqlTable("paymentHistory", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
	stripePaymentIntentId: varchar({ length: 255 }).notNull(),
	amount: int().notNull(),
	currency: varchar({ length: 3 }).default('USD').notNull(),
	status: mysqlEnum(['pending','succeeded','failed','cancelled']).notNull(),
	description: text(),
	invoiceUrl: text(),
	walletAddress: varchar({ length: 255 }),
	transactionHash: varchar({ length: 255 }),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("paymentHistory_stripePaymentIntentId_unique").on(table.stripePaymentIntentId),
]);

export const projects = mysqlTable("projects", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
	title: varchar({ length: 255 }).notNull(),
	description: text(),
	thumbnail: varchar({ length: 500 }),
	status: mysqlEnum(['draft','active','archived','completed']).default('draft').notNull(),
	category: varchar({ length: 100 }),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
	archivedAt: timestamp({ mode: 'string' }),
});

export const queueTasks = mysqlTable("queue_tasks", {
	id: int().autoincrement().notNull(),
	batchJobId: int().notNull(),
	userId: int().notNull(),
	mediaId: int(),
	taskIndex: int().notNull(),
	type: mysqlEnum(['image_generation','video_generation','audio_generation','sound_effects']).notNull(),
	prompt: text().notNull(),
	parameters: json(),
	status: mysqlEnum(['pending','processing','completed','failed','skipped']).default('pending').notNull(),
		progress: int().default(0),
		priority: int().default(5),
		retryCount: int().default(0),
	maxRetries: int().default(3),
	errorMessage: text(),
	result: json(),
	estimatedDuration: int(),
	actualDuration: int(),
	startedAt: timestamp({ mode: 'string' }),
	completedAt: timestamp({ mode: 'string' }),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
});

export const referralCommissions = mysqlTable("referral_commissions", {
	id: int().autoincrement().notNull(),
	referrerId: int().notNull().references(() => users.id),
	referralId: int().notNull().references(() => referralProgram.id),
	amount: int().notNull(),
	currency: varchar({ length: 20 }).notNull(),
	status: mysqlEnum(['pending','paid','cancelled']).default('pending').notNull(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	paidAt: timestamp({ mode: 'string' }),
});

export const referralProgram = mysqlTable("referral_program", {
	id: int().autoincrement().notNull(),
	referrerId: int().notNull().references(() => users.id),
	referredUserId: int().references(() => users.id),
	referralCode: varchar({ length: 50 }).notNull(),
	status: mysqlEnum(['pending','completed','expired']).default('pending').notNull(),
		commissionAmount: int().default(0).notNull(),
	commissionCurrency: varchar({ length: 20 }).default('coins').notNull(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	completedAt: timestamp({ mode: 'string' }),
	expiresAt: timestamp({ mode: 'string' }).notNull(),
},
(table) => [
	index("referral_program_referralCode_unique").on(table.referralCode),
]);

export const subscriptions = mysqlTable("subscriptions", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
	planType: mysqlEnum(['free','premium']).default('free').notNull(),
	status: mysqlEnum(['active','cancelled','expired']).default('active').notNull(),
	stripeSubscriptionId: varchar({ length: 255 }),
	stripeCustomerId: varchar({ length: 255 }),
	currentPeriodStart: timestamp({ mode: 'string' }),
	currentPeriodEnd: timestamp({ mode: 'string' }),
	cancelledAt: timestamp({ mode: 'string' }),
	autoRenew: boolean().default(true).notNull(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
});

export const supportTickets = mysqlTable("support_tickets", {
	id: int().autoincrement().notNull(),
	userId: int().notNull().references(() => users.id),
	subject: varchar({ length: 255 }).notNull(),
	description: text().notNull(),
	priority: mysqlEnum(['low','medium','high','urgent']).default('medium').notNull(),
	status: mysqlEnum(['open','in_progress','resolved','closed']).default('open').notNull(),
	category: varchar({ length: 100 }).notNull(),
	attachmentUrl: text(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
	resolvedAt: timestamp({ mode: 'string' }),
});

export const userCoins = mysqlTable("userCoins", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
		totalCoins: int().default(0).notNull(),
	maxCoins: int().default(1000).notNull(),
	lastDailyRefill: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("userCoins_userId_unique").on(table.userId),
]);

export const userAnalytics = mysqlTable("user_analytics", {
	id: int().autoincrement().notNull(),
	userId: int().notNull().references(() => users.id),
	eventType: varchar({ length: 100 }).notNull(),
	eventData: text(),
	pageUrl: varchar({ length: 500 }),
	referrer: varchar({ length: 500 }),
	userAgent: varchar({ length: 500 }),
	ipAddress: varchar({ length: 50 }),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
});

export const userPreferences = mysqlTable("user_preferences", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
	defaultLanguage: varchar({ length: 20 }).default('en'),
	defaultImageResolution: varchar({ length: 50 }).default('2k'),
	defaultVideoResolution: varchar({ length: 50 }).default('1080p'),
	defaultAspectRatio: varchar({ length: 20 }).default('16:9'),
	defaultAudioLanguage: varchar({ length: 20 }).default('en'),
	defaultAudioVoiceId: varchar({ length: 100 }),
	autoSaveToGallery: boolean().default(true),
	emailNotifications: boolean().default(true),
	theme: varchar({ length: 20 }).default('light'),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("user_preferences_userId_unique").on(table.userId),
]);

export const users = mysqlTable("users", {
	id: int().autoincrement().notNull(),
	openId: varchar({ length: 64 }).notNull(),
	name: text(),
	email: varchar({ length: 320 }),
	loginMethod: varchar({ length: 64 }),
	role: mysqlEnum(['user','admin']).default('user').notNull(),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
	lastSignedIn: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
},
(table) => [
	index("users_openId_unique").on(table.openId),
]);

export const notifications = mysqlTable("notifications", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
	type: mysqlEnum(['project_completed','payment_received','subscription_expiring','referral_bonus','system']).notNull(),
	title: varchar({ length: 255 }).notNull(),
	message: text().notNull(),
	data: json(),
	read: boolean().default(false),
	readAt: timestamp({ mode: 'string' }),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
},
(table) => [
	index("notifications_userId_idx").on(table.userId),
	index("notifications_read_idx").on(table.read),
]);

export const vipAccounts = mysqlTable("vipAccounts", {
	id: int().autoincrement().notNull(),
	userEmail: varchar({ length: 320 }).notNull(),
	grantedBy: int().notNull(),
	reason: text(),
	expiresAt: timestamp({ mode: 'string' }),
	createdAt: timestamp({ mode: 'string' }).default('CURRENT_TIMESTAMP').notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("vipAccounts_userEmail_unique").on(table.userEmail),
]);

// Export Drizzle Insert types for database operations
export type InsertUser = typeof users.$inferInsert;
export type InsertProject = typeof projects.$inferInsert;
export type InsertMediaItem = typeof mediaItems.$inferInsert;
export type InsertGenerationTask = typeof generationTasks.$inferInsert;
export type InsertBatchJob = typeof batchJobs.$inferInsert;
export type InsertQueueTask = typeof queueTasks.$inferInsert;
export type InsertBatchStatistic = typeof batchStatistics.$inferInsert;
export type InsertAudioConfiguration = typeof audioConfigurations.$inferInsert;
export type InsertCryptoPayment = typeof cryptoPayments.$inferInsert;
export type InsertSubscription = typeof subscriptions.$inferInsert;
export type InsertReferralProgram = typeof referralProgram.$inferInsert;
export type InsertReferralCommission = typeof referralCommissions.$inferInsert;
export type InsertGalleryItem = typeof galleryItems.$inferInsert;
export type InsertGenerationHistory = typeof generationHistory.$inferInsert;
export type InsertMediaReference = typeof mediaReferences.$inferInsert;
export type InsertUserPreference = typeof userPreferences.$inferInsert;
export type InsertCoinTransaction = typeof coinTransactions.$inferInsert;
export type InsertPaymentHistory = typeof paymentHistory.$inferInsert;
export type InsertGenerationPreset = typeof generationPresets.$inferInsert;
export type InsertUserAnalytic = typeof userAnalytics.$inferInsert;
export type InsertUserCoin = typeof userCoins.$inferInsert;
export type InsertVipAccount = typeof vipAccounts.$inferInsert;
export type InsertConversionFunnel = typeof conversionFunnel.$inferInsert;
export type InsertCryptoWallet = typeof cryptoWallets.$inferInsert;
export type InsertGenerationPricing = typeof generationPricing.$inferInsert;
export type InsertKnowledgeBase = typeof knowledgeBase.$inferInsert;
export type InsertSupportTicket = typeof supportTickets.$inferInsert;
export type InsertBatchJobPricing = typeof batchJobPricing.$inferInsert;
export type InsertNotification = typeof notifications.$inferInsert;

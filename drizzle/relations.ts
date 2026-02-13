import { relations } from "drizzle-orm/relations";
import { users, conversionFunnel, cryptoPayments, referralCommissions, referralProgram, supportTickets, userAnalytics } from "./schema";

export const conversionFunnelRelations = relations(conversionFunnel, ({one}) => ({
	user: one(users, {
		fields: [conversionFunnel.userId],
		references: [users.id]
	}),
}));

export const usersRelations = relations(users, ({many}) => ({
	conversionFunnels: many(conversionFunnel),
	cryptoPayments: many(cryptoPayments),
	referralCommissions: many(referralCommissions),
	referralPrograms_referrerId: many(referralProgram, {
		relationName: "referralProgram_referrerId_users_id"
	}),
	referralPrograms_referredUserId: many(referralProgram, {
		relationName: "referralProgram_referredUserId_users_id"
	}),
	supportTickets: many(supportTickets),
	userAnalytics: many(userAnalytics),
}));

export const cryptoPaymentsRelations = relations(cryptoPayments, ({one}) => ({
	user: one(users, {
		fields: [cryptoPayments.userId],
		references: [users.id]
	}),
}));

export const referralCommissionsRelations = relations(referralCommissions, ({one}) => ({
	user: one(users, {
		fields: [referralCommissions.referrerId],
		references: [users.id]
	}),
	referralProgram: one(referralProgram, {
		fields: [referralCommissions.referralId],
		references: [referralProgram.id]
	}),
}));

export const referralProgramRelations = relations(referralProgram, ({one, many}) => ({
	referralCommissions: many(referralCommissions),
	user_referrerId: one(users, {
		fields: [referralProgram.referrerId],
		references: [users.id],
		relationName: "referralProgram_referrerId_users_id"
	}),
	user_referredUserId: one(users, {
		fields: [referralProgram.referredUserId],
		references: [users.id],
		relationName: "referralProgram_referredUserId_users_id"
	}),
}));

export const supportTicketsRelations = relations(supportTickets, ({one}) => ({
	user: one(users, {
		fields: [supportTickets.userId],
		references: [users.id]
	}),
}));

export const userAnalyticsRelations = relations(userAnalytics, ({one}) => ({
	user: one(users, {
		fields: [userAnalytics.userId],
		references: [users.id]
	}),
}));
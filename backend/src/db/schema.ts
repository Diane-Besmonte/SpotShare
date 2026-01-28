import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const users = pgTable("users", {
    id: text("id").primaryKey(), // Clerk ID
    email: text("email").notNull().unique(),
    name: text("name").notNull(),
    imageUrl: text("image_url"),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const spots = pgTable("spots", {
    id: uuid("id").defaultRandom().primaryKey(),
    spotName: text("spot_name").notNull(),
    description: text("description").notNull(),
    location: text("location").notNull(),
    rating: text("rating").notNull(),
    imageUrl: text("image_url").notNull(),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow().$onUpdate(() => new Date()),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
});

export const comments = pgTable("comments", {
    id: uuid("id").defaultRandom().primaryKey(),
    content: text("content").notNull(),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }), // If user is deleted, comments should be deleted
    spotId: text("spot_id").notNull().references(() => users.id, { onDelete: "cascade" }), // If spot is deleted, comments should be deleted
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow()
})

// Users Relations: A User belongs to many spots and many comments
export const usersRelations = relations(users, ({ many }) => ({
    spots: many(spots), // One user -> many spots
    comments: many(comments), // One user -> many commments
}))

// Spots Relations: A Spot belongs to one user and many comments
export const spotsRelations = relations(spots, ({ one, many }) => ({
    // fields = the foreign key column in this table (spots.userId)
    // reference = the primary key column in the RELATED table (users.id)
    user: one(users, { fields: [spots.userId], references: [users.id] }), // One spot -> one user
    comments: many(comments), // One spot -> many comments
}))

// Comments Relations: A Comment belongs to one user and one spot
export const commentsRelations = relations(comments, ({ one }) => ({
    // comments.userId is the foreign key and users.id is the primary key
    users: one(users, { fields: [comments.userId], references: [users.id] }), // One comment -> one user
    // comments.spotId is the foreign key and spots.userId is the primary key
    spots: one(spots, { fields: [comments.spotId], references: [spots.userId] }), // One comment -> one spot
}))

// Type Inference
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Spot = typeof spots.$inferSelect;
export type NewSpot = typeof spots.$inferInsert;

export type Comment = typeof comments.$inferSelect;
export type NewComment = typeof comments.$inferInsert;


import { db } from "./index";
import { eq } from "drizzle-orm";
import { users, comments, spots, type NewUser, type NewSpot, type NewComment } from "./schema";

// USER QUERIES
export const createUser = async (data: NewUser) => {
    const [user] = await db.insert(users).values(data).returning()
    return user;
};

export const getUserById = async (id: string) => {
    return db.query.users.findFirst( {where: eq(users.id, id) });
}

export const updateUser = async(id: string, data:Partial<NewUser>) => {
    const existingUser = await getUserById(id);
    if(!existingUser) {
        throw new Error(`User with id ${id} not found`)
    }
    const [user] = await db.update(users).set(data).where(eq(users.id, id)).returning()
    return user;
}

// upsert -> create or update
export const upsertUser = async (data: NewUser) => {
    // const existingUser= await getUserById(data.id);

    // if(existingUser) return updateUser(data.id, data);

    // return createUser(data);
    const [user] = await db.insert(users).values(data).onConflictDoUpdate({ target: users.id, set: data }).returning()
}

// SPOT QUERIES
export const createSpot = async (data: NewSpot) => {
    const [spot] = await db.insert(spots).values(data).returning()
    return spot;
};

export const getAllSpots = async () => {
    return db.query.spots.findMany({
        with:{ user: true },
        orderBy: (spots, {desc}) => [desc(spots.createdAt)] // To see latest spots first
    })
}

export const getSpotById = async (id: string) => {
    return db.query.spots.findFirst({
        where: eq(spots.id, id),
        with: {
            user: true,
            comments: {
                with: { users: true },
                orderBy: (comments, {desc}) => [desc(comments.createdAt)]
            }
        }
    });
}

export const getSpotByUserId = async (userId: string) => {
    return db.query.spots.findMany({
        where: eq(spots.userId, userId),
        with: { user: true },
        orderBy: (spots, { desc }) => [desc(spots.createdAt)]
    })
}

export const updateSpot = async (id: string, data: Partial<NewSpot>) => {
    // const [spot] = await db.update(spots).set(data).where(eq(spots.id, id)).returning();
    // return spot;
    const existingSpot = await getSpotById(id);
    if(!existingSpot) {
        throw new Error(`Spot with id ${id} not found`)
    }
    const [spot] = await db.update(spots).set(data).where(eq(spots.id, id)).returning()
    return spot;
}

export const deleteSpot = async (id: string) => {
    const existingSpot = await getSpotById(id);
    if(!existingSpot) {
        throw new Error(`Spot with id ${id} not found`)
    }
    const [spot] = await db.delete(spots).where(eq(spots.id, id)).returning();
    return spot;
}

// COMMENT QUERIES
export const createComment = async (data: NewComment) => {
    const [comment] = await db.insert(comments).values(data).returning();
    return comment;
}

export const deleteComment = async (id: string) => {
    const existingComment = await getCommentById(id);
    if(!existingComment) {
        throw new Error(`Comment with id ${id} not found`)
    }
    const [comment] = await db.delete(comments).where(eq(comments.id, id)).returning();
    return comment;
}

export const getCommentById = async (id: string) => {
    return db.query.comments.findFirst({
        where: eq(comments.id, id),
        with: { users: true },
    });
}
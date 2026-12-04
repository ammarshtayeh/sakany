import type { User } from "firebase/auth";
import { getIdTokenResult } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { db } from "./firebase";

export type AppRole = "admin" | "owner";

type RoleRecord = {
  role?: unknown;
  admin?: unknown;
  isAdmin?: unknown;
  owner?: unknown;
  isOwner?: unknown;
};

function toRoleRecord(value: unknown): RoleRecord {
  if (typeof value !== "object" || value === null) {
    return {};
  }

  const record = value as Record<string, unknown>;
  return {
    role: record.role,
    admin: record.admin,
    isAdmin: record.isAdmin,
    owner: record.owner,
    isOwner: record.isOwner,
  };
}

function readRole(record: RoleRecord): AppRole | null {
  if (record.admin === true || record.isAdmin === true) {
    return "admin";
  }

  if (record.owner === true || record.isOwner === true) {
    return "owner";
  }

  if (record.role === "admin") {
    return "admin";
  }

  if (record.role === "owner") {
    return "owner";
  }

  return null;
}

async function getFirestoreRole(uid: string): Promise<AppRole | null> {
  if (!db) {
    return null;
  }

  try {
    const userSnapshot = await getDoc(doc(db, "users", uid));
    if (userSnapshot.exists()) {
      return readRole(toRoleRecord(userSnapshot.data()));
    }

    const adminSnapshot = await getDoc(doc(db, "admins", uid));
    if (adminSnapshot.exists()) {
      return "admin";
    }
  } catch (error) {
    console.error("Failed to read Firebase role:", error);
  }

  return null;
}

export async function getUserRole(user: User): Promise<AppRole> {
  const tokenResult = await getIdTokenResult(user);
  const claimRole = readRole(toRoleRecord(tokenResult.claims));

  if (claimRole) {
    return claimRole;
  }

  return (await getFirestoreRole(user.uid)) ?? "owner";
}

export async function isAdminUser(user: User): Promise<boolean> {
  return (await getUserRole(user)) === "admin";
}

export function getUserDisplayName(user: User): string {
  return user.displayName || user.email?.split("@")[0] || "مالك";
}

export function getUserInitials(user: User): string {
  const source = getUserDisplayName(user).trim();
  const initials = source
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("");

  return initials || "م";
}

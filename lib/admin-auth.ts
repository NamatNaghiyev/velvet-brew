import { getChatGPTUser, requireChatGPTUser, type ChatGPTUser } from "../app/chatgpt-auth";
import { claimAdminOwner, isAdminOwner } from "../db/catalog";

const developmentUser: ChatGPTUser = {
  displayName: "Velvet Brew Admin",
  email: "admin@velvet-brew.local",
  fullName: "Velvet Brew Admin",
};

async function currentUser(): Promise<ChatGPTUser | null> {
  const user = await getChatGPTUser();
  if (user) return user;
  return process.env.NODE_ENV === "development" ? developmentUser : null;
}

export async function requireAdminPage(): Promise<ChatGPTUser | null> {
  const user = (await currentUser()) ?? (await requireChatGPTUser("/admin"));
  return (await claimAdminOwner(user.email)) ? user : null;
}

export async function getAdminApiUser(): Promise<ChatGPTUser | null> {
  const user = await currentUser();
  if (!user) return null;
  return (await isAdminOwner(user.email)) ? user : null;
}

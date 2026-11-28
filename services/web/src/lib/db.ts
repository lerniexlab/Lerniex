import { DB, boolean, schema, string } from "@zorix/zorixdb";

// Define a schema for local preferences/settings
export const appSettingsSchema = schema({
  id: string().primary(), // Primary key (e.g., 'theme', 'editor_preferences')
  value: string().required(),
  synced: boolean().default(false),
});

// Initialize the database connection lazily
let dbInstance: DB | null = null;
let AppSettingsModel: unknown = null;

export const getDB = async () => {
  if (typeof window === "undefined") {
    throw new Error("IndexedDB is only available in the browser.");
  }

  if (!dbInstance) {
    dbInstance = new DB("LerniexFrontendDB", { version: 1 });
    AppSettingsModel = await dbInstance.model("settings", appSettingsSchema);
    await dbInstance.open();
  }

  return { db: dbInstance, AppSettings: AppSettingsModel };
};

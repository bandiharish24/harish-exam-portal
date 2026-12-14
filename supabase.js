
const SUPABASE_URL = "https://nofjbmlemnzolwpjqmlr.supabase.co";

const SUPABASE_KEY = "sb_publishable_CmcE_KvD9cC39otUmMY5tA_Huh1feSo";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

async function testConnection() {
  const { data, error } = await db
    .from("subjects")
    .select("*");

  if (error) {
    console.error("Connection failed:", error.message);
  } else {
    console.log("Supabase connected successfully!");
    console.table(data);
  }
}

testConnection();

// lib/data.js is deliberately not re-exported here: it reads from disk with
// node:fs, and this barrel is imported by client components. Server code
// imports it directly from "@/lib/data".
export * from "./defaults";
export * from "./layout";
export * from "./palette";
export * from "./render";
export * from "./supabase";

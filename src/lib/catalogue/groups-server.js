import "server-only";

import { getSetting } from "@/lib/site-data";

import { groupColorsCss, mergeGroups } from "./groups.js";

/** Groups with the owner's names, texts, icons, colours and order (Admin > Categories > Groups). */
export async function getGroups() {
  return mergeGroups(await getSetting("groups"));
}

/** :root colour variables for changed groups, printed by the root layout. */
export async function getGroupColorsCss() {
  return groupColorsCss(await getSetting("groups"));
}

import type { ResolvedSetting } from "@/plugins/app-settings-types";
import type { BuiltApp } from "@/plugins/app-types";
import type { AdminNavApp } from "./admin-app-nav-types";

/** The settings of each app together, in the order the apps come in. */
export function groupSettingsByApp(entries: readonly ResolvedSetting[], apps: readonly BuiltApp[]): AdminNavApp[] {
	const groups = new Map<string, AdminNavApp>();
	for (const entry of entries) {
		const group = groups.get(entry.app);
		if (group) group.entries.push(entry);
		else groups.set(entry.app, { id: entry.app, labelKey: entry.group, image: apps.find((app) => app.id === entry.app)?.icon ?? "", entries: [entry] });
	}
	return [...groups.values()];
}

import type { TranslationKey } from "@/lib/i18n/types";
import type { ResolvedSetting } from "@/plugins/app-settings-types";
import type { SettingsNavItem, SettingsNavSection } from "./settings-nav-types";

/** Core's own settings pages. Apps register theirs; `settingsNavSectionsFor` puts them together. */
const coreSections: SettingsNavSection[] = [
	{
		labelKey: "settings.nav.general",
		items: [
			{
				href: "/settings/appearance",
				searchPrefixes: ["settingsPage.appearance.", "settings.theme.", "settings.reading.", "settings.threading."],
				labelKey: "settings.nav.appearance",
			},
			{
				href: "/settings/account",
				searchPrefixes: ["accountSettings.", "settings.account.", "settings.profile.", "settings.timeZone.", "settings.signature.", "settings.forwarding", "avatar.", "language."],
				labelKey: "settings.nav.account",
			},
			{
				href: "/settings/notifications",
				searchPrefixes: ["settings.notifications.", "settings.push."],
				labelKey: "settingsPage.inbox.notifications",
			},
			{
				href: "/settings/credentials",
				searchPrefixes: ["settingsPage.security.", "settings.password.", "signIn.", "passkey.", "twoStep.", "mfa.", "devices.", "apiKeys.", "appPasswords.", "settingsPage.appPasswords.", "emailClients.", "mcp."],
				labelKey: "settings.nav.credentials",
				children: [
					{ id: "password", labelKey: "settings.nav.password" },
					{ id: "api-keys", labelKey: "settings.nav.apiKeys" },
					{ id: "app-passwords", labelKey: "settings.nav.appPasswords" },
					{ id: "mcp", labelKey: "settings.nav.mcpCredentials" },
					{ id: "devices", labelKey: "settings.nav.devices" },
				],
			},
			{
				href: "/settings/import-export",
				searchPrefixes: ["import.", "importPage.", "importJobs.", "export."],
				labelKey: "settings.nav.importExport",
			},
		],
	},
];

export function isActiveSettingsPath(pathname: string, href: string): boolean {
	return pathname === href || pathname.startsWith(`${href}/`);
}

const item = (entry: ResolvedSetting): SettingsNavItem => ({
	href: `/settings/${entry.target}`,
	labelKey: entry.label as TranslationKey,
	searchPrefixes: entry.search ?? [],
	icon: entry.icon,
	mainPage: entry.mainPage,
	requiresMailboxAccess: entry.permission === "mailboxes",
	children: entry.children?.map((child) => ({ id: child.id, labelKey: child.label as TranslationKey, requiresSendAs: child.when === "send-as" })),
});

/**
 * The settings menu: core's pages, then one section per app with what it registers. Releases that register nothing keep
 * their old places (`slot`): Inbox among core's General pages, Mailboxes under its own heading.
 */
export function settingsNavSectionsFor(entries: readonly ResolvedSetting[]): SettingsNavSection[] {
	const [general] = coreSections;
	const items = [...general.items];
	items.splice(items.findIndex((entry) => entry.href === "/settings/account") + 1, 0, ...entries.filter((entry) => entry.slot === "general").map(item));
	const apps = new Map<string, SettingsNavSection>();
	for (const entry of entries.filter((candidate) => !candidate.slot)) {
		const section = apps.get(entry.group) ?? { labelKey: entry.group as TranslationKey, items: [] };
		section.items.push(item(entry));
		apps.set(entry.group, section);
	}
	const mailbox = entries.filter((entry) => entry.slot === "mailbox").map(item);
	return [{ ...general, items }, ...apps.values(), ...(mailbox.length ? [{ labelKey: "settings.nav.mailbox" as TranslationKey, items: mailbox }] : [])];
}

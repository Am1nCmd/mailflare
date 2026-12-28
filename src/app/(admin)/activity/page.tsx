"use client";

import { useQuery } from "@tanstack/react-query";
import { HelpCircle, LogIn, LogOut, Monitor, Smartphone, Tablet } from "@/components/icons";
import { useLanguage } from "@/components/language-provider";
import { Badge, PageHeader, Skeleton, Table, TableDate, Tooltip } from "@/design-system";
import {
  fetchActivity,
  getActivityLabel,
  getActivityLocation,
  getActivityMetadata,
} from "./utils";

const DEVICE_ICONS = { Desktop: Monitor, Tablet, Mobile: Smartphone };

export default function ActivityPage() {
  const { t } = useLanguage();
  const activity = useQuery({
    queryKey: ["activity"],
    queryFn: fetchActivity,
  });

  return (
    <div className="space-y-6">
      <PageHeader title={t("activity.title")} description={t("activity.description")} />

      <Table aria-label={t("activity.title")} className="min-w-[760px]">
        <thead>
          <tr>
            <th scope="col">{t("activity.col.activity")}</th>
            <th scope="col">{t("activity.col.user")}</th>
            <th scope="col">{t("activity.col.location")}</th>
            <th scope="col">{t("activity.col.device")}</th>
            <th scope="col">{t("activity.col.time")}</th>
          </tr>
        </thead>
        <tbody>
          {activity.isLoading &&
            Array.from({ length: 7 }, (_, index) => (
              <tr key={index}>
                <td><Skeleton className="h-6 w-20" /></td>
                <td><Skeleton className="h-4 w-48" /></td>
                <td><Skeleton className="h-4 w-28" /></td>
                <td><Skeleton className="h-4 w-24" /></td>
                <td><Skeleton className="h-4 w-16" /></td>
              </tr>
            ))}
          {!activity.isLoading && (activity.data ?? []).length === 0 && (
            <tr>
              <td colSpan={5} className="text-fg-muted">
                {t("activity.none")}
              </td>
            </tr>
          )}
          {(activity.data ?? []).map((log) => {
            const metadata = getActivityMetadata(log);
            const Icon = log.action === "auth.logout" ? LogOut : LogIn;
            const DeviceIcon = DEVICE_ICONS[metadata.device as keyof typeof DEVICE_ICONS] ?? HelpCircle;
            const deviceLabel = metadata.device ?? t("activity.unknownDevice");
            return (
              <tr key={log.id}>
                <td>
                  <Badge variant="outline" className="gap-1">
                    <Icon className="h-3 w-3" />
                    {getActivityLabel(log.action, t)}
                  </Badge>
                </td>
                <td>{log.actorEmail ?? t("activity.unknownEmail")}</td>
                <td className="text-fg-muted">{getActivityLocation(metadata)}</td>
                <td>
                  <span className="flex items-center gap-2 whitespace-nowrap text-fg-muted">
                    <Tooltip label={deviceLabel}>
                      <span role="img" aria-label={deviceLabel} className="inline-flex">
                        <DeviceIcon className="h-4 w-4" />
                      </span>
                    </Tooltip>
                    {metadata.platform && metadata.platform !== "Unknown" ? metadata.platform : "-"}
                  </span>
                </td>
                <td className="whitespace-nowrap text-fg-muted"><TableDate value={log.createdAt} /></td>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </div>
  );
}

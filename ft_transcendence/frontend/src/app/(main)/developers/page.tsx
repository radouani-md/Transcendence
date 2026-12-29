
"use client";

import { useAuth } from "@/context/AuthContext";
import { ApiKey, createApiKey, getApiKeys, revokeApiKey } from "@/lib/api/api-keys";
import { BookOpen, Copy, KeyRound } from "lucide-react";
import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useTranslations, useLocale } from "next-intl";

const MAX_ACTIVE_KEYS = 5;
const CARD = "rounded-xl border border-[#E5E7EB] bg-white p-4";

const formatDate = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(
    locale === "ar" ? "ar" : locale === "fr" ? "fr-FR" : "en-GB",
    { dateStyle: "medium", timeStyle: "short" },
  ).format(new Date(iso));

export default function ApiPage() {
  const t = useTranslations("Api");
  const locale = useLocale();
  const rtl = locale === "ar";

  const { accessToken } = useAuth();
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [name, setName] = useState("");
  const [newKey, setNewKey] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [toRevoke, setToRevoke] = useState<ApiKey | null>(null);

  const limitReached = keys.filter((item) => !item.revokedAt).length >= MAX_ACTIVE_KEYS;

  const load = useCallback(async () => {
    if (!accessToken) return;
    try {
      setKeys(await getApiKeys(accessToken));
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    load();
  }, [load]);

  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!accessToken || !name.trim()) return;
    setBusy(true);
    try {
      const created = await createApiKey(accessToken, name.trim());
      setNewKey(created.key);
      setName("");
      toast.success(t("createdSuccess"));
      await load();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function revoke(item: ApiKey) {
    if (!accessToken) return;
    setBusy(true);
    try {
      await revokeApiKey(accessToken, item.id);
      toast.success(t("revokedSuccess"));
      await load();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
      setToRevoke(null);
    }
  }

  async function copyKey() {
    try {
      await navigator.clipboard.writeText(newKey);
      toast.success(t("copied"));
    } catch {
      toast.error(t("copyError"));
    }
  }

  return (
    <div dir={rtl ? "rtl" : "ltr"} className="flex flex-col gap-6 p-4 lg:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#111111]">{t("title")}</h1>
          <p className="text-sm text-[#6B7280]">{t("description")}</p>
        </div>
        <Link href="/developers/docs" className="inline-flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-medium hover:bg-[#F3F4F6]">
          <BookOpen className="h-4 w-4" /> {t("docs")}
        </Link>
      </header>

      <form onSubmit={create} className={`${CARD} flex flex-col gap-3 sm:flex-row sm:items-end`}>
        <label className="flex flex-1 flex-col gap-2 text-sm font-medium">
          {t("projectName")}
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            maxLength={60}
            placeholder={t("projectPlaceholder")}
            className="rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-3 font-normal focus:outline-none focus:ring-2 focus:ring-[#0055FF]"
          />
        </label>
        <button type="submit" disabled={busy || limitReached || !name.trim()} className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0055FF] px-5 py-3 text-sm font-medium text-white hover:bg-[#0044CC] disabled:opacity-50">
          <KeyRound className="h-4 w-4" /> {t("createKey")}
        </button>
      </form>

      {limitReached && (
        <p className="text-sm text-[#B45309]">
          {t("limitReached", { count: MAX_ACTIVE_KEYS })}
        </p>
      )}

      {newKey && (
        <div role="status" className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-4">
          <p className="text-sm font-semibold text-[#047857]">{t("copyKeyWarning")}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <code className="min-w-0 flex-1 break-all rounded-lg bg-white p-3 text-sm">{newKey}</code>
            <button type="button" onClick={copyKey} className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#111111] px-4 py-2 text-sm text-white">
              <Copy className="h-4 w-4" /> {t("copy")}
            </button>
            <button type="button" onClick={() => setNewKey("")} className="cursor-pointer px-2 text-sm underline">
              {t("done")}
            </button>
          </div>
        </div>
      )}

      <section className={CARD}>
        <h2 className="mb-3 text-lg font-bold">{t("keysTitle")}</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-[#E5E7EB] text-[#6B7280]">
              <tr>
                {[t("name"), t("apiKey"), t("created"), t("status"), t("actions")].map((title) => (
                  <th key={title} className="px-3 py-2 font-medium">{title}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {keys.map((item) => {
                const active = !item.revokedAt;
                return (
                  <tr key={item.id} className="border-b border-[#F3F4F6]">
                    <td className="px-3 py-3 font-medium">{item.name}</td>
                    <td className="px-3 py-3 font-mono text-[#6B7280]">tl_••••••••••••</td>
                    <td className="px-3 py-3">{formatDate(item.createdAt, locale)}</td>
                    <td className="px-3 py-3">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${active ? "bg-[#ECFDF5] text-[#047857]" : "bg-[#F3F4F6] text-[#6B7280]"}`}>
                        {active ? t("active") : t("revoked")}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      {active ? (
                        <button type="button" onClick={() => setToRevoke(item)} disabled={busy} className="cursor-pointer font-medium text-[#DC2626] hover:underline disabled:opacity-50">
                          {t("revoke")}
                        </button>
                      ) : (
                        <span className="text-[#9CA3AF]">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!keys.length && (
          <p className="py-6 text-center text-sm text-[#6B7280]">
            {loading ? t("loading") : t("empty")}
          </p>
        )}
      </section>

      {toRevoke && (
        <dialog
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
          onClose={() => setToRevoke(null)}
          aria-labelledby="revoke-title"
          className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl bg-white p-6 text-[#111111] shadow-xl backdrop:bg-black/50"
        >
          <h2 id="revoke-title" className="text-lg font-bold">{t("revokeTitle")}</h2>
          <p className="mt-2 break-words text-sm text-[#6B7280]">
            {t("revokeDescription", { name: toRevoke.name })}
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" autoFocus onClick={() => setToRevoke(null)} disabled={busy} className="cursor-pointer rounded-lg border border-[#E5E7EB] px-4 py-2 text-sm font-medium hover:bg-[#F3F4F6] disabled:opacity-50">
              {t("cancel")}
            </button>
            <button type="button" onClick={() => revoke(toRevoke)} disabled={busy} className="cursor-pointer rounded-lg bg-[#DC2626] px-4 py-2 text-sm font-medium text-white hover:bg-[#B91C1C] disabled:opacity-50">
              {busy ? t("revoking") : t("revoke")}
            </button>
          </div>
        </dialog>
      )}
    </div>
  );
}

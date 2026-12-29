
"use client";

import { useAuth } from "@/context/AuthContext";
import { buyTicket, createTicket, getSections, getTickets } from "@/lib/api/tickets";
import { MatchTicket, Order } from "@/types/ticket";
import { Download, ShoppingBag, Ticket } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { useTranslations, useLocale } from "next-intl";

const CARD = "rounded-xl border border-[#E5E7EB] bg-white";
const INPUT =
  "w-full rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-3 focus:outline-none focus:ring-2 focus:ring-[#0055FF]";
const KICKOFFS = ["16:00", "18:00", "20:00", "22:00"];

const formatDate = (value: string, locale = "en") =>
  new Intl.DateTimeFormat(
    locale === "ar" ? "ar" : locale === "fr" ? "fr-FR" : "en-GB",
    {
      weekday: "short",
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    },
  ).format(new Date(value));

const escapeHtml = (value: unknown) =>
  String(value ?? "").replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

// YYYY-MM-DD in local time
const dayKey = (date: Date) => date.toLocaleDateString("en-CA");

const chip = (active: boolean) =>
  `shrink-0 cursor-pointer rounded-lg border px-3 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40 ${
    active ? "border-[#0055FF] bg-[#0055FF] text-white" : "border-[#E5E7EB] bg-white hover:bg-[#EFF6FF]"
  }`;

type KickoffProps = {
  day: string;
  time: string;
  setDay: (value: string) => void;
  setTime: (value: string) => void;
  t: ReturnType<typeof useTranslations>;
};

function KickoffPicker({ day, time, setDay, setTime, t }: KickoffProps) {
  const locale = useLocale();

  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i);
    const label =
      i === 0
        ? t("today")
        : i === 1
          ? t("tomorrow")
          : date.toLocaleDateString(
              locale === "ar" ? "ar" : locale === "fr" ? "fr-FR" : "en-GB",
              { weekday: "short", day: "numeric" },
            );
    return { key: dayKey(date), label };
  });

  const isPast = (value: string) => !!day && new Date(`${day}T${value}`) <= new Date();

  return (
    <fieldset className="flex min-w-0 flex-col gap-3">
      <legend className="mb-2 text-sm font-medium">{t("matchDateTime")}</legend>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {days.map((d) => (
          <button key={d.key} type="button" aria-pressed={day === d.key} onClick={() => setDay(d.key)} className={chip(day === d.key)}>
            {d.label}
          </button>
        ))}
        <input type="date" aria-label={t("otherDate")} min={dayKey(new Date())} value={day} onChange={(e) => setDay(e.target.value)} className={`${INPUT} !w-auto shrink-0 !p-2`} />
      </div>

      <div className="flex flex-wrap gap-2">
        {KICKOFFS.map((value) => (
          <button key={value} type="button" aria-pressed={time === value} disabled={isPast(value)} onClick={() => setTime(value)} className={chip(time === value)}>
            {value}
          </button>
        ))}
        <input type="time" aria-label={t("otherTime")} value={time} onChange={(e) => setTime(e.target.value)} className={`${INPUT} !w-auto !p-2`} />
      </div>

      {day && time && (
        <p role="status" className={`text-sm font-medium ${isPast(time) ? "text-[#DC2626]" : "text-[#047857]"}`}>
          {isPast(time) ? t("timePassed") : `${t("kickoff")}: ${formatDate(`${day}T${time}`, locale)}`}
        </p>
      )}
    </fieldset>
  );
}

function Teams({ home, away }: { home: string; away: string }) {
  return (
    <>
      {home} <span className="text-[#FF4D00]">VS</span> {away}
    </>
  );
}

export default function TicketsPage() {
  const t = useTranslations("Tickets");
  const locale = useLocale();
  const rtl = locale === "ar";

  const { accessToken, user } = useAuth();
  const [tickets, setTickets] = useState<MatchTicket[]>([]);
  const [sections, setSections] = useState<string[]>([]);
  const [order, setOrder] = useState<Order | null>(null);
  const [boughtIds, setBoughtIds] = useState<string[]>([]);
  const [day, setDay] = useState("");
  const [time, setTime] = useState("");
  const [busy, setBusy] = useState(false);
  const qrRef = useRef<HTMLDivElement>(null);
  const storageKey = user?.id ? `bought_tickets_${user.id}` : null;

  useEffect(() => {
    if (!storageKey) return;
    try {
      setBoughtIds(JSON.parse(localStorage.getItem(storageKey) || "[]"));
    } catch {
      setBoughtIds([]);
    }
  }, [storageKey]);

  const load = useCallback(async () => {
    if (!accessToken) return;
    try {
      const [list, names] = await Promise.all([getTickets(accessToken), getSections(accessToken)]);
      setTickets(list);
      setSections(names);
    } catch (error) {
      toast.error((error as Error).message);
    }
  }, [accessToken]);

  useEffect(() => {
    load();
  }, [load]);

  // Shared busy state, error toast and reload
  async function run(action: () => Promise<void>) {
    setBusy(true);
    try {
      await action();
      await load();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function postTicket(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!accessToken) return;
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const startsAt = new Date(`${day}T${time}`);
    if (!day || !time || !(startsAt > new Date())) {
      toast.error(t("chooseFutureDate"));
      return;
    }

    run(async () => {
      await createTicket(accessToken, {
        homeTeam: data.homeTeam,
        awayTeam: data.awayTeam,
        section: data.section,
        price: Number(data.price),
        startsAt: startsAt.toISOString(),
      });
      form.reset();
      setDay("");
      setTime("");
      toast.success(t("ticketPublished"));
    });
  }

  function buy(id: string) {
    if (!accessToken) return;
    run(async () => {
      const created = await buyTicket(accessToken, id);
      setOrder(created);
      const next = [...new Set([...boughtIds, created.ticket.id || id])];
      setBoughtIds(next);
      try {
        if (storageKey) localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Storage is optional
      }
      toast.success(t("ticketReserved"));
    });
  }

  function downloadPdf() {
    const svg = qrRef.current?.querySelector("svg");
    if (!order || !svg) return;
    const win = window.open("", "_blank", "width=600,height=750");
    if (!win) {
      toast.error(t("allowPopups"));
      return;
    }
    const ticket = order.ticket;
    const title = `${escapeHtml(ticket.homeTeam)} VS ${escapeHtml(ticket.awayTeam)}`;

    win.document.write(`<!doctype html>
      <meta charset="utf-8">
      <title>Ticket - ${title}</title>
      <style>
        @page { size: A4; margin: 20mm }
        body { font-family: Arial, sans-serif; color: #111; text-align: center }
        main { max-width: 440px; margin: auto; padding: 24px; border: 1.5px solid #e5e7eb; border-radius: 16px }
        b { color: #05f }
      </style>
      <main>
        <b>${escapeHtml(ticket.clubName || "MATCH TICKET")}</b>
        <h2>${title}</h2>
        <p>Date: ${escapeHtml(formatDate(ticket.startsAt, locale))}</p>
        <p>Section: ${escapeHtml(ticket.section)}</p>
        <p>Order ID: ${escapeHtml(order.id)}</p>
        <h3>${escapeHtml(ticket.price)} MAD</h3>
        ${svg.outerHTML}
        <p><small>${escapeHtml(order.qrCode)}</small></p>
      </main>
      <script>onload = () => { focus(); print(); };</script>`);
    win.document.close();
  }

  return (
    <div dir={rtl ? "rtl" : "ltr"} className="flex flex-col gap-6 p-4 lg:p-6">
      {user?.role === "CLUB" && (
        <form onSubmit={postTicket} className={`${CARD} flex flex-col gap-4 p-4`}>
          <div>
            <h2 className="text-lg font-bold">{t("sellTickets")}</h2>
            <p className="text-sm text-[#6B7280]">{t("publishDescription")}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <input name="homeTeam" required aria-label={t("homeTeam")} placeholder={t("homeTeam")} className={INPUT} />
            <input name="awayTeam" required aria-label={t("awayTeam")} placeholder={t("awayTeam")} className={INPUT} />
            <select name="section" required defaultValue="" aria-label={t("section")} className={INPUT}>
              <option value="" disabled>{t("selectSection")}</option>
              {sections.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
            <input name="price" type="number" min="1" step="1" required aria-label={t("priceLabel")} placeholder={t("pricePlaceholder")} className={INPUT} />
          </div>
          <KickoffPicker day={day} time={time} setDay={setDay} setTime={setTime} t={t} />
          <button type="submit" disabled={busy} className="cursor-pointer self-end rounded-lg bg-[#FF4D00] px-5 py-2 font-medium text-white hover:bg-[#E64500] disabled:opacity-50">
            {t("publishTicket")}
          </button>
        </form>
      )}

      {order && (
        <div className={`${CARD} flex flex-col items-center gap-3 p-5`}>
          <span className="rounded-full bg-[#ECFDF5] px-3 py-1 text-xs font-semibold text-[#047857]">{t("ticketConfirmed")}</span>
          <p className="font-bold">
            <Teams home={order.ticket.homeTeam} away={order.ticket.awayTeam} />
          </p>
          <p className="text-xs text-[#6B7280]">
            {formatDate(order.ticket.startsAt, locale)}, {order.ticket.section}
          </p>
          <div ref={qrRef}>
            <QRCodeSVG value={order.qrCode} size={180} />
          </div>
          <button type="button" onClick={downloadPdf} className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#111111] px-4 py-2 text-sm font-medium text-white">
            <Download className="h-4 w-4" /> {t("downloadPdf")}
          </button>
        </div>
      )}

      {tickets.length === 0 ? (
        <div className="flex flex-col items-center p-10">
          <ShoppingBag className="mb-4 h-12 w-12 text-[#FF4D00]" />
          <h2 className="text-xl font-semibold">{t("noTickets")}</h2>
        </div>
      ) : (
        <section className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 lg:gap-6 xl:grid-cols-5">
          {tickets.map((item) => {
            const bought = boughtIds.includes(item.id);
            const soldOut = item.sold >= item.capacity;
            return (
              <article key={item.id} className={`${CARD} flex flex-col gap-3 p-4`}>
                <div className="flex justify-center rounded-lg bg-[#EFF6FF] p-6">
                  <Ticket className="h-12 w-12 text-[#0055FF]" />
                </div>
                <div className="text-xs text-[#6B7280]">
                  <p className="font-semibold text-[#0055FF]">{item.clubName}</p>
                  <h3 className="text-base font-bold text-[#111111]">
                    <Teams home={item.homeTeam} away={item.awayTeam} />
                  </h3>
                  <p className="font-medium">{formatDate(item.startsAt, locale)}</p>
                  <p>{item.section}</p>
                </div>
                <div className="mt-auto flex items-center justify-between gap-2">
                  <p className="font-bold">{item.price} MAD</p>
                  {user?.role === "FAN" && (
                    <button
                      type="button"
                      onClick={() => buy(item.id)}
                      disabled={busy || soldOut || bought}
                      className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-medium text-white disabled:cursor-default disabled:opacity-70 ${bought ? "bg-[#16A34A]" : "bg-[#0055FF] hover:bg-[#0044CC]"}`}
                    >
                      {bought ? t("bought") : soldOut ? t("soldOut") : t("buy")}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}

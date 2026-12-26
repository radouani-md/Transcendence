"use client";

import { useAuth } from "@/context/AuthContext";
import { buyTicket, createTicket, getSections, getTickets } from "@/lib/api/tickets";
import { MatchTicket, Order } from "@/types/ticket";
import { ShoppingBag, Ticket } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";

const INPUT_CLASS =
  "w-full rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-3 focus:outline-none focus:ring-2 focus:ring-[#0055FF]";
const LABEL_CLASS = "flex flex-col gap-2 text-sm font-medium text-[#111111]";

export default function TicketsPage() {
  const { accessToken, user } = useAuth();
  const [tickets, setTickets] = useState<MatchTicket[]>([]);
  const [sections, setSections] = useState<string[]>([]);
  const [order, setOrder] = useState<Order | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!accessToken) return;
    try {
      const [list, names] = await Promise.all([
        getTickets(accessToken),
        getSections(accessToken),
      ]);
      setTickets(list);
      setSections(names);
    } catch (error) {
      toast.error((error as Error).message);
    }
  }, [accessToken]);

  useEffect(() => {
    load();
  }, [load]);

  async function postTicket(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!accessToken) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    try {
      await createTicket(accessToken, {
        homeTeam: String(data.get("homeTeam")),
        awayTeam: String(data.get("awayTeam")),
        startsAt: new Date(String(data.get("startsAt"))).toISOString(),
        section: String(data.get("section")),
        price: Number(data.get("price")),
      });
      form.reset();
      toast.success("Ticket published");
      await load();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function buy(id: string) {
    if (!accessToken) return;
    setBusy(true);
    try {
      setOrder(await buyTicket(accessToken, id));
      toast.success("Ticket reserved");
      await load();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      {user?.role === "CLUB" && (
        <form onSubmit={postTicket} className="flex w-full flex-col gap-4 rounded-xl border border-[#E5E7EB] bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="shrink-0 rounded-xl bg-[#EFF6FF] p-4">
              <Ticket className="h-5 w-5 text-[#0055FF]" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Sell tickets</h2>
              <p className="text-sm text-[#6B7280]">Publish tickets for your next match</p>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2 sm:flex-row">
            <input name="homeTeam" required aria-label="Home team" placeholder="Home team" className={INPUT_CLASS} />
            <span className="shrink-0 font-bold text-[#FF4D00]">VS</span>
            <input name="awayTeam" required aria-label="Away team" placeholder="Away team" className={INPUT_CLASS} />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className={LABEL_CLASS}>
              Date
              <input name="startsAt" type="datetime-local" required className={INPUT_CLASS} />
            </label>
            <label className={LABEL_CLASS}>
              Section
              <select name="section" required defaultValue="" className={INPUT_CLASS}>
                <option value="" disabled>Select a section</option>
                {sections.map((name) => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
            </label>
            <label className={LABEL_CLASS}>
              Price (MAD)
              <input name="price" type="number" min="1" step="1" required placeholder="Enter the price" className={INPUT_CLASS} />
            </label>
          </div>

          <button type="submit" disabled={busy} className="cursor-pointer self-end rounded-lg bg-[#FF4D00] px-5 py-2 font-medium text-white hover:bg-[#E64500] disabled:opacity-50">
            Submit
          </button>
        </form>
      )}

      {order && (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-[#E5E7EB] bg-white p-4">
          <p className="font-bold">{order.ticket.homeTeam} VS {order.ticket.awayTeam}</p>
          <QRCodeSVG value={order.qrCode} size={180} />
        </div>
      )}

      {tickets.length === 0 ? (
        <div className="flex flex-col items-center p-10 text-center">
          <ShoppingBag className="mb-4 h-12 w-12 text-[#FF4D00]" />
          <h2 className="text-xl font-semibold text-[#111111]">No tickets yet</h2>
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 lg:gap-6 xl:grid-cols-5">
          {tickets.map((item) => (
            <article key={item.id} className="flex flex-col gap-3 rounded-xl border border-[#E5E7EB] bg-white p-4">
              <div className="flex justify-center rounded-lg bg-[#EFF6FF] p-6">
                <Ticket className="h-12 w-12 text-[#0055FF]" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#0055FF]">{item.clubName}</p>
                <h3 className="font-bold text-[#111111]">
                  {item.homeTeam} <span className="text-[#FF4D00]">VS</span> {item.awayTeam}
                </h3>
                <p className="text-xs text-[#6B7280]">{new Date(item.startsAt).toLocaleString()}</p>
                <p className="text-xs text-[#6B7280]">{item.section}</p>
              </div>
              <div className="mt-auto flex items-center justify-between gap-2">
                <p className="font-bold text-[#111111]">{item.price} MAD</p>
                {user?.role === "FAN" && (
                  <button type="button" onClick={() => buy(item.id)} disabled={busy || item.sold >= item.capacity} className="cursor-pointer rounded-lg bg-[#0055FF] px-4 py-2 text-sm font-medium text-white hover:bg-[#0044CC] disabled:opacity-50">
                    {item.sold >= item.capacity ? "Sold out" : "Buy"}
                  </button>
                )}
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
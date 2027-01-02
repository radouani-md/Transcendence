import { BadRequestException, ConflictException, ForbiddenException, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createHmac } from "crypto";
import { AuthUser } from "../auth/auth.guard";
import { PrismaService } from "../prisma/prisma.service";
import { CreateTicketDto } from "./create-ticket.dto";
import { SECTIONS } from "./sections";

@Injectable()
export class TicketsService {
  constructor(private readonly prisma: PrismaService, private readonly config: ConfigService) {}

  list() {
    return this.prisma.ticket.findMany({
      where: { startsAt: { gt: new Date() } },
      orderBy: { startsAt: "asc" },
    });
  }

  create(user: AuthUser, dto: CreateTicketDto) {
    if (user.role !== "CLUB") throw new ForbiddenException("Clubs only");
    if (new Date(dto.startsAt) <= new Date()) throw new BadRequestException("Date must be in the future");
    if (dto.price > 50000)
      throw new BadRequestException("Price too large");
    return this.prisma.ticket.create({
      data: {
        ...dto,
        startsAt: new Date(dto.startsAt),
        clubId: String(user.sub),
        clubName: user.username ?? dto.homeTeam,
        capacity: SECTIONS[dto.section],
      },
    });
  }

  async buy(user: AuthUser, ticketId: string) {
    if (user.role !== "FAN") throw new ForbiddenException("Fans only");
    const order = await this.prisma.$transaction(async (tx) => {
      // atomic: never sells more than the capacity
      const { count } = await tx.ticket.updateMany({
        where: { id: ticketId, startsAt: { gt: new Date() }, sold: { lt: tx.ticket.fields.capacity } },
        data: { sold: { increment: 1 } },
      });
      if (!count) throw new ConflictException("Ticket not available");
      return tx.order.create({ data: { ticketId, userId: String(user.sub) }, include: { ticket: true } });
    });
    return this.withQr(order);
  }

  async myOrders(user: AuthUser) {
    const orders = await this.prisma.order.findMany({
      where: { userId: String(user.sub) },
      include: { ticket: true },
      orderBy: { createdAt: "desc" },
    });
    return orders.map((o) => this.withQr(o));
  }

  private withQr<T extends { id: string }>(order: T) {
    const signature = createHmac("sha256", this.config.getOrThrow<string>("QR_SECRET"))
      .update(order.id)
      .digest("hex");
    return { ...order, qrCode: `${order.id}.${signature}` };
  }
}

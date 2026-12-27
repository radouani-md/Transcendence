import { Body, Controller, Get, Param, Post, Req, UseGuards } from "@nestjs/common";
import { AuthGuard, AuthUser } from "../auth/auth.guard";
import { CreateTicketDto } from "./create-ticket.dto";
import { SECTIONS } from "./sections";
import { TicketsService } from "./tickets.service";

@UseGuards(AuthGuard)
@Controller("tickets")
export class TicketsController {
  constructor(private readonly tickets: TicketsService) {}

  @Get() list() {
    return this.tickets.list();
  }

  @Get("sections") sections() {
    return Object.keys(SECTIONS);
  }

  @Get("orders/mine") myOrders(@Req() req: { user: AuthUser }) {
    return this.tickets.myOrders(req.user);
  }

  @Post() create(@Req() req: { user: AuthUser }, @Body() dto: CreateTicketDto) {
    return this.tickets.create(req.user, dto);
  }

  @Post(":id/purchase") buy(@Req() req: { user: AuthUser }, @Param("id") id: string) {
    return this.tickets.buy(req.user, id);
  }
}

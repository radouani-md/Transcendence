import { CreateTicket, MatchTicket, Order } from "@/types/ticket";

const API_URL = "/ticket-api";

async function getError(response: Response, fallback: string) {
    const data = await response.json().catch(() => null);
    return new Error([data?.message ?? fallback].flat().join(", "));
}

export async function getTickets(token: string | null): Promise<MatchTicket[]> {
    const response = await fetch(`${API_URL}/tickets`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
    });

    if (!response.ok) {
        throw await getError(response, "Failed to fetch tickets");
    }

    return response.json();
}

export async function getSections(token: string | null): Promise<string[]> {
    const response = await fetch(`${API_URL}/tickets/sections`, {
        headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
        throw await getError(response, "Failed to fetch sections");
    }

    return response.json();
}

export async function createTicket(token: string | null, data: CreateTicket): Promise<MatchTicket> {
    const response = await fetch(`${API_URL}/tickets`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        throw await getError(response, "Failed to create ticket");
    }

    return response.json();
}

export async function buyTicket(token: string | null, ticketId: string): Promise<Order> {
    const response = await fetch(`${API_URL}/tickets/${encodeURIComponent(ticketId)}/purchase`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
        throw await getError(response, "Failed to buy ticket");
    }

    return response.json();
}
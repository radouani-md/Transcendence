export interface MatchTicket {
    id: string;
    clubName: string;
    homeTeam: string;
    awayTeam: string;
    startsAt: string;
    section: string;
    price: number;
    capacity: number;
    sold: number;
}

export interface CreateTicket {
    homeTeam: string;
    awayTeam: string;
    startsAt: string;
    section: string;
    price: number;
}

export interface Order {
    id: string;
    qrCode: string;
    ticket: MatchTicket;
}
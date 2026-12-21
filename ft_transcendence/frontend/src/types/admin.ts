

export type CreateUser = {
    username: string;
    fullName: string;
    email: string;
    password: string;
    role: "FAN" | "CLUB";
};

export type User = {
    id: string;
    username: string;
    email: string;
    role: "FAN" | "CLUB" | "ADMIN";
};
export type AdminUser = {
    id: string;
    username: string;
    email: string;
    role: "FAN" | "CLUB" | "ADMIN";
};

export type UserAdResponse = {
    users: AdminUser[];
    hasMoreUsers: boolean;
    nextCursor: string | null;
};

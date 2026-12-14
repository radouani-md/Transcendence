

export type CreateUser = {
    username: string;
    fullname: string;
    email: string;
    password: string;
    role: "FAN" | "CLUB";
};

export type User = {
    id: number;
    username: string;
    email: string;
    role: "FAN" | "CLUB" | "ADMIN";
};
export type AdminUser = {
    id: number;
    username: string;
    email: string;
    role: "FAN" | "CLUB" | "ADMIN";
};

export type UserAdResponse = {
    users: AdminUser[];
};
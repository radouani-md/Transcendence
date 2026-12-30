'use client'
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
// import { cn } from "cn";
import { createUserAD, deleteUser, getAdminUsers, updateUsername } from "@/lib/api/admin";
import { CreateUser, User, UserAdResponse } from "@/types/admin";
import { Users, Shield, UserRound, Sheet, X, Search, Plus, Pencil, Trash2, Router } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { AdminUser } from "@/types/admin";
import type { SubmitEvent } from "react";
import { toast } from "react-toastify";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { DeleteAccontAuth } from "@/lib/api/setting";



export default function AdminPage() {

    const { accessToken, isLoading, user } = useAuth();
    const [search, setSearch] = useState("");
    const [editUsername, setEditUsername] = useState("");
    const [showAddUser, setShowAddUser] = useState(false);
    const [users, setUsers] = useState<User[]>([]);
    const [userToEdit, setUserToEdit] = useState<User | null>(null);
    const [userToDelete, setUserToDelete] = useState<User | null>(null);
    const t = useTranslations();
    const router = useRouter();
    const [nextCursor, setNextCursor] = useState<string | null>(null);
    const [hasMoreUsers, setHasMoreUsers] = useState(false);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    const loadingRef = useRef(false);
    const observerRef = useRef<HTMLDivElement | null>(null);

    const roleLabels = {
        CLUB: t("roleClub"),
        FAN: t("roleFan"),
        ADMIN: t("roleAdmin"),
    };
    const [newUser, setNewUser] = useState<CreateUser>({
        username: "",
        fullName: "",
        email: "",
        password: "",
        role: "FAN"
    });




    async function loadMoreUsers() {
        if (
            !accessToken ||
            isLoading ||
            isFetching ||
            !hasMoreUsers ||
            !nextCursor ||
            loadingRef.current
        ) return;

        loadingRef.current = true;
        setIsLoadingMore(true);

        try {
            const data = await getAdminUsers(accessToken, nextCursor);
            setUsers((prev) => {
                const newUsers = data.users.filter(
                    (user) => !prev.some((p) => p.id === user.id)
                );

                return [...prev, ...newUsers];
            });

            setNextCursor(data.nextCursor);
            setHasMoreUsers(data.hasMoreUsers);

        } catch (error) {
            console.error("Failed to fetch users:", error);
            setHasMoreUsers(false);
        } finally {
            loadingRef.current = false;
            setIsLoadingMore(false);
        }
    }



    useEffect(() => {
        if (!accessToken || isLoading) return;

        let cancelled = false;

        async function fetchUsers() {
            loadingRef.current = true;

            try {
                const data: UserAdResponse = await getAdminUsers(accessToken);
                if (cancelled) return;

                setUsers(data.users);
                setNextCursor(data.nextCursor);
                setHasMoreUsers(data.hasMoreUsers)
            } catch (error) {
                console.error("Failed to fetch users:", error);
            }
            finally {
                loadingRef.current = false;
                if (!cancelled) {
                    setIsFetching(false);
                }
            }
        }

        if (accessToken) {
            fetchUsers();
        }
    }, [accessToken]);

    useEffect(() => {
        const element = observerRef.current;

        if (
            !element ||
            !accessToken ||
            isLoading ||
            isFetching ||
            isLoadingMore ||
            !hasMoreUsers ||
            !nextCursor
        ) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting && !loadingRef.current) {
                    loadMoreUsers();
                }
            },
            {
                threshold: 0.1,
            }
        );

        observer.observe(element);

        return () => observer.disconnect();

    }, [
        accessToken,
        isLoading,
        isFetching,
        isLoadingMore,
        hasMoreUsers,
        nextCursor,
    ]);


    const handleUpdateUsername = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!userToEdit || !accessToken || isLoading) return;

        const username = editUsername.trim();

        if (!username) {
            toast.info(t("usernameRequiredToast"));
            return;
        }

        try {
            await updateUsername(accessToken, userToEdit.id, username);

            setUsers(prev =>
                prev.map(user =>
                    user.id === userToEdit.id
                        ? { ...user, username }
                        : user
                )
            );

            setUserToEdit(null);
            toast.success(t("usernameUpdatedToast"));
        } catch (error) {
            toast.error(t("updateUsernameFailedToast"));
        }
    };

    const handleOpenEdit = (user: AdminUser) => {
        setUserToEdit(user);
        setEditUsername(user.username);
    };

    const filteredUsers = users.filter((user) =>
        (user.username ?? "").toLowerCase().includes(search.toLowerCase()) ||
        (user.email ?? "").toLowerCase().includes(search.toLowerCase())
    );

    const handelCreateUser = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!accessToken || isLoading) return;
        if (newUser.fullName.length > 30 || newUser.username.length > 30 || newUser.email.length > 150){
            toast.info(t("fieldsTooLongToast"))
            return ;
        }
        

        try {
            const result = await createUserAD(accessToken, newUser);
            toast.success(t("userCreatedToast"));
            setShowAddUser(false);
            setNewUser({
                username: "",
                fullName: "",
                email: "",
                password: "",
                role: "FAN"
            })
            console.log("User created successfully");
            // router.refresh();
            // window.location.reload();
            setShowAddUser(false);
        } catch (error) {
            // console.error("Failed to create user:", error);
            setShowAddUser(false);
            toast.error(t("createUserFailedToast"));

        }
    };
    const confirmDelete = (user: AdminUser) => {
        toast(
            ({ closeToast }) => (
                <div>
                    <p className="text-black"> {t("delete")} {user.username ?? user.email}?</p>

                    <p className="text-black"> {t("deletePostWarning")} </p>

                    <div className="flex gap-2 mt-4">
                        <button className="cursor-pointer px-3 py-2 rounded-lg hover:bg-[#e6e0e0]" onClick={closeToast}>
                            {t("cancel")}
                        </button>

                        <button
                            onClick={() => handleDeleteUser(user.id, closeToast)}
                            className="bg-red-500 text-white px-3 py-2 rounded-lg cursor-pointer hover:bg-[#fb2c36d2]"
                        >
                            {t("delete")}
                        </button>
                    </div>
                </div>
            ),
            {
                position: "bottom-right",
                autoClose: false,
                closeButton: false
            }
        );
    };
    const handleDeleteUser = async (
        userId: string,
        closeToast: () => void
    ) => {
        try {
            await deleteUser(accessToken, userId);
            setUsers(prev => prev.filter(user => user.id !== userId));

            toast.success(t("userDeletedToast"));
            closeToast();
        } catch (error) {
            toast.error(t("deleteUserFailedToast"));
        }
    };


    return (
        <div className="flex flex-col gap-6 p-4 lg:p-6">
            <h1 className="text-2xl font-bold text-[#111111]">
                {t("adminDashboard")}
            </h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl border border-[#E5E7EB] p-5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm text-[#6B7280]">
                            {t("totalUsers")}
                        </h2>

                        <Users className="w-6 h-6 text-[#0055FF]" />
                    </div>

                    <p className="text-3xl font-bold text-[#111111] mt-2">
                        {users.filter(user => user.role !== "ADMIN").length}
                    </p>
                </div>
                <div className="bg-white rounded-xl border border-[#E5E7EB] p-5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm text-[#6B7280]">
                            {t("clubs")}
                        </h2>

                        <Shield className="w-6 h-6 text-[#0055FF]" />
                    </div>

                    <p className="text-3xl font-bold text-[#111111] mt-2">
                        {users.filter(user => user.role === "CLUB").length}
                    </p>
                </div>
                <div className="bg-white rounded-xl border border-[#E5E7EB] p-5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm text-[#6B7280]">
                            {t("fans")}
                        </h2>

                        <UserRound className="w-6 h-6 text-[#0055FF]" />
                    </div>

                    <p className="text-3xl font-bold text-[#111111] mt-2">
                        {users.filter(user => user.role === "FAN").length}
                    </p>
                </div>
            </div>
            <div className="bg-white rounded-xl border border-[#E5E7EB] p-5 mt-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-semibold text-[#111111]">
                            {t("userManagement")}
                        </h2>

                        <p className="text-sm text-[#6B7280] mt-1">
                            {t("userManagementDescription")}
                        </p>
                    </div>

                    <Users className="w-6 h-6 text-[#0055FF]" />
                </div>
                <div className="flex flex-col sm:flex-row gap-3 mt-6">

                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6B7280]" />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder={t("searchUsersPlaceholder")}
                            className="w-full pl-10 pr-4 py-2.5 border border-[#E5E7EB] rounded-lg outline-none focus:border-[#0055FF]"
                        />
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowAddUser(true)}
                        className="flex items-center justify-center gap-2 bg-[#0055FF] text-white px-4 py-2.5 rounded-lg hover:bg-[#0044CC] cursor-pointer"
                    >
                        <Plus className="w-5 h-5" />
                        {t("addUser")}
                    </button>

                </div>
                <div className="mt-6 overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-[#F9FAFB]">
                            <tr>
                                <th className="px-4 py-3 text-sm font-semibold text-[#6B7280]">
                                    {t("user")}
                                </th>

                                <th className="px-4 py-3 text-sm font-semibold text-[#6B7280]">
                                    {t("accountType")}
                                </th>

                                <th className="px-4 py-3 text-sm font-semibold text-[#6B7280]">
                                    {t("actions")}
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredUsers.filter((user) => user.role !== "ADMIN").map((user) => (
                                <tr
                                    key={user.id}
                                    className="border-b border-[#E5E7EB] hover:bg-[#F9FAFB]"
                                >
                                    <td className="px-4 py-4">
                                        <p className="font-medium text-[#111111]">
                                            {user.username}
                                        </p>

                                        <p className="text-sm text-[#6B7280]">
                                            {user.email}
                                        </p>
                                    </td>

                                    <td className="px-4 py-4">
                                        {roleLabels[user.role]}
                                    </td>

                                    <td className="px-4 py-4">
                                        <div className="flex items-center gap-4">
                                            <button
                                                type="button"
                                                aria-label={`Edit ${user.username}`}
                                                onClick={() => handleOpenEdit(user)}
                                            >
                                                <Pencil className="w-5 h-5 text-[#0055FF] cursor-pointer" />
                                            </button>

                                            <button
                                                type="button"
                                                aria-label={`Delete ${user.username}`}
                                                onClick={() => confirmDelete(user)}
                                                className="cursor-pointer"
                                            >
                                                <Trash2 className="w-5 h-5 text-[#EF4444]" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <div ref={observerRef} className="h-1 w-full" />

                </div>
            </div>

            <Dialog
                open={showAddUser}
                onOpenChange={setShowAddUser}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>{t("addUser")}</DialogTitle>
                        <DialogDescription>
                            {t("addUserDescription")}
                        </DialogDescription>
                    </DialogHeader>
                    {showAddUser && (
                        <form onSubmit={handelCreateUser}>
                            <div className="mt-6">
                                <label className="block text-sm font-medium text-[#111111] mb-2" htmlFor="user-username">
                                    {t("fullName")}
                                </label>

                                <input
                                    type="text"
                                    required
                                    value={newUser.fullName}
                                    onChange={(e) =>
                                        setNewUser({
                                            ...newUser,
                                            fullName: e.target.value,
                                        })
                                    }
                                    id="user-fullName"
                                    placeholder={t("fullNamePlaceholder")}
                                    max={40}
                                    className={`w-full px-4 py-3 border bg-white border-[#E5E7EB] rounded-lg outline-none ${newUser.fullName.length > 30 ? "border border-[#EF4444]" : "focus:ring-1 focus:ring-[#0055FF]"} transition-colors focus:bg-white`}
                                />
                            </div>
                            <div className="mt-6">
                                <label className="block text-sm font-medium text-[#111111] mb-2" htmlFor="user-username">
                                    {t("username")}
                                </label>

                                <input
                                    type="text"
                                    required
                                    value={newUser.username}
                                    onChange={(e) =>
                                        setNewUser({
                                            ...newUser,
                                            username: e.target.value,
                                        })
                                    }
                                    id="user-username"
                                    placeholder={t("usernamePlaceholder")}
                                    max={40}
                                    className={`w-full px-4 py-3 border bg-white border-[#E5E7EB] rounded-lg outline-none ${newUser.username.length > 30 ? "border border-[#EF4444]" : "focus:ring-1 focus:ring-[#0055FF]"} transition-colors focus:bg-white`}
                                />
                            </div>
                            <div className="mt-4">
                                <label className="block text-sm font-medium text-[#111111] mb-2" htmlFor="user-email">
                                    {t("email")}
                                </label>

                                <input
                                    id="user-email"
                                    required
                                    type="email"
                                    value={newUser.email}
                                    onChange={(e) =>
                                        setNewUser({
                                            ...newUser,
                                            email: e.target.value,
                                        })
                                    }
                                    placeholder={t("emailPlaceholder")}
                                    className={`w-full px-4 py-3 border bg-white border-[#E5E7EB] rounded-lg outline-none ${newUser.email.length > 150 ? "border border-[#EF4444]" : "focus:ring-1 focus:ring-[#0055FF]"} transition-colors focus:bg-white`}
                                />
                            </div>
                            <div className="mt-4">
                                <label
                                    htmlFor="user-password"
                                    className="block text-sm font-medium text-[#111111] mb-2"
                                >
                                    {t("password")}
                                </label>

                                <input
                                    type="password"
                                    required
                                    id="user-password"
                                    value={newUser.password}
                                    onChange={(e) =>
                                        setNewUser({
                                            ...newUser,
                                            password: e.target.value,
                                        })
                                    }
                                    placeholder={t("passwordPlaceholder")}
                                    className="w-full px-4 py-3 border bg-white border-[#E5E7EB] rounded-lg outline-none focus:border-[#0055FF] transition-colors focus:bg-white"
                                />
                            </div>
                            <div className="mt-4">
                                <label
                                    htmlFor="role"
                                    className="block text-sm font-medium text-[#111111] mb-2"
                                >
                                    {t("accountType")}
                                </label>

                                <select
                                    id="role"
                                    value={newUser.role}
                                    onChange={(e) =>
                                        setNewUser({
                                            ...newUser,
                                            role: e.target.value as CreateUser["role"],
                                        })
                                    }
                                    className="w-full px-4 py-3 border border-[#E5E7EB] rounded-lg outline-none focus:border-[#0055FF] bg-white"
                                >
                                    <option value="FAN">{t("roleFan")}</option>
                                    <option value="CLUB">{t("roleClub")}</option>
                                </select>
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowAddUser(false)}
                                    className="px-4 py-2 border border-[#E5E7EB] rounded-lg cursor-pointer"
                                >
                                    {t("cancel")}
                                </button>

                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-[#0055FF] text-white rounded-lg hover:bg-[#0044CC] cursor-pointer"
                                >
                                    {t("createUser")}
                                </button>
                            </div>

                        </form>
                    )}
                </DialogContent>
            </Dialog>
            <Dialog
                open={userToEdit !== null}
                onOpenChange={(open) => {
                    if (!open) setUserToEdit(null);
                }}
            >
                <DialogContent className="sm:max-w-md"
                >
                    <DialogHeader>
                        <DialogTitle> {t("editUser")}</DialogTitle>
                        <DialogDescription>
                            {t("editUser")} {userToEdit?.username}.
                        </DialogDescription>
                    </DialogHeader>

                    {userToEdit && (
                        <form onSubmit={handleUpdateUsername}>
                            <div className="mt-4">
                                <label
                                    htmlFor="edit-username"
                                    className="block text-sm font-medium mb-2"
                                >
                                    {t("username")}
                                </label>

                                <input
                                    id="edit-username"
                                    type="text"
                                    value={editUsername ?? ""}
                                    onChange={(e) => setEditUsername(e.target.value)}
                                    maxLength={30}
                                    required
                                    className="w-full px-4 py-3 border bg-white border-[#E5E7EB] rounded-lg outline-none focus:border-[#0055FF] transition-colors focus:bg-white"
                                />
                            </div>

                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setUserToEdit(null)}
                                    className="px-4 py-2 cursor-pointer border border-[#E5E7EB] rounded-lg"
                                >
                                    {t("cancel")}
                                </button>

                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-[#0055FF] cursor-pointer text-white rounded-lg"
                                >
                                    {t("saveChanges")}
                                </button>
                            </div>
                        </form>
                    )}
                </DialogContent>
            </Dialog>
        </div >
    );
}
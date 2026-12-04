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
import { Users, Shield, UserRound, Sheet, X, Search, Plus, Pencil, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { AdminUser } from "@/types/admin";
import type { SubmitEvent } from "react";
import { toast } from "react-toastify";



export default function AdminPage() {

    const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjQsInJvbGUiOiJBRE1JTiIsImlhdCI6MTc5NjMxNTU3NCwiZXhwIjoxNzk2NDAxOTc0fQ.zZHTbZgQD0KeVXIcFoCX4jXd3OumNmO_dyLn6X50nVk";
    const [search, setSearch] = useState("");
    const [editUsername, setEditUsername] = useState("");
    const [showAddUser, setShowAddUser] = useState(false);
    const [users, setUsers] = useState<User[]>([]);
    const [userToEdit, setUserToEdit] = useState<User | null>(null);
    const [userToDelete, setUserToDelete] = useState<User | null>(null);
    const [newUser, setNewUser] = useState<CreateUser>({
        username: "",
        email: "",
        password: "",
        role: "FAN",
    });



    const handleUpdateUsername = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!userToEdit || !token) return;

        const username = editUsername.trim();

        if (!username) {
            toast.error("Username cannot be empty");
            return;
        }

        try {
            await updateUsername(token, userToEdit.id, username);

            setUsers(prev =>
                prev.map(user =>
                    user.id === userToEdit.id
                        ? { ...user, username }
                        : user
                )
            );

            setUserToEdit(null);
            toast.success("Username updated successfully");
        } catch (error) {
            toast.error("Failed to update username");
        }
    };

    const handleOpenEdit = (user: AdminUser) => {
        setUserToEdit(user);
        setEditUsername(user.username);
    };
    useEffect(() => {
        async function fetchUsers() {
            try {
                const data = await getAdminUsers(token);
                console.log("API response:", data);
                console.log("Users:", data.users);

                setUsers(data.users);
            } catch (error) {
                console.error("Failed to fetch users:", error);
            }
        }

        if (token) {
            fetchUsers();
        }
    }, [token]);

    const filteredUsers = users.filter((user) =>
        (user.username ?? "").toLowerCase().includes(search.toLowerCase()) ||
        (user.email ?? "").toLowerCase().includes(search.toLowerCase())
    );

    const handelCreateUser = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        try {
            const result = await createUserAD(token, newUser);
            toast.success("User has been added successfully!");
            setShowAddUser(false);
            setNewUser({
                username: "",
                email: "",
                password: "",
                role: "FAN"
            })
            console.log("User created successfully");

            setShowAddUser(false);
        } catch (error) {
            // console.error("Failed to create user:", error);
            setShowAddUser(false);
            toast.error("Can't add user !");

        }
    };
    const confirmDelete = (user: AdminUser) => {
        toast(
            ({ closeToast }) => (
                <div>
                    <p className="text-black">Delete {user.username ?? user.email}?</p>

                    <p className="text-black">This action cannot be undone.</p>

                    <div className="flex gap-2 mt-4">
                        <button className="cursor-pointer px-3 py-2 rounded-lg hover:bg-[#e6e0e0]" onClick={closeToast}>
                            Cancel
                        </button>

                        <button
                            onClick={() => handleDeleteUser(user.id, closeToast)}
                            className="bg-red-500 text-white px-3 py-2 rounded-lg cursor-pointer hover:bg-[#fb2c36d2]"
                        >
                            Delete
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
        userId: number,
        closeToast: () => void
    ) => {
        try {
            await deleteUser(token, userId);

            setUsers(prev => prev.filter(user => user.id !== userId));

            toast.success("User deleted successfully");
            closeToast();
        } catch (error) {
            toast.error("Failed to delete user");
        }
    };


    return (
        <div className="flex flex-col gap-6 p-4 lg:p-6">
            <h1 className="text-2xl font-bold text-[#111111]">
                Admin Dashboard
            </h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl border border-[#E5E7EB] p-5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm text-[#6B7280]">
                            Total Users
                        </h2>

                        <Users className="w-6 h-6 text-[#0055FF]" />
                    </div>

                    <p className="text-3xl font-bold text-[#111111] mt-2">
                        {users.length}
                    </p>
                </div>
                <div className="bg-white rounded-xl border border-[#E5E7EB] p-5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm text-[#6B7280]">
                            Clubs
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
                            Fans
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
                            Users Management
                        </h2>

                        <p className="text-sm text-[#6B7280] mt-1">
                            Manage registered users and clubs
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
                            placeholder="Search users..."
                            className="w-full pl-10 pr-4 py-2.5 border border-[#E5E7EB] rounded-lg outline-none focus:border-[#0055FF]"
                        />
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowAddUser(true)}
                        className="flex items-center justify-center gap-2 bg-[#0055FF] text-white px-4 py-2.5 rounded-lg hover:bg-[#0044CC] cursor-pointer"
                    >
                        <Plus className="w-5 h-5" />
                        Add User
                    </button>

                </div>
                <div className="mt-6 overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-[#F9FAFB]">
                            <tr>
                                <th className="px-4 py-3 text-sm font-semibold text-[#6B7280]">
                                    User
                                </th>

                                <th className="px-4 py-3 text-sm font-semibold text-[#6B7280]">
                                    Type
                                </th>

                                <th className="px-4 py-3 text-sm font-semibold text-[#6B7280]">
                                    Actions
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredUsers.map((user) => (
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
                                        {user.role}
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
                </div>
            </div>

            <Dialog
                open={showAddUser}
                onOpenChange={setShowAddUser}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Add User</DialogTitle>
                        <DialogDescription>
                            Add user's information.
                        </DialogDescription>
                    </DialogHeader>
                    {showAddUser && (
                        <form onSubmit={handelCreateUser}>
                            <div className="mt-6">
                                <label className="block text-sm font-medium text-[#111111] mb-2" htmlFor="user-username">
                                    Username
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
                                    placeholder="Enter username"
                                    className="w-full px-4 py-3 border bg-white border-[#E5E7EB] rounded-lg outline-none focus:border-[#0055FF] transition-colors focus:bg-white"
                                />
                            </div>
                            <div className="mt-4">
                                <label className="block text-sm font-medium text-[#111111] mb-2" htmlFor="user-email">
                                    Email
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
                                    placeholder="Enter email"
                                    className="w-full px-4 py-3 border bg-white border-[#E5E7EB] rounded-lg outline-none focus:border-[#0055FF] transition-colors focus:bg-white"
                                />
                            </div>
                            <div className="mt-4">
                                <label
                                    htmlFor="user-password"
                                    className="block text-sm font-medium text-[#111111] mb-2"
                                >
                                    Password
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
                                    placeholder="Enter password"
                                    className="w-full px-4 py-3 border bg-white border-[#E5E7EB] rounded-lg outline-none focus:border-[#0055FF] transition-colors focus:bg-white"
                                />
                            </div>
                            <div className="mt-4">
                                <label
                                    htmlFor="role"
                                    className="block text-sm font-medium text-[#111111] mb-2"
                                >
                                    Account Type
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
                                    <option value="FAN">Fan</option>
                                    <option value="CLUB">Club</option>
                                </select>
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowAddUser(false)}
                                    className="px-4 py-2 border border-[#E5E7EB] rounded-lg cursor-pointer"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-[#0055FF] text-white rounded-lg hover:bg-[#0044CC] cursor-pointer"
                                >
                                    Create User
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
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Edit User</DialogTitle>
                        <DialogDescription>
                            Update the username {userToEdit?.username}.
                        </DialogDescription>
                    </DialogHeader>

                    {userToEdit && (
                        <form onSubmit={handleUpdateUsername}>
                            <div className="mt-4">
                                <label
                                    htmlFor="edit-username"
                                    className="block text-sm font-medium mb-2"
                                >
                                    Username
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
                                    className="px-4 py-2 border border-[#E5E7EB] rounded-lg"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-[#0055FF] text-white rounded-lg"
                                >
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    )}
                </DialogContent>
            </Dialog>
        </div >
    );
}
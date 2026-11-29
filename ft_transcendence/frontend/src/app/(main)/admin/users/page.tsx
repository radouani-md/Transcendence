"use client";

import { useState } from "react";

export default function UsersPage() {
  const [users, setUsers] = useState([
    {
      id: 1,
      name: "coffe",
      email: "coffe@example.com",
      role: "Admin",
      status: "Active",
    },
    {
      id: 2,
      name: "books",
      email: "books@example.com",
      role: "User",
      status: "Active",
    },
    {
      id: 3,
      name: "rain",
      email: "rain@example.com",
      role: "Moderator",
      status: "Inactive",
    },
  ]);

  function handleDelete(userId: number) {
    setUsers(users.filter((user) => user.id !== userId));
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-3xl font-bold text-gray-900">User Management</h1>

        <p className="mt-2 text-gray-500">
          Manage users, roles, and permissions across FanZone.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-gray-500">Total Users</p>
            <h2 className="mt-2 text-3xl font-bold text-gray-900">128</h2>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-gray-500">Active Users</p>
            <h2 className="mt-2 text-3xl font-bold text-green-600">96</h2>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-gray-500">Administrators</p>
            <h2 className="mt-2 text-3xl font-bold text-blue-600">5</h2>
          </div>
        </div>

        <div className="mt-10 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-200 p-6">
            <h2 className="text-xl font-bold text-gray-900">All Users</h2>

            <p className="mt-1 text-sm text-gray-500">
              View and manage all registered users.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-6 py-4 font-semibold">User</th>
                  <th className="px-6 py-4 font-semibold">Email</th>
                  <th className="px-6 py-4 font-semibold">Role</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-t border-gray-200">
                    <td className="px-6 py-4 font-medium text-gray-900">
                      {user.name}
                    </td>

                    <td className="px-6 py-4 text-gray-600">{user.email}</td>

                    <td className="px-6 py-4 text-gray-600">{user.role}</td>

                    <td className="px-6 py-4">{user.status}</td>

                    <td className="px-6 py-4">
                      <button
                        type="button"
                        onClick={() => handleDelete(user.id)}
                        className="font-semibold text-red-600 hover:text-red-800"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}

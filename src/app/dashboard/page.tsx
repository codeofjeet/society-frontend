
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  Building2,
  Users,
  Wallet,
  LogOut
} from "lucide-react";

import {
  api,
  getAccessToken,
  setAccessToken
} from "@/lib/api";

// User interface
interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: "admin" | "accountant" | "resident";
}

// Current user API response
interface MeResponse {
  success: boolean;
  data: User;
}

// Refresh token API response
interface RefreshResponse {
  success: boolean;
  message: string;
  data: {
    accessToken: string;
  };
}

export default function DashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const token = getAccessToken();

        // Refresh access token if missing
        if (!token) {
          const refreshResponse =
            await api.post<RefreshResponse>(
              "/auth/refresh"
            );

          setAccessToken(
            refreshResponse.data.accessToken
          );
        }

        // Get current logged-in user
        const response = await api.get<MeResponse>(
          "/auth/me"
        );

        setUser(response.data);

      } catch (error) {
        console.error("Dashboard authentication error:", error);

        setAccessToken(null);

        router.replace("/login");

      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [router]);

  // Logout
  const handleLogout = async () => {
    try {
      await api.post<{ success: boolean }>(
        "/auth/logout"
      );
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setAccessToken(null);
      setUser(null);
      router.replace("/login");
    }
  };

  // Loading screen
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <p className="text-slate-600 font-medium">
          Loading dashboard...
        </p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6">

      {/* Header */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">

        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Society Dashboard
          </h1>

          <p className="text-slate-500 mt-1">
            Welcome, {user.name}
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-2 rounded-lg hover:bg-slate-50 transition"
        >
          <LogOut size={18} />
          Logout
        </button>

      </header>

      {/* Dashboard Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">

          <Building2 className="text-blue-600 mb-3" size={28} />

          <h3 className="text-slate-500 text-sm">
            Total Flats
          </h3>

          <p className="text-2xl font-bold text-slate-800 mt-1">
            --
          </p>

        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">

          <Users className="text-green-600 mb-3" size={28} />

          <h3 className="text-slate-500 text-sm">
            Total Members
          </h3>

          <p className="text-2xl font-bold text-slate-800 mt-1">
            --
          </p>

        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">

          <Wallet className="text-purple-600 mb-3" size={28} />

          <h3 className="text-slate-500 text-sm">
            Society Balance
          </h3>

          <p className="text-2xl font-bold text-slate-800 mt-1">
            --
          </p>

        </div>

      </div>

      {/* Account Information */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 mt-6">

        <h2 className="font-semibold text-lg text-slate-800">
          Account Information
        </h2>

        <div className="mt-4 space-y-3">

          <p className="text-slate-600">
            <span className="font-medium text-slate-800">
              Name:
            </span>{" "}
            {user.name}
          </p>

          <p className="text-slate-600">
            <span className="font-medium text-slate-800">
              Email:
            </span>{" "}
            {user.email}
          </p>

          <p className="text-slate-600">
            <span className="font-medium text-slate-800">
              Phone:
            </span>{" "}
            {user.phone || "Not provided"}
          </p>

          <p className="text-slate-600 capitalize">
            <span className="font-medium text-slate-800">
              Role:
            </span>{" "}
            {user.role}
          </p>

        </div>

      </div>


{/* Society Management Modules */}

<div className="mt-6">

  <h2 className="text-lg font-semibold text-slate-800 mb-4">
    Society Management
  </h2>

  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

    {/* Society Profile Card */}

    <Link
      href="/dashboard/society"
      className="group block rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
        <Building2 size={25} />
      </div>

      <h3 className="text-lg font-bold text-slate-800">
        Society Profile
      </h3>

      <p className="mt-2 text-sm text-slate-500">
        View and manage society information, address and contact details.
      </p>

      <span className="mt-4 inline-block text-sm font-semibold text-blue-600">
        Manage Society →
      </span>
    </Link>

  </div>

</div>


    </main>
  );
}

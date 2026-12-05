
"use client";

import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";
import Link from "next/link";

import {
  Building2,
  ArrowLeft,
  Pencil,
  Save,
  X,
  MapPin,
  Phone,
  Mail,
  Hash,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  Home,
} from "lucide-react";

import { api } from "@/lib/api";

// ==========================================
// SOCIETY TYPES
// ==========================================

interface Society {
  _id?: string;
  name: string;
  registrationNumber: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  contactNumber: string;
  email: string;
  totalFlats: number;
  isActive?: boolean;
}

type SocietyField =
  | "name"
  | "registrationNumber"
  | "address"
  | "city"
  | "state"
  | "pincode"
  | "contactNumber"
  | "email"
  | "totalFlats";

interface SocietyResponse {
  success: boolean;
  message: string;
  data: Society | null;
}

// ==========================================
// INITIAL FORM DATA
// ==========================================

const initialForm: Society = {
  name: "",
  registrationNumber: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  contactNumber: "",
  email: "",
  totalFlats: 0,
};

// ==========================================
// SOCIETY PROFILE PAGE
// ==========================================

export default function SocietyProfilePage() {
  const [society, setSociety] = useState<Society>(initialForm);

  const [originalSociety, setOriginalSociety] =
    useState<Society>(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ==========================================
  // LOAD SOCIETY PROFILE
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    const loadSociety = async () => {
      try {
        const response = await api.get<SocietyResponse>(
          "/society/profile"
        );

        if (cancelled) return;

        if (response.success && response.data) {
          setSociety(response.data);
          setOriginalSociety(response.data);
          setIsEditing(false);
        } else {
          setSociety(initialForm);
          setOriginalSociety(initialForm);
          setIsEditing(true);
        }
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load society profile"
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadSociety();

    return () => {
      cancelled = true;
    };
  }, []);

  // ==========================================
  // HANDLE INPUT CHANGE
  // ==========================================

  const handleChange = (
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = e.target;

    const field = name as SocietyField;

    setSociety((prev) => ({
      ...prev,
      [field]:
        field === "totalFlats"
          ? Number(value)
          : value,
    }));
  };

  // ==========================================
  // CANCEL EDITING
  // ==========================================

  const handleCancel = () => {
    setSociety(originalSociety);
    setIsEditing(false);
    setError("");
    setSuccess("");
  };

  // ==========================================
  // SAVE SOCIETY PROFILE
  // ==========================================

  const handleSave = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        name: society.name.trim(),
        registrationNumber: society.registrationNumber.trim(),
        address: society.address.trim(),
        city: society.city.trim(),
        state: society.state.trim(),
        pincode: society.pincode.trim(),
        contactNumber: society.contactNumber.trim(),
        email: society.email.trim(),
        totalFlats: society.totalFlats,
      };

      const response = await api.put<SocietyResponse>(
        "/society/profile",
        payload
      );

      if (!response.success) {
        throw new Error(
          response.message || "Failed to save society profile"
        );
      }

      // Update local state
      const savedSociety = response.data ?? {
        ...society,
        ...payload,
      };

      setSociety(savedSociety);
      setOriginalSociety(savedSociety);
      setIsEditing(false);

      setSuccess(
        response.message || "Society profile saved successfully"
      );

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while saving"
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // REUSABLE INPUT COMPONENT
  // ==========================================

  const renderInput = (
    label: string,
    name: SocietyField,
    placeholder: string,
    type: string = "text",
    icon?: ReactNode
  ) => (
    <div className="space-y-2">

      <label
        htmlFor={name}
        className="block text-sm font-semibold text-slate-700"
      >
        {label}
      </label>

      <div className="relative">

        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            {icon}
          </div>
        )}

        <input
          id={name}
          name={name}
          type={type}
          placeholder={placeholder}
          value={String(society[name] ?? "")}
          onChange={handleChange}
          disabled={!isEditing}
          required={
            name !== "registrationNumber" &&
            name !== "email"
          }
          min={type === "number" ? 1 : undefined}
          max={name === "totalFlats" ? 49 : undefined}
          className={`w-full rounded-xl border py-3 text-sm outline-none transition
            ${icon ? "pl-10 pr-4" : "px-4"}
            ${
              isEditing
                ? "border-slate-300 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                : "border-slate-200 bg-slate-50 text-slate-600"
            }
            disabled:cursor-not-allowed`}
        />

      </div>
    </div>
  );

  // ==========================================
  // LOADING SCREEN
  // ==========================================

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">

        <div className="text-center">

          <LoaderCircle
            size={38}
            className="mx-auto animate-spin text-blue-600"
          />

          <p className="mt-3 text-sm text-slate-500">
            Loading society profile...
          </p>

        </div>
      </div>
    );
  }

  // ==========================================
  // MAIN PAGE
  // ==========================================

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">

      <div className="mx-auto max-w-5xl">

        {/* PAGE HEADER */}

        <div className="mb-7">

          <Link
            href="/dashboard"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

            <div className="flex items-center gap-3">

              <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                <Building2 size={25} />
              </div>

              <div>

                <h1 className="text-2xl font-bold text-slate-800">
                  Society Profile
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                  Manage your society information
                </p>

              </div>

            </div>

            {!isEditing && (
              <button
                type="button"
                onClick={() => {
                  setIsEditing(true);
                  setSuccess("");
                  setError("");
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                <Pencil size={17} />
                Edit Profile
              </button>
            )}

          </div>
        </div>

        {/* SUCCESS MESSAGE */}

        {success && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">

            <CheckCircle2 size={19} />

            {success}

          </div>
        )}

        {/* ERROR MESSAGE */}

        {error && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">

            <AlertCircle size={19} />

            {error}

          </div>
        )}

        {/* SOCIETY FORM */}

        <form onSubmit={handleSave}>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            {/* BASIC INFORMATION */}

            <div className="border-b border-slate-200 p-5 md:p-7">

              <div className="mb-6">

                <h2 className="text-lg font-bold text-slate-800">
                  Basic Information
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Basic details about your residential society
                </p>

              </div>

              <div className="grid gap-5 md:grid-cols-2">

                {renderInput(
                  "Society Name",
                  "name",
                  "Enter society name",
                  "text",
                  <Building2 size={17} />
                )}

                {renderInput(
                  "Registration Number",
                  "registrationNumber",
                  "Enter registration number",
                  "text",
                  <Hash size={17} />
                )}

                {renderInput(
                  "Total Flats",
                  "totalFlats",
                  "Enter total flats",
                  "number",
                  <Home size={17} />
                )}

              </div>

            </div>

            {/* ADDRESS INFORMATION */}

            <div className="border-b border-slate-200 p-5 md:p-7">

              <div className="mb-6">

                <h2 className="text-lg font-bold text-slate-800">
                  Address Information
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Registered address of your society
                </p>

              </div>

              <div className="grid gap-5 md:grid-cols-2">

                <div className="md:col-span-2">

                  {renderInput(
                    "Complete Address",
                    "address",
                    "Enter complete address",
                    "text",
                    <MapPin size={17} />
                  )}

                </div>

                {renderInput(
                  "City",
                  "city",
                  "Enter city"
                )}

                {renderInput(
                  "State",
                  "state",
                  "Enter state"
                )}

                {renderInput(
                  "Pincode",
                  "pincode",
                  "Enter pincode"
                )}

              </div>

            </div>

            {/* CONTACT INFORMATION */}

            <div className="p-5 md:p-7">

              <div className="mb-6">

                <h2 className="text-lg font-bold text-slate-800">
                  Contact Information
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Society contact details
                </p>

              </div>

              <div className="grid gap-5 md:grid-cols-2">

                {renderInput(
                  "Contact Number",
                  "contactNumber",
                  "Enter contact number",
                  "tel",
                  <Phone size={17} />
                )}

                {renderInput(
                  "Email Address",
                  "email",
                  "Enter email address",
                  "email",
                  <Mail size={17} />
                )}

              </div>

            </div>

            {/* FORM ACTIONS */}

            {isEditing && (
              <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-200 bg-slate-50 p-5 sm:flex-row md:px-7">

                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                >
                  <X size={17} />
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >

                  {saving ? (
                    <>
                      <LoaderCircle
                        size={17}
                        className="animate-spin"
                      />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={17} />
                      Save Changes
                    </>
                  )}

                </button>

              </div>
            )}

          </div>

        </form>

        {/* FOOTER */}

        <div className="mt-5 flex items-center gap-2 text-xs text-slate-400">

          <Building2 size={15} />

          Society Management System

        </div>

      </div>
    </div>
  );
}

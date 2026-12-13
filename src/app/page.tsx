"use client";

import { useEffect, useRef, useState } from "react";

type Server = {
  id: string;
  name: string;
  ip_address: string;
  environment: string;
  description: string | null;
  created_at: string;
};

export default function Home() {
  const [servers, setServers] = useState<Server[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [name, setName] = useState("");
  const [ipAddress, setIpAddress] = useState("");
  const [environment, setEnvironment] = useState("development");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState("Register New Server");

  const submitting = useRef(false);

  async function fetchServers() {
    try {
      const response = await fetch("/api/servers");

      if (!response.ok) {
        throw new Error("Failed to fetch servers");
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || "API error");
      }

      setServers(data.servers);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Unable to load servers");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchServers();
  }, []);

  function handleEdit(server: Server) {
    setEditingId(server.id);

    setName(server.name);
    setIpAddress(server.ip_address);
    setEnvironment(server.environment);
    setDescription(server.description || "");

    setFormTitle("Edit Server");
    setMessage("");
    setError("");
  }

  function handleCancelEdit() {
    setEditingId(null);
    setName("");
    setIpAddress("");
    setEnvironment("development");
    setDescription("");
    setFormTitle("Register New Server");
    setMessage("");
    setError("");
  }

  async function handleDelete(server: Server) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${server.name}`,
    );

    if (!confirmed) return;

    setMessage("");
    setError("");

    try {
      const response = await fetch(`/api/servers/${server.id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || " Failed to delete server");
      }

      setMessage("Server deleted successfully");

      await fetchServers();
    } catch (err) {
      console.error(err);

      setError(err instanceof Error ? err.message : "Somthing went wrong");
    }
  }

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting.current) return;
    submitting.current = true;

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        editingId ? `/api/servers/${editingId}` : "/api/servers",
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            ip_address: ipAddress,
            environment,
            description,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to create server");
      }

      setMessage(
        editingId
          ? "Server updated successfully"
          : "Server created successfully",
      );

      setName("");
      setIpAddress("");
      setEnvironment("development");
      setDescription("");

      setEditingId(null);
      setFormTitle("Register New Server");

      await fetchServers();
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      submitting.current = false;
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 p-8 text-slate-900">
      <header className="mb-8">
        <h1 className="text-3xl font-bold">ServerDesk</h1>
        <p className="mt-2 text-slate-500">Server Management Dashboard</p>
      </header>

      <section className="mb-8 grid gap-5 md:grid-cols-3">
        <StatCard title="Total Servers" value={servers.length} />
        <StatCard title="Monitoring Enabled" value={0} />
        <StatCard title="Monitoring Pending" value={servers.length} />
      </section>

      <section className="mb-8 rounded-xl bg-white p-6 shadow-sm">
        <h2 className="mb-5 text-xl font-semibold">{formTitle}</h2>

        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
          <input
            type="text"
            placeholder="Server Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            maxLength={100}
            className="rounded-lg border border-slate-300 p-3"
          />

          <input
            type="text"
            placeholder="IP Address"
            value={ipAddress}
            onChange={(e) => setIpAddress(e.target.value)}
            required
            className="rounded-lg border border-slate-300 p-3"
          />

          <select
            value={environment}
            onChange={(e) => setEnvironment(e.target.value)}
            className="rounded-lg border border-slate-300 p-3"
          >
            <option value="development">Development</option>
            <option value="production">Production</option>
            <option value="database">Database</option>
          </select>

          <input
            type="text"
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="flex-1 rounded-lg border border-slate-300 p-3"
          />

          <div className="flex gap-3 md:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-lg bg-blue-600 p-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving
                ? editingId
                  ? "Updating..."
                  : "Saving..."
                : editingId
                  ? "Save Changes"
                  : "Add Server"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="flex-1 rounded-lg bg-slate-500 p-3 font-medium text-white hover:bg-slate-600"
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>

        {message && <p className="mt-4 text-green-600">{message}</p>}

        {error && <p className="mt-4 text-red-600">{error}</p>}
      </section>

      <section className="rounded-xl bg-white p-6 shadow-sm">
        <h2 className="mb-5 text-xl font-semibold">Server List</h2>

        {loading && <p>Loading servers...</p>}

        {!loading && !error && (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b text-slate-500">
                <th className="p-3">Name</th>
                <th className="p-3">IP Address</th>
                <th className="p-3">Environment</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>

            <tbody>
              {servers.map((server) => (
                <tr key={server.id} className="border-b">
                  <td className="p-3">{server.name}</td>
                  <td className="p-3">{server.ip_address}</td>
                  <td className="p-3">{server.environment}</td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(server)}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(server)}
                        className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {servers.length === 0 && (
                <tr>
                  <td colSpan={3} className="p-3 text-slate-500">
                    No servers registered.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}

function StatCard({ title, value }: { title: string; value: number }) {
  return (
    <div className="rounded-xl bg-white p-6 shadow-sm">
      <p className="text-slate-500">{title}</p>
      <h2 className="mt-2 text-3xl font-bold">{value}</h2>
    </div>
  );
}

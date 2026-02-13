"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function Dashboard() {
  const [user, setUser] = useState<any>(null);
  const [bookmarks, setBookmarks] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState("");
  const bookmarksPerPage = 5;

  const router = useRouter();

  // Auth
  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        router.push("/");
      } else {
        setUser(data.user);
      }
    };
    getUser();
  }, [router]);

  // Fetch
  const fetchBookmarks = async (userId: string) => {
    const { data, error } = await supabase
      .from("bookmarks")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setBookmarks(data);
    }
  };

  useEffect(() => {
    if (user) {
      fetchBookmarks(user.id);
    }
  }, [user]);

  // Create
  const addBookmark = async () => {
    setError("");

    if (!title.trim() || !url.trim()) {
      setError("Both Title and URL are required.");
      return;
    }

    const urlPattern = /^(https?:\/\/)/i;
    if (!urlPattern.test(url)) {
      setError("URL must start with http:// or https://");
      return;
    }

    const { error } = await supabase.from("bookmarks").insert([
      {
        title,
        url,
        user_id: user.id,
      },
    ]);

    if (!error) {
      setTitle("");
      setUrl("");
    }
  };

  // Delete
  const deleteBookmark = async (id: string) => {
    await supabase.from("bookmarks").delete().eq("id", id);
  };

  // Clear
  const clearAll = async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete all bookmarks? This action cannot be undone."
    );
    if (!confirmDelete) return;

    await supabase.from("bookmarks").delete().eq("user_id", user.id);
  };

  // Realtime
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel(`bookmarks-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "bookmarks",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            setBookmarks((prev) => [payload.new, ...prev]);
          }

          if (payload.eventType === "DELETE") {
            setBookmarks((prev) =>
              prev.filter((b) => b.id !== payload.old.id)
            );
          }

          if (payload.eventType === "UPDATE") {
            setBookmarks((prev) =>
              prev.map((b) =>
                b.id === payload.new.id ? payload.new : b
              )
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  // Logout
  const logout = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  // Pagination
  const indexOfLast = currentPage * bookmarksPerPage;
  const indexOfFirst = indexOfLast - bookmarksPerPage;
  const currentBookmarks = bookmarks.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(bookmarks.length / bookmarksPerPage);

  return (
    <div
      className={`min-h-screen transition-all duration-300 ${
        darkMode ? "bg-gray-900 text-white" : "bg-gray-100 text-black"
      }`}
    >
      <div className="p-8 max-w-3xl mx-auto">

        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            {user && (
              <p className="text-sm opacity-70 mt-1">
                Welcome, {user.email}
              </p>
            )}
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="px-4 py-2 rounded bg-indigo-600 text-white cursor-pointer"
            >
              Toggle Theme
            </button>

            <button
              onClick={logout}
              className="px-4 py-2 rounded bg-red-600 text-white cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Form */}
        <div
          className={`p-6 rounded-lg shadow mb-6 ${
            darkMode ? "bg-gray-800" : "bg-white"
          }`}
        >
          <div className="flex flex-col md:flex-row gap-3">
            <input
              className="border p-3 rounded w-full bg-transparent"
              placeholder="Bookmark Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <input
              className="border p-3 rounded w-full bg-transparent"
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
            <button
              onClick={addBookmark}
              className="bg-blue-600 text-white px-5 rounded cursor-pointer"
            >
              Add
            </button>
          </div>

          {error && (
            <p className="text-red-500 text-sm mt-3">{error}</p>
          )}
        </div>

        {/* Clear Button */}
        {bookmarks.length > 0 && (
          <div className="flex justify-end mb-4">
            <button
              onClick={clearAll}
              className="text-sm text-red-600 border border-red-600 px-4 py-2 rounded cursor-pointer hover:bg-red-600 hover:text-white transition"
            >
              Clear All
            </button>
          </div>
        )}

        {/* Content */}
        {bookmarks.length === 0 ? (
          <div
            className={`text-center p-10 rounded-lg ${
              darkMode ? "bg-gray-800" : "bg-white"
            }`}
          >
            <p className="text-lg font-medium">
              Your bookmark list is empty.
            </p>
            <p className="text-sm opacity-70 mt-2">
              Add your first bookmark using the form above.
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {currentBookmarks.map((bookmark) => (
                <div
                  key={bookmark.id}
                  className={`p-4 rounded-lg shadow flex justify-between items-center ${
                    darkMode ? "bg-gray-800" : "bg-white"
                  }`}
                >
                  <a
                    href={bookmark.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    {bookmark.title}
                  </a>

                  <button
                    onClick={() => deleteBookmark(bookmark.id)}
                    className="text-red-600 cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex justify-center mt-8 gap-4">
                <button
                  disabled={currentPage === 1}
                  onClick={() =>
                    setCurrentPage((prev) => prev - 1)
                  }
                  className="px-4 py-2 bg-gray-400 rounded disabled:opacity-50 cursor-pointer"
                >
                  Prev
                </button>

                <span className="px-4 py-2 font-medium">
                  {currentPage} / {totalPages}
                </span>

                <button
                  disabled={currentPage === totalPages}
                  onClick={() =>
                    setCurrentPage((prev) => prev + 1)
                  }
                  className="px-4 py-2 bg-gray-400 rounded disabled:opacity-50 cursor-pointer"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

"use client";

import { supabase } from "@/lib/supabase";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  // Check Session
  useEffect(() => {
    const checkSession = async () => {
      const { data } = await supabase.auth.getSession();

      if (data.session) {
        router.replace("/dashboard");
      } else {
        setLoading(false);
      }
    };

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session) {
        router.replace("/dashboard");
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [router]);

  // Login
  const login = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    });
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center text-lg font-medium">
        Checking authentication...
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen transition-all duration-300 ${
        darkMode ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-900"
      }`}
    >
      {/* Header */}
      <header className="flex justify-between items-center px-8 py-6 max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold tracking-tight">
          Bookmark Manager
        </h1>

        <button
          onClick={() => setDarkMode(!darkMode)}
          className="px-4 py-2 bg-indigo-600 text-white rounded cursor-pointer hover:opacity-90 transition"
        >
          Toggle Theme
        </button>
      </header>

      {/* Welcome Section */}
      <section className="text-center pt-10">
        <p className="text-sm uppercase tracking-wide opacity-60">
          Welcome to
        </p>
        <h2 className="text-4xl font-bold mt-2">
          Your Personal Bookmark Workspace
        </h2>
      </section>

      {/* HERO SECTION */}
      <section className="px-8 py-20 text-center max-w-5xl mx-auto">
        <p className="text-lg opacity-70 max-w-2xl mx-auto mb-10 leading-relaxed">
          A modern full-stack application built with Next.js and Supabase.
          Manage your bookmarks with realtime updates, multi-tab synchronization,
          secure authentication, and a clean responsive interface.
        </p>

        <button
          onClick={login}
          className="bg-black text-white px-8 py-4 rounded-lg text-lg hover:opacity-80 transition cursor-pointer"
        >
          Sign in with Google
        </button>
      </section>

      {/* FEATURES SECTION */}
      <section
        className={`py-20 px-8 ${
          darkMode ? "bg-gray-800" : "bg-white"
        }`}
      >
        <div className="max-w-6xl mx-auto text-center mb-12">
          <h3 className="text-3xl font-bold">Core Features</h3>
        </div>

        <div className="grid md:grid-cols-3 gap-10 max-w-6xl mx-auto">

          <div
            className={`p-6 shadow rounded-lg ${
              darkMode ? "bg-gray-700" : "bg-gray-50"
            }`}
          >
            <h4 className="text-xl font-semibold mb-3">
              Realtime Synchronization
            </h4>
            <p className="opacity-70 leading-relaxed">
              Bookmarks update instantly across multiple tabs
              using Supabase realtime subscriptions.
            </p>
          </div>

          <div
            className={`p-6 shadow rounded-lg ${
              darkMode ? "bg-gray-700" : "bg-gray-50"
            }`}
          >
            <h4 className="text-xl font-semibold mb-3">
              Secure Google Authentication
            </h4>
            <p className="opacity-70 leading-relaxed">
              OAuth authentication powered by Supabase with
              automatic session handling and secure logout synchronization.
            </p>
          </div>

          <div
            className={`p-6 shadow rounded-lg ${
              darkMode ? "bg-gray-700" : "bg-gray-50"
            }`}
          >
            <h4 className="text-xl font-semibold mb-3">
              Modern Responsive Interface
            </h4>
            <p className="opacity-70 leading-relaxed">
              Clean layout with theme toggle, empty states,
              and scalable dashboard architecture.
            </p>
          </div>

        </div>
      </section>

      {/* ASSIGNMENT OVERVIEW */}
      <section className="py-20 px-8 max-w-5xl mx-auto text-center">
        <h3 className="text-3xl font-bold mb-8">
          Project Scope
        </h3>

        <div className="text-left space-y-4 opacity-80 text-lg max-w-3xl mx-auto">
          <p>• Google OAuth authentication integration</p>
          <p>• Full CRUD functionality for bookmarks</p>
          <p>• Realtime updates using Postgres change listeners</p>
          <p>• Multi-tab session synchronization</p>
          <p>• Responsive UI with theme toggle</p>
        </div>
      </section>

      {/* FINAL CTA */}
      <section
        className={`py-16 text-center ${
          darkMode ? "bg-gray-800" : "bg-black text-white"
        }`}
      >
        <h3 className="text-3xl font-bold mb-6">
          Start Managing Your Bookmarks Efficiently
        </h3>

        <button
          onClick={login}
          className="bg-white text-black px-8 py-4 rounded-lg text-lg hover:opacity-80 transition cursor-pointer"
        >
          Get Started
        </button>
      </section>

      {/* FOOTER */}
      <footer className="py-6 text-center text-sm opacity-60">
        © {new Date().getFullYear()} Bookmark Manager. Built with Next.js and Supabase.
      </footer>
    </div>
  );
}

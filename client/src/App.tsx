import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { queryClient } from "./lib/queryClient";
import "./lib/i18n"; // Import i18n configuration

import Navbar from "@/components/navigation/navbar";
import Home from "@/pages/home";

// Code-split every route but the landing page: Vite's build otherwise bundles
// all pages (courses, materials, auth, payment, ...) into the one ~675 kB
// chunk every visitor downloads just to see "/".
const Courses = lazy(() => import("@/pages/courses"));
const Materials = lazy(() => import("@/pages/materials"));
const UniversityGuide = lazy(() => import("@/pages/university-guide"));
const Contact = lazy(() => import("@/pages/contact"));
const PaymentSuccess = lazy(() => import("@/pages/payment/success"));
const PaymentCancel = lazy(() => import("@/pages/payment/cancel"));
const Login = lazy(() => import("@/pages/login"));
const Register = lazy(() => import("@/pages/register"));
const Profile = lazy(() => import("@/pages/profile"));
const NotFound = lazy(() => import("@/pages/not-found"));

function AppRouter() {
  return (
    <BrowserRouter>
      <Navbar />
      <main>
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/materials" element={<Materials />} />
            <Route path="/university-guide" element={<UniversityGuide />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/payment/success" element={<PaymentSuccess />} />
            <Route path="/payment/cancel" element={<PaymentCancel />} />

            {/* New routes for login, register, and profile */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/profile" element={<Profile />} />

            {/* Catch-all 404 route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Toaster />
    </BrowserRouter>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppRouter />
    </QueryClientProvider>
  );
}

export default App;
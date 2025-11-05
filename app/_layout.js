import React from "react";
import { AppProvider } from "../hook/Appcontext";
import { CartProvider } from "../hook/Cartcontext";
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <AppProvider>
      <CartProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </CartProvider>
    </AppProvider>
  );
}

import { Stack } from "expo-router";

export default function CheckoutLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerTitle: "Thanh toán",
        headerStyle: { backgroundColor: "#00BCD4" },
        headerTintColor: "#fff",
      }}
    />
  );
}

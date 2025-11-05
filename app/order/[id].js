// app/orders/[id].js
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import OrderService from "../../service/OrderService";

export default function OrderDetail() {
  const { id } = useLocalSearchParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    OrderService.getOrderById(id).then(setOrder);
  }, [id]);

  if (!order) return <ActivityIndicator />;

  return (
    <View style={{ padding: 20 }}>
      <Text style={{ fontWeight: "bold", fontSize: 18 }}>Đơn hàng #{order.id}</Text>
      <Text>Trạng thái: {order.status}</Text>
      <Text>Tổng tiền: {order.total_price.toLocaleString("vi-VN")}₫</Text>
    </View>
  );
}

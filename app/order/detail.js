import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  SafeAreaView,
  Image,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import OrderService from "../../service/OrderService";
import Ionicons from "react-native-vector-icons/Ionicons";

export default function OrderDetail() {
  const { orderId } = useLocalSearchParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrderDetail();
  }, []);

  const fetchOrderDetail = async () => {
    try {
      const orders = await OrderService.getUserOrders();
      const found = orders.find((o) => o.id == orderId);
      setOrder(found);
    } catch (err) {
      console.log("❌ Lỗi chi tiết đơn hàng:", err.message);
      Alert.alert("Lỗi", "Không thể tải chi tiết đơn hàng!");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#00B8D9" />
        <Text style={{ color: "#555", marginTop: 8 }}>
          Đang tải chi tiết đơn hàng...
        </Text>
      </View>
    );
  }

  if (!order) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle-outline" size={50} color="#E74C3C" />
        <Text style={{ color: "#E74C3C", fontSize: 16, marginTop: 10 }}>
          Không tìm thấy đơn hàng.
        </Text>
      </View>
    );
  }

  const renderItem = ({ item }) => {
    const imageUri =
      item.product?.image_url ||
      item.product?.image ||
      item.image_url ||
      "https://cdn-icons-png.flaticon.com/512/869/869636.png";

    return (
      <View style={styles.productCard}>
        <Image source={{ uri: imageUri }} style={styles.productImage} />
        <View style={styles.productInfo}>
          <Text style={styles.productName} numberOfLines={2}>
            {item.product?.name || "Sản phẩm không xác định"}
          </Text>
          <Text style={styles.price}>
            {(item.price || 0).toLocaleString("vi-VN")} ₫
          </Text>
          <Text style={styles.quantity}>Số lượng: {item.quantity}</Text>
        </View>
      </View>
    );
  };

  const orderStatus =
    order.status === "completed"
      ? { text: "Hoàn tất", color: "#27AE60", icon: "checkmark-circle" }
      : { text: "Đang xử lý", color: "#F39C12", icon: "time" };

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={order.details || []}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        ListHeaderComponent={
          <>
            <View style={styles.card}>
              <View style={styles.headerRow}>
                <Ionicons name="receipt-outline" size={24} color="#1E2A78" />
                <Text style={styles.orderCode}>Đơn hàng #{order.id}</Text>
              </View>

              <Text style={styles.orderDate}>
                📅 Ngày đặt:{" "}
                {new Date(order.created_at).toLocaleDateString("vi-VN")}
              </Text>
              <Text style={styles.receiver}>👤 {order.name}</Text>
              <Text style={styles.address}>📍 {order.address}</Text>
              <Text style={styles.phone}>📞 {order.phone}</Text>

              <View style={styles.statusContainer}>
                <Ionicons
                  name={orderStatus.icon}
                  size={18}
                  color={orderStatus.color}
                />
                <Text style={[styles.statusText, { color: orderStatus.color }]}>
                  {" "}
                  {orderStatus.text}
                </Text>
              </View>
            </View>

            <Text style={styles.sectionTitle}>🛍️ Danh sách sản phẩm</Text>
          </>
        }
        ListFooterComponent={
          <>
            <View style={styles.totalCard}>
              <Text style={styles.totalLabel}>Tổng tiền:</Text>
              <Text style={styles.totalValue}>
                {(order.total_price || 0).toLocaleString("vi-VN")} ₫
              </Text>
            </View>

            <TouchableOpacity
              style={styles.button}
              activeOpacity={0.8}
              onPress={() =>
                Alert.alert(
                  "Liên hệ shop",
                  "Gọi hotline hỗ trợ: 0900 123 456",
                  [{ text: "Đóng" }]
                )
              }
            >
              <Ionicons name="call-outline" size={18} color="#fff" />
              <Text style={styles.buttonText}> Liên hệ shop</Text>
            </TouchableOpacity>
          </>
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F6F8FB" },

  card: {
    backgroundColor: "#fff",
    padding: 18,
    margin: 12,
    borderRadius: 14,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    borderLeftWidth: 4,
    borderLeftColor: "#00B8D9",
  },
  headerRow: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  orderCode: {
    fontWeight: "700",
    fontSize: 18,
    color: "#1E2A78",
    marginLeft: 6,
  },
  orderDate: { color: "#555", marginVertical: 5, fontSize: 14 },
  receiver: { fontWeight: "600", color: "#333", marginTop: 3 },
  address: { color: "#444", marginTop: 3 },
  phone: { color: "#444", marginTop: 3 },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    paddingVertical: 5,
  },
  statusText: { fontWeight: "600", fontSize: 15 },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    marginLeft: 15,
    marginTop: 12,
    marginBottom: 5,
    color: "#1E2A78",
  },

  productCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    marginHorizontal: 12,
    marginBottom: 8,
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
  },
  productImage: { width: 80, height: 80, borderRadius: 10, marginRight: 10 },
  productInfo: { flex: 1 },
  productName: {
    fontWeight: "600",
    fontSize: 15,
    color: "#1E2A78",
    marginBottom: 3,
  },
  price: { color: "#E63946", fontWeight: "700", marginTop: 2 },
  quantity: { color: "#666", marginTop: 2 },

  totalCard: {
    backgroundColor: "#fff",
    marginHorizontal: 12,
    marginTop: 18,
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 3,
  },
  totalLabel: { fontSize: 16, fontWeight: "600", color: "#333" },
  totalValue: { fontSize: 19, fontWeight: "bold", color: "#E63946" },

  button: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 12,
    marginTop: 22,
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: "#00B8D9",
    elevation: 2,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },

  center: { flex: 1, justifyContent: "center", alignItems: "center" },
});

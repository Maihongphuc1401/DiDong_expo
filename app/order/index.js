import React, { useEffect, useState, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import { AppContext } from "../../hook/Appcontext";
import OrderService from "../../service/OrderService";
import Ionicons from "react-native-vector-icons/Ionicons";

export default function OrderList() {
  const router = useRouter();
  const { user } = useContext(AppContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) fetchOrders();
  }, [user]);

  const fetchOrders = async () => {
    try {
      const res = await OrderService.getUserOrders();
      setOrders(res);
    } catch (err) {
      console.log("❌ Lỗi khi tải đơn hàng:", err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderStatus = (status) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return { text: "Hoàn tất", color: "#27AE60", icon: "checkmark-circle" };
      case "shipping":
        return { text: "Đang giao", color: "#3498DB", icon: "bicycle" };
      default:
        return { text: "Đang xử lý", color: "#F39C12", icon: "time" };
    }
  };

  const renderItem = ({ item }) => {
    const s = renderStatus(item.status);
    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.8}
        onPress={() =>
          router.push({
            pathname: "/order/detail",
            params: { orderId: item.id },
          })
        }
      >
        <View style={styles.row}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Ionicons name="receipt-outline" size={22} color="#34495E" />
            <Text style={styles.orderId}>  #{item.id}</Text>
          </View>
          <View style={[styles.statusTag, { backgroundColor: s.color + "22" }]}>
            <Ionicons name={s.icon} size={16} color={s.color} />
            <Text style={[styles.statusText, { color: s.color }]}>
              {" "}
              {s.text}
            </Text>
          </View>
        </View>

        <Text style={styles.date}>
          📅 {new Date(item.created_at).toLocaleDateString("vi-VN")}
        </Text>

        <View style={styles.line} />

        <View style={styles.priceRow}>
          <Text style={styles.label}>Tổng tiền:</Text>
          <Text style={styles.price}>
            {item.total_price.toLocaleString("vi-VN")} ₫
          </Text>
        </View>

        <View style={styles.footerRow}>
          <Text style={styles.viewDetail}>Xem chi tiết</Text>
          <Ionicons name="chevron-forward" size={18} color="#00B8D9" />
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#00B8D9" />
        <Text style={{ marginTop: 8, color: "#333" }}>Đang tải đơn hàng...</Text>
      </View>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <View style={styles.center}>
        <Ionicons name="bag-outline" size={60} color="#BDC3C7" />
        <Text style={{ color: "#777", marginTop: 10 }}>
          Bạn chưa có đơn hàng nào.
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>📦 Đơn hàng của bạn</Text>
      <FlatList
        data={orders}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ padding: 16, paddingBottom: 30 }}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F6F8FB" },

  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1E2A78",
    textAlign: "center",
    marginVertical: 15,
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: "#00B8D9",
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  orderId: {
    fontSize: 16,
    fontWeight: "700",
    color: "#2C3E50",
  },

  statusTag: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },

  statusText: {
    fontWeight: "600",
    fontSize: 13,
  },

  date: {
    marginTop: 6,
    color: "#7F8C8D",
    fontSize: 14,
  },

  line: {
    height: 1,
    backgroundColor: "#EEE",
    marginVertical: 10,
  },

  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  label: {
    color: "#2C3E50",
    fontSize: 15,
    fontWeight: "500",
  },

  price: {
    color: "#E74C3C",
    fontSize: 16,
    fontWeight: "700",
  },

  footerRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    marginTop: 8,
  },

  viewDetail: {
    color: "#00B8D9",
    fontSize: 14,
    fontWeight: "600",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});

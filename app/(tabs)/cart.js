import React, { useContext, useMemo } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  SafeAreaView,
  StyleSheet,
} from "react-native";
import CheckBox from "expo-checkbox";
import { CartContext } from "../../hook/Cartcontext";
import { useRouter } from "expo-router";
import Toast from "react-native-root-toast";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function Cart() {
  const {
    cart,
    updateItem,
    removeItem,
    selectedItems,
    toggleSelectItem,
    toggleSelectAll,
    totalSelectedPrice,
    setCart, // 👈 thêm hàm setCart để reload lại giỏ hàng sau khi thanh toán
  } = useContext(CartContext);

  const router = useRouter();

  const showToast = (message, type = "success") => {
    Toast.show(message, {
      duration: Toast.durations.SHORT,
      position: Toast.positions.BOTTOM - 50,
      shadow: true,
      animation: true,
      backgroundColor: type === "error" ? "#E74C3C" : "#27AE60",
      textColor: "#fff",
      opacity: 0.95,
    });
  };

  const allSelected = cart.length > 0 && selectedItems.length === cart.length;

  // 🧠 Sau khi thanh toán xong -> reload lại cart để giữ sản phẩm chưa chọn
  const reloadCart = async () => {
    const stored = await AsyncStorage.getItem("cart");
    setCart(stored ? JSON.parse(stored) : []);
  };

  const renderItem = ({ item }) => {
    const isChecked = selectedItems.some((i) => i.id === item.id);

    return (
      <View style={styles.itemCard}>
        {/* Checkbox chọn sản phẩm */}
        <CheckBox
          value={isChecked}
          onValueChange={() => toggleSelectItem(item)}
          color={isChecked ? "#00B8D9" : undefined}
        />

        {/* Hình ảnh sản phẩm */}
        <Image
          source={{
            uri:
              item.image_url ||
              "https://cdn-icons-png.flaticon.com/512/2748/2748558.png",
          }}
          style={styles.itemImage}
        />

        {/* Thông tin sản phẩm */}
        <View style={styles.itemInfo}>
          <Text style={styles.itemName} numberOfLines={2}>
            {item.name}
          </Text>
          <Text style={styles.itemPrice}>
            {(item.price * item.quantity).toLocaleString("vi-VN")} đ
          </Text>

          {/* Số lượng */}
          <View style={styles.quantityRow}>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => {
                const newQty = Math.max(item.quantity - 1, 1);
                updateItem(item.id, newQty);
              }}
            >
              <Ionicons name="remove" size={18} color="#1E2A78" />
            </TouchableOpacity>

            <Text style={styles.qtyNumber}>{item.quantity}</Text>

            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => updateItem(item.id, item.quantity + 1)}
            >
              <Ionicons name="add" size={18} color="#1E2A78" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Nút xóa */}
        <TouchableOpacity
          onPress={() => {
            removeItem(item.id);
            showToast("Đã xóa sản phẩm khỏi giỏ hàng");
          }}
        >
          <Ionicons name="trash-outline" size={22} color="#E74C3C" />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🛒 Giỏ hàng của bạn</Text>
      </View>

      {/* Chọn tất cả */}
      {cart.length > 0 && (
        <TouchableOpacity
          style={styles.selectAllRow}
          onPress={toggleSelectAll}
          activeOpacity={0.8}
        >
          <CheckBox
            value={allSelected}
            onValueChange={toggleSelectAll}
            color="#00B8D9"
          />
          <Text style={styles.selectAllText}>Chọn tất cả ({cart.length})</Text>
        </TouchableOpacity>
      )}

      {/* Danh sách sản phẩm */}
      <FlatList
        data={cart}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Image
              source={{
                uri: "https://cdn-icons-png.flaticon.com/512/11329/11329060.png",
              }}
              style={{ width: 120, height: 120, marginBottom: 10 }}
            />
            <Text style={styles.emptyText}>Giỏ hàng trống</Text>
            <TouchableOpacity
              style={styles.shopNowBtn}
              onPress={() => router.push("/")}
            >
              <Text style={styles.shopNowText}>🛍️ Mua sắm ngay</Text>
            </TouchableOpacity>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 150 }}
      />

      {/* Thanh tổng cộng & nút thanh toán */}
      {selectedItems.length > 0 && (
        <View style={styles.footer}>
          <View>
            <Text style={styles.totalLabel}>Tổng cộng</Text>
            <Text style={styles.totalText}>
              {totalSelectedPrice.toLocaleString("vi-VN")} đ
            </Text>
          </View>

          <TouchableOpacity
            style={styles.checkoutBtn}
            onPress={() => {
              if (selectedItems.length === 0)
                return showToast("Chọn ít nhất 1 sản phẩm để thanh toán", "error");

              // ✅ Gửi selectedItems sang trang thanh toán
              router.push({
                pathname: "/checkout",
                params: { selected: JSON.stringify(selectedItems) },
              });
            }}
          >
            <Ionicons name="card-outline" size={18} color="#fff" />
            <Text style={styles.checkoutText}>Thanh toán</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F3F6FB" },
  header: {
    backgroundColor: "#fff",
    paddingVertical: 16,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#E0E4F0",
    elevation: 2,
  },
  headerTitle: { fontSize: 18, fontWeight: "700", color: "#1E2A78" },
  selectAllRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E4F0",
  },
  selectAllText: { marginLeft: 8, fontSize: 15, color: "#333" },
  itemCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    marginHorizontal: 10,
    marginVertical: 6,
    padding: 10,
    borderRadius: 14,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  itemImage: {
    width: 75,
    height: 75,
    borderRadius: 10,
    marginHorizontal: 10,
    backgroundColor: "#f2f2f2",
  },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 15, fontWeight: "600", color: "#1E2A78" },
  itemPrice: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#00B8D9",
    marginTop: 4,
  },
  quantityRow: { flexDirection: "row", alignItems: "center", marginTop: 8 },
  qtyBtn: {
    width: 30,
    height: 30,
    borderWidth: 1,
    borderColor: "#C9D3E3",
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F7F9FC",
  },
  qtyNumber: {
    marginHorizontal: 12,
    fontSize: 15,
    fontWeight: "600",
    color: "#333",
  },
  emptyBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 100,
  },
  emptyText: { fontSize: 17, color: "#777", marginBottom: 10, fontWeight: "500" },
  shopNowBtn: {
    backgroundColor: "#00B8D9",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  shopNowText: { color: "#fff", fontWeight: "600", fontSize: 15 },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderTopWidth: 0.8,
    borderColor: "#E0E4F0",
    elevation: 10,
  },
  totalLabel: { fontSize: 14, color: "#555" },
  totalText: { fontSize: 20, fontWeight: "bold", color: "#1E2A78" },
  checkoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#00B8D9",
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 3,
  },
  checkoutText: { color: "#fff", fontSize: 16, fontWeight: "700", marginLeft: 6 },
});

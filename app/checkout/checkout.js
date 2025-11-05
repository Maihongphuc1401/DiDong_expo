import React, { useState, useEffect, useContext, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Image,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { AppContext } from "../../hook/Appcontext";
import { CartContext } from "../../hook/Cartcontext";
import OrderService from "../../service/OrderService";
import CartService from "../../service/CartService";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Toast from "react-native-root-toast";

export default function CheckoutScreen() {
  const router = useRouter();
  const { user } = useContext(AppContext);
  const { selectedItems, clearCart } = useContext(CartContext); // ✅ chỉ lấy sản phẩm được chọn

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [transferConfirmed, setTransferConfirmed] = useState(false);

  // 🔹 Tính tổng tiền của sản phẩm được chọn
  const totalAmount = useMemo(() => {
    return (
      selectedItems?.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      ) || 0
    );
  }, [selectedItems]);

  // 🔹 Điền sẵn thông tin người dùng
  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        address: user.address || "",
      });
    }
  }, [user]);

  const handleChange = (field, value) => setForm({ ...form, [field]: value });

  const handlePlaceOrder = async () => {
  if (!form.name || !form.phone || !form.address) {
    return Alert.alert("Thiếu thông tin", "Vui lòng nhập đầy đủ thông tin!");
  }

  if (!user?.id) {
    return Alert.alert("Lỗi", "Vui lòng đăng nhập lại!");
  }

  if (!selectedItems?.length) {
    return Alert.alert("Lỗi", "Bạn chưa chọn sản phẩm nào để thanh toán!");
  }

  if (paymentMethod === "BANK" && !transferConfirmed) {
    return Alert.alert("⚠️ Chưa xác nhận", "Vui lòng xác nhận đã chuyển khoản!");
  }

  try {
    setLoading(true);
    const orderData = {
      user_id: user.id,
      name: form.name,
      email: form.email,
      phone: form.phone,
      address: form.address,
      payment_method: paymentMethod,
      total: totalAmount,
      payment_status:
        paymentMethod === "BANK" ? "Đã thanh toán" : "Chưa thanh toán",
      items: selectedItems.map((item) => ({
        product_id: item.product_id || item.id,
        quantity: item.quantity,
        price: item.price,
      })),
    };

    // 📦 Gọi API tạo đơn hàng
    const response = await OrderService.placeOrder(orderData);

    if (response.success) {
      // ✅ Chỉ xóa sản phẩm đã thanh toán khỏi AsyncStorage
      const storedCart = await AsyncStorage.getItem("cart");
      const currentCart = storedCart ? JSON.parse(storedCart) : [];

      // Giữ lại những item KHÔNG nằm trong selectedItems
      const updatedCart = currentCart.filter(
        (cartItem) => !selectedItems.some((sel) => sel.id === cartItem.id)
      );

      // Cập nhật lại AsyncStorage & Context
      await AsyncStorage.setItem("cart", JSON.stringify(updatedCart));
      await clearCart(); // chỉ clear trong context để reload lại
      showToast("Đặt hàng thành công 🎉");
      router.push("/");
    } else {
      Alert.alert("⚠️ Thất bại", response.message || "Không thể tạo đơn hàng!");
    }
  } catch (error) {
    console.log("❌ Lỗi đặt hàng:", error);
    Alert.alert("Lỗi", "Có lỗi xảy ra, vui lòng thử lại!");
  } finally {
    setLoading(false);
  }
};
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


  // 🔹 QR Techcombank tự động theo số tiền
  const qrLink = `https://img.vietqr.io/image/970407-880924198545-MqLFb6b.jpg?amount=${totalAmount}&addInfo=ThanhToanDonHangMHP&accountName=MAI%20HONG%20PHUC`;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Thông tin thanh toán</Text>

      {/* Form nhập thông tin */}
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Họ và tên</Text>
        <TextInput
          style={styles.input}
          placeholder="Nhập họ và tên"
          value={form.name}
          onChangeText={(val) => handleChange("name", val)}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          placeholder="Nhập email (nếu có)"
          keyboardType="email-address"
          value={form.email}
          onChangeText={(val) => handleChange("email", val)}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Số điện thoại</Text>
        <TextInput
          style={styles.input}
          placeholder="Nhập số điện thoại"
          keyboardType="phone-pad"
          value={form.phone}
          onChangeText={(val) => handleChange("phone", val)}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Địa chỉ</Text>
        <TextInput
          style={[styles.input, { height: 80 }]}
          placeholder="Nhập địa chỉ giao hàng"
          multiline
          value={form.address}
          onChangeText={(val) => handleChange("address", val)}
        />
      </View>

      {/* 💳 Phương thức thanh toán */}
      <View style={styles.paymentSection}>
        <Text style={styles.paymentTitle}>Phương thức thanh toán</Text>

        {/* COD */}
        <TouchableOpacity
          style={[
            styles.paymentOption,
            paymentMethod === "COD" && styles.paymentActive,
          ]}
          onPress={() => {
            setPaymentMethod("COD");
            setTransferConfirmed(false);
          }}
        >
          <View
            style={[
              styles.radioCircle,
              paymentMethod === "COD" && styles.radioChecked,
            ]}
          />
          <Text style={styles.paymentText}>💵 Thanh toán khi nhận hàng (COD)</Text>
        </TouchableOpacity>

        {/* BANK */}
        <TouchableOpacity
          style={[
            styles.paymentOption,
            paymentMethod === "BANK" && styles.paymentActive,
          ]}
          onPress={() => setPaymentMethod("BANK")}
        >
          <View
            style={[
              styles.radioCircle,
              paymentMethod === "BANK" && styles.radioChecked,
            ]}
          />
          <Text style={styles.paymentText}>🏦 Chuyển khoản ngân hàng</Text>
        </TouchableOpacity>

        {paymentMethod === "BANK" && (
          <View style={styles.qrContainer}>
            <Text style={styles.qrLabel}>Quét mã để thanh toán</Text>
            <Image source={{ uri: qrLink }} style={styles.qrImage} />
            <Text style={styles.bankInfo}>Ngân hàng: Techcombank</Text>
            <Text style={styles.bankInfo}>Chủ TK: Mai Hồng Phúc</Text>
            <Text style={styles.bankInfo}>STK: 880924198545</Text>
            <Text style={styles.amountText}>
              💰 Số tiền: {totalAmount.toLocaleString("vi-VN")}đ
            </Text>

            <TouchableOpacity
              style={[
                styles.confirmBtn,
                transferConfirmed && { backgroundColor: "#27AE60" },
              ]}
              onPress={() => setTransferConfirmed(true)}
            >
              <Text style={styles.confirmText}>
                {transferConfirmed ? "✅ Đã chuyển khoản" : "Tôi đã chuyển khoản"}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Tổng tiền */}
      <View style={styles.totalBox}>
        <Text style={styles.totalLabel}>Tổng thanh toán:</Text>
        <Text style={styles.totalValue}>
          {totalAmount.toLocaleString("vi-VN")}đ
        </Text>
      </View>

      {/* Nút đặt hàng */}
      <TouchableOpacity
        style={[styles.btn, loading && { backgroundColor: "#88D2E0" }]}
        onPress={handlePlaceOrder}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.btnText}>🛒 Đặt hàng ngay</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

// 🎨 Giữ nguyên toàn bộ style gốc
const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: "#F3F6FB", flexGrow: 1 },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1E2A78",
    marginBottom: 20,
    textAlign: "center",
  },
  inputGroup: { marginBottom: 15 },
  label: { fontSize: 14, color: "#1E2A78", marginBottom: 6 },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#D5DBE7",
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
  },
  paymentSection: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginTop: 15,
  },
  paymentTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1E2A78",
    marginBottom: 10,
  },
  paymentOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
  },
  radioCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: "#00B8D9",
    marginRight: 10,
  },
  radioChecked: { backgroundColor: "#00B8D9" },
  paymentActive: { backgroundColor: "#F3F9FB", borderRadius: 8 },
  paymentText: { color: "#333", fontSize: 15 },
  qrContainer: {
    marginTop: 15,
    alignItems: "center",
    backgroundColor: "#F3F6FB",
    padding: 10,
    borderRadius: 12,
  },
  qrLabel: { fontWeight: "600", color: "#1E2A78", marginBottom: 8 },
  qrImage: { width: 200, height: 200, borderRadius: 12 },
  bankInfo: { color: "#444", marginTop: 3, fontSize: 14 },
  amountText: {
    marginTop: 8,
    fontWeight: "600",
    color: "#00B8D9",
    fontSize: 16,
  },
  confirmBtn: {
    marginTop: 12,
    backgroundColor: "#00B8D9",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  confirmText: { color: "#fff", fontWeight: "700" },
  totalBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 25,
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  totalLabel: { fontSize: 16, color: "#1E2A78", fontWeight: "600" },
  totalValue: { fontSize: 18, fontWeight: "700", color: "#00B8D9" },
  btn: {
    backgroundColor: "#00B8D9",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 25,
  },
  btnText: { color: "#fff", fontSize: 17, fontWeight: "700" },
});

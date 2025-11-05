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
import { useLocalSearchParams, useRouter } from "expo-router";
import { AppContext } from "../hook/Appcontext";
import OrderService from "../service/OrderService";

export default function Checkout2() {
  const router = useRouter();
  const { user } = useContext(AppContext);
  const { product_id, name, price, image_url, quantity } = useLocalSearchParams();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [transferConfirmed, setTransferConfirmed] = useState(false);

  // ✅ Ép kiểu & tránh lỗi undefined
  const safePrice = Number(price) || 0;
  const safeQty = parseInt(quantity || 1);

  // 🔹 Tính tổng tiền
  const totalAmount = useMemo(() => safePrice * safeQty, [safePrice, safeQty]);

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

  const handleBuyNow = async () => {
    if (!form.name || !form.phone || !form.address) {
      return Alert.alert("Thiếu thông tin", "Vui lòng nhập đầy đủ thông tin!");
    }

    if (!user?.id) {
      return Alert.alert("Lỗi", "Vui lòng đăng nhập lại!");
    }

    if (paymentMethod === "BANK" && !transferConfirmed) {
      return Alert.alert("⚠️ Chưa xác nhận", "Vui lòng xác nhận đã chuyển khoản!");
    }

    try {
      setLoading(true);
      const orderData = {
        product_id: parseInt(product_id),
        quantity: safeQty,
        user_id: user.id,
        name: form.name,
        email: form.email,
        phone: form.phone,
        address: form.address,
        payment_method: paymentMethod,
      };

      console.log("📦 Dữ liệu gửi API:", orderData);

      const res = await OrderService.buyNow(orderData.product_id, orderData.quantity);

      if (res.success) {
        Alert.alert("🎉 Thành công", "Đặt hàng thành công!", [
          { text: "OK", onPress: () => router.push("/") },
        ]);
      } else {
        Alert.alert("⚠️ Thất bại", res.message || "Không thể tạo đơn hàng!");
      }
    } catch (error) {
      console.log("❌ Lỗi mua ngay:", error);
      Alert.alert("Lỗi", "Không thể hoàn tất đơn hàng!");
    } finally {
      setLoading(false);
    }
  };

  const qrLink = `https://img.vietqr.io/image/970407-880924198545-MqLFb6b.jpg?amount=${totalAmount}&addInfo=ThanhToanDonHangMHP&accountName=MAI%20HONG%20PHUC`;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Thanh toán nhanh</Text>

      {/* Sản phẩm */}
      <View style={styles.productCard}>
        <Image
          source={{ uri: image_url || "https://via.placeholder.com/150" }}
          style={styles.productImage}
        />
        <View style={{ flex: 1 }}>
          <Text style={styles.productName}>{name || "Sản phẩm không xác định"}</Text>
          <Text style={styles.productPrice}>
            {safePrice.toLocaleString("vi-VN")}đ
          </Text>
          <Text style={styles.productQty}>Số lượng: {safeQty}</Text>
        </View>
      </View>

      {/* Form thông tin */}
      {["name", "email", "phone", "address"].map((field) => (
        <View key={field} style={styles.inputGroup}>
          <Text style={styles.label}>
            {field === "name"
              ? "Họ và tên"
              : field === "email"
              ? "Email"
              : field === "phone"
              ? "Số điện thoại"
              : "Địa chỉ"}
          </Text>
          <TextInput
            style={[styles.input, field === "address" && { height: 80 }]}
            placeholder={`Nhập ${field}`}
            value={form[field]}
            onChangeText={(val) => handleChange(field, val)}
          />
        </View>
      ))}

      {/* Phương thức thanh toán */}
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

      {/* Nút */}
      <TouchableOpacity
        style={[styles.btn, loading && { backgroundColor: "#88D2E0" }]}
        onPress={handleBuyNow}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.btnText}>⚡ Thanh toán ngay</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: "#F3F6FB", flexGrow: 1 },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1E2A78",
    marginBottom: 20,
    textAlign: "center",
  },
  productCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    marginBottom: 15,
    alignItems: "center",
  },
  productImage: { width: 80, height: 80, borderRadius: 10, marginRight: 10 },
  productName: { fontSize: 16, fontWeight: "600", color: "#1E2A78" },
  productPrice: { fontSize: 15, color: "#00B8D9", marginTop: 4 },
  productQty: { fontSize: 13, color: "#666", marginTop: 2 },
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

import React, { useEffect, useState, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
  Alert,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import ProductService from "../../service/ProductService";
import { CartContext } from "../../hook/Cartcontext";
import { AppContext } from "../../hook/Appcontext";
import Toast from "react-native-root-toast";

const { width } = Dimensions.get("window");

export default function ProductDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { user } = useContext(AppContext);
  const { addItem } = useContext(CartContext);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  // 🔹 Fetch chi tiết sản phẩm
  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const data = await ProductService.getDetail(id);
        setProduct(data);
      } catch (err) {
        console.log("❌ Lỗi khi lấy chi tiết sản phẩm:", err);
        Alert.alert("Lỗi", "Không thể tải chi tiết sản phẩm!");
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchDetail();
  }, [id]);

  // 🔹 Format giá
  const formatPrice = (price) =>
    price ? price.toLocaleString("vi-VN") : "0";

  // 🔹 Tính phần trăm giảm giá
  const discountPercent =
    product?.price_discount && product.price_discount < product.price
      ? Math.round(
          ((product.price - product.price_discount) / product.price) * 100
        )
      : 0;

  // ✅ Toast gọn gàng
  const showToast = (message, type = "success") => {
    let bg = type === "error" ? "#E74C3C" : "#27AE60";
    let icon = type === "error" ? "❌" : "✅";
    Toast.show(`${icon} ${message}`, {
      duration: Toast.durations.SHORT,
      position: Toast.positions.BOTTOM - 60,
      shadow: true,
      backgroundColor: bg,
      textColor: "#fff",
      opacity: 0.95,
    });
  };

  // 🔹 Thêm vào giỏ hàng
  const handleAddToCart = () => {
    if (!product) return;
    addItem({
      id: product.id,
      name: product.name,
      price:
        product.price_discount && product.price_discount > 0
          ? product.price_discount
          : product.price,
      quantity: 1,
      image_url: product.image_url,
    });
    showToast("Đã thêm vào giỏ hàng!");
  };

  // 🔹 Mua ngay
  const handleBuyNow = () => {
    if (!user) {
      Alert.alert("Thông báo", "Vui lòng đăng nhập để mua hàng!");
      router.push("/user/login");
      return;
    }

    if (!product) return;

    router.push({
      pathname: "/checkout2",
      params: {
        product_id: product.id,
        name: product.name,
        price:
          product.price_discount && product.price_discount > 0
            ? product.price_discount
            : product.price,
        image_url: product.image_url,
        quantity: 1,
      },
    });
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#00B8D9" />
        <Text style={{ marginTop: 10, color: "#555" }}>
          Đang tải sản phẩm...
        </Text>
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "#E53935", fontSize: 16 }}>
          ❌ Không tìm thấy sản phẩm
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          activeOpacity={0.8}
          onPress={() => router.back()}
        >
          <Ionicons name="chevron-back" size={26} color="#1E2A78" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chi tiết sản phẩm</Text>
      </View>

      {/* Nội dung */}
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.imageContainer}>
          <Image
            source={{
              uri:
                product.image_url ||
                "https://cdn-icons-png.flaticon.com/512/2748/2748558.png",
            }}
            style={styles.image}
            resizeMode="contain"
          />
          {discountPercent > 0 && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>-{discountPercent}%</Text>
            </View>
          )}
        </View>

        <View style={styles.infoBox}>
          <Text style={styles.name}>{product.name}</Text>

          <View style={styles.priceRow}>
            <Text style={styles.price}>
              {formatPrice(
                product.price_discount && product.price_discount > 0
                  ? product.price_discount
                  : product.price
              )}
              ₫
            </Text>
            {product.price_discount &&
              product.price_discount < product.price && (
                <Text style={styles.oldPrice}>
                  {formatPrice(product.price)} ₫
                </Text>
              )}
          </View>
        </View>

        <View style={styles.detailBox}>
          <Text style={styles.detailTitle}>📖 Mô tả sản phẩm</Text>
          {product.detail ? (
            <Text style={styles.detail}>{product.detail}</Text>
          ) : (
            <Text style={styles.noDetail}>Chưa có mô tả chi tiết</Text>
          )}
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.footerBtn, { backgroundColor: "#1E2A78" }]}
          onPress={handleAddToCart}
        >
          <Ionicons name="cart-outline" size={18} color="#fff" />
          <Text style={styles.footerText}>Thêm vào giỏ</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.footerBtn, { backgroundColor: "#00B8D9" }]}
          onPress={handleBuyNow}
        >
          <Ionicons name="flash-outline" size={18} color="#fff" />
          <Text style={styles.footerText}>Mua ngay</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F3F6FB" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E4F0",
  },
  backBtn: {
    backgroundColor: "#E8EEF8",
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  headerTitle: { color: "#1E2A78", fontWeight: "700", fontSize: 18 },
  container: { padding: 15 },
  imageContainer: {
    backgroundColor: "#fff",
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
    padding: 10,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  image: { width: width * 0.8, height: width * 0.8 },
  discountBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    backgroundColor: "#00B8D9",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  discountText: { color: "#fff", fontWeight: "bold" },
  infoBox: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
  },
  name: { fontSize: 20, fontWeight: "700", color: "#1E2A78", marginBottom: 8 },
  priceRow: { flexDirection: "row", alignItems: "center" },
  price: { fontSize: 22, color: "#00B8D9", fontWeight: "bold" },
  oldPrice: {
    fontSize: 16,
    color: "#888",
    textDecorationLine: "line-through",
    marginLeft: 8,
  },
  detailBox: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    elevation: 2,
  },
  detailTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 10,
    color: "#1E2A78",
  },
  detail: { fontSize: 16, color: "#333", lineHeight: 22 },
  noDetail: { fontSize: 15, color: "#999", fontStyle: "italic" },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: "#E0E4F0",
  },
  footerBtn: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    marginHorizontal: 5,
    gap: 6,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  footerText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
});

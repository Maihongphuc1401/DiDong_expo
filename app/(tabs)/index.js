import React, { useState, useEffect, useRef, useContext } from "react";
import {
  Text,
  View,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Dimensions,
  SafeAreaView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import ProductService from "../../service/ProductService";
import CategoryService from "../../service/CategoryService";
import BannerService from "../../service/BannerService";
import { AppContext } from "../../hook/Appcontext";
import { CartContext } from "../../hook/Cartcontext";
import OrderService from "../../service/OrderService";
import Toast from "react-native-root-toast";

const { width } = Dimensions.get("window");

// ✅ Xử lý ảnh fallback
const getImageUrl = (url) => {
  if (!url || url.trim() === "") {
    return "https://cdn-icons-png.flaticon.com/512/2748/2748558.png";
  }
  return url.trim();
};

export default function Index() {
  const { user } = useContext(AppContext);
  const { addItem } = useContext(CartContext);
  const [categories, setCategories] = useState([{ id: 0, name: "Tất cả" }]);
  const [selectedCategory, setSelectedCategory] = useState(0);
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState([]);
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bannerIndex, setBannerIndex] = useState(0);
  const bannerScrollRef = useRef();
  const router = useRouter();

  // 🚀 Lấy dữ liệu sản phẩm, banner, danh mục
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productData, bannerData, categoryData] = await Promise.all([
          ProductService.getList(),
          BannerService.getList(),
          CategoryService.getList(),
        ]);
        setProducts(Array.isArray(productData) ? productData : []);
        setBanners(Array.isArray(bannerData) ? bannerData : []);
        setCategories([
          { id: 0, name: "Tất cả" },
          ...(Array.isArray(categoryData) ? categoryData : []),
        ]);
      } catch (e) {
        console.error("❌ Lỗi tải dữ liệu:", e);
        Alert.alert("Lỗi", "Không thể tải dữ liệu từ máy chủ.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // 🎞 Auto slide banner
  useEffect(() => {
    if (banners.length === 0) return;
    const interval = setInterval(() => {
      const next = (bannerIndex + 1) % banners.length;
      setBannerIndex(next);
      bannerScrollRef.current?.scrollTo({ x: next * width, animated: true });
    }, 4000);
    return () => clearInterval(interval);
  }, [bannerIndex, banners]);

  // ✅ Toast đẹp mắt
  const showToast = (message, type = "success") => {
    let backgroundColor = type === "error" ? "#E74C3C" : "#27AE60";
    let icon = type === "error" ? "❌" : "✅";
    Toast.show(`${icon} ${message}`, {
      duration: Toast.durations.SHORT,
      position: Toast.positions.BOTTOM - 50,
      shadow: true,
      animation: true,
      backgroundColor,
      textColor: "#fff",
      opacity: 0.95,
    });
  };

  // 🛒 Thêm vào giỏ
  const handleAddToCart = (product) => {
    if (!user) {
      Alert.alert("Thông báo", "Vui lòng đăng nhập để thêm vào giỏ hàng.");
      router.push("/user/login");
      return;
    }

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

  // ⚡ Mua ngay
  const handleBuyNow = (product) => {
    if (!user) {
      Alert.alert("Thông báo", "Vui lòng đăng nhập để mua hàng.");
      router.push("/user/login");
      return;
    }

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

  // 🔍 Lọc sản phẩm
  const filteredProducts = products
    .filter((p) =>
      selectedCategory === 0 ? true : p.category_id === selectedCategory
    )
    .filter((p) => p.name?.toLowerCase().includes(search.toLowerCase()));

  if (loading)
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color="#00B8D9" />
      </SafeAreaView>
    );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }}>
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.welcome}>
            {user ? `Xin chào 👋, ${user.name}` : "Xin chào 👋 Shop MHP!"}
          </Text>
          <Text style={styles.subText}>Khám phá ưu đãi hôm nay</Text>
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={20} color="#8AA1C1" />
            <TextInput
              placeholder="Tìm kiếm sản phẩm..."
              placeholderTextColor="#aaa"
              style={styles.searchInput}
              value={search}
              onChangeText={setSearch}
            />
          </View>
        </View>

        {/* Content */}
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Banner */}
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            ref={bannerScrollRef}
          >
            {banners.map((b) => (
              <Image
                key={b.id}
                source={{ uri: getImageUrl(b.image_url) }}
                style={styles.banner}
              />
            ))}
          </ScrollView>

          <View style={styles.dots}>
            {banners.map((_, i) => (
              <View
                key={i}
                style={[styles.dot, bannerIndex === i && styles.activeDot]}
              />
            ))}
          </View>

          {/* Categories */}
          <Text style={styles.sectionTitle}>Danh mục nổi bật</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryRow}
          >
            {categories.map((c) => (
              <TouchableOpacity
                key={c.id}
                onPress={() => setSelectedCategory(c.id)}
                style={[
                  styles.categoryCard,
                  selectedCategory === c.id && styles.categoryActive,
                ]}
              >
                <View style={styles.categoryCircle}>
                  <Image
                    source={{ uri: getImageUrl(c.image_url) }}
                    style={styles.categoryIcon}
                  />
                </View>
                <Text
                  style={[
                    styles.categoryName,
                    selectedCategory === c.id && styles.categoryNameActive,
                  ]}
                >
                  {c.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Products */}
          <Text style={styles.sectionTitle}>
            {selectedCategory === 0
              ? "Sản phẩm nổi bật"
              : `Sản phẩm ${categories.find((c) => c.id === selectedCategory)?.name || ""
                }`}
          </Text>

          {filteredProducts.length === 0 ? (
            <View style={styles.center}>
              <Text style={{ color: "#777" }}>Không có sản phẩm phù hợp</Text>
            </View>
          ) : (
            <View style={styles.productGrid}>
              {filteredProducts.map((p) => (
                <View key={p.id} style={styles.productCard}>
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => router.push(`/product/${p.id}`)}
                  >
                    <Image
                      source={{ uri: getImageUrl(p.image_url) }}
                      style={styles.productImage}
                    />
                    <Text numberOfLines={2} style={styles.productName}>
                      {p.name}
                    </Text>
                    <Text style={styles.productPrice}>
                      {Number(
                        p.price_discount && p.price_discount > 0
                          ? p.price_discount
                          : p.price
                      ).toLocaleString("vi-VN")}
                      ₫
                    </Text>
                  </TouchableOpacity>

                  {/* Nút hành động */}
                  <View style={styles.actionColumn}>
                    <TouchableOpacity
                      style={[styles.button, styles.addButton]}
                      onPress={() => handleAddToCart(p)}
                    >
                      <Ionicons name="cart-outline" size={16} color="#fff" />
                      <Text style={styles.buttonText}>  Thêm vào giỏ</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.button, styles.buyButton]}
                      onPress={() => handleBuyNow(p)}
                    >
                      <Ionicons name="flash-outline" size={16} color="#fff" />
                      <Text style={styles.buttonText}>  Mua ngay</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

// 🎨 Style
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3F6FB" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    backgroundColor: "#1E2A78",
    paddingVertical: 25,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  welcome: { color: "#fff", fontSize: 20, fontWeight: "700" },
  subText: { color: "#D9E2F0", fontSize: 13, marginTop: 3 },
  searchContainer: { marginTop: -18, paddingHorizontal: 20 },
  searchBox: {
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    paddingHorizontal: 15,
    paddingVertical: 10,
    elevation: 4,
  },
  searchInput: { flex: 1, fontSize: 15, color: "#333" },
  banner: {
    width,
    height: 200,
    borderRadius: 14,
    marginTop: 10,
  },
  dots: { flexDirection: "row", justifyContent: "center", marginVertical: 10 },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#C4D0E3",
    marginHorizontal: 4,
  },
  activeDot: { backgroundColor: "#00B8D9" },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1E2A78",
    marginLeft: 18,
    marginTop: 18,
    marginBottom: 10,
  },
  categoryRow: { paddingHorizontal: 15, paddingBottom: 10 },
  categoryCard: { alignItems: "center", marginRight: 18, width: 70 },
  categoryCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  categoryIcon: { width: 45, height: 45, borderRadius: 25 },
  categoryName: {
    fontSize: 12,
    color: "#55627A",
    textAlign: "center",
    marginTop: 5,
  },
  categoryNameActive: { color: "#00B8D9", fontWeight: "700" },
  productGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    paddingBottom: 40,
  },
  productCard: {
    width: "47%",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    overflow: "hidden",
    padding: 10,
    marginBottom: 15,
    elevation: 3,
  },
  productImage: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    marginBottom: 10,
  },
  productName: { fontSize: 13, color: "#333", fontWeight: "500" },
  productPrice: { fontSize: 15, fontWeight: "700", color: "#00B8D9", marginTop: 4 },
  actionColumn: {
    flexDirection: "column",
    alignItems: "stretch",
    gap: 6,
    marginTop: 8,
  },
  button: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 9,
    borderRadius: 8,
  },
  addButton: {
    backgroundColor: "#1E2A78",
  },
  buyButton: {
    backgroundColor: "#00B8D9",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 13,
  },
});

import React, { useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import { AppContext } from "../hook/Appcontext";

export default function Profile() {
  const { user, logout } = useContext(AppContext);
  const router = useRouter();

  const handleLogout = () => {
    Alert.alert("Đăng xuất", "Bạn có chắc muốn đăng xuất?", [
      { text: "Hủy", style: "cancel" },
      { text: "Đăng xuất", onPress: logout },
    ]);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* ====== Header người dùng ====== */}
      <View style={styles.header}>
        <View style={styles.avatarBox}>
          {user?.avatar ? (
            <Image source={{ uri: user.avatar }} style={styles.avatarImage} />
          ) : (
            <Text style={styles.avatarLetter}>
              {user?.name?.[0]?.toUpperCase() || "U"}
            </Text>
          )}
        </View>

        <Text style={styles.name}>{user?.name || "Người dùng"}</Text>
        {user?.email && <Text style={styles.email}>{user.email}</Text>}
        {user?.phone && <Text style={styles.info}>📞 {user.phone}</Text>}
      </View>

      {/* ====== Tùy chọn tài khoản ====== */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tài khoản của tôi</Text>
        <Option
          title="👤 Cập nhật thông tin"
          onPress={() => router.push("/user/edit")}
        />
        <Option
          title="🔒 Đổi mật khẩu"
          onPress={() => router.push("/user/change-password")}
        />
      </View>

      {/* ====== Tùy chọn mua sắm ====== */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Đơn hàng & Mua sắm</Text>
        <Option
          title="🛍️ Lịch sử đơn hàng"
          onPress={() => router.push("/order")}
        />
      </View>

      {/* ====== Hỗ trợ & Cài đặt ====== */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Hỗ trợ & Cài đặt</Text>
        <Option
          title="📞 Trung tâm hỗ trợ"
          onPress={() =>
            Alert.alert("Liên hệ hỗ trợ", "Email: hotro@shopmhp.vn")
          }
        />
        <Option
          title="⚙️ Cài đặt ứng dụng"
          onPress={() => Alert.alert("Cài đặt", "Chức năng đang phát triển")}
        />
        <Option
          title="❓ Giới thiệu ứng dụng"
          onPress={() => Alert.alert("Giới thiệu", "Shop MHP Premium 2025")}
        />
      </View>

      {/* ====== Nút đăng xuất ====== */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Đăng xuất</Text>
      </TouchableOpacity>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

// ====== Component phụ ======
const Option = ({ title, onPress }) => (
  <TouchableOpacity style={styles.option} onPress={onPress} activeOpacity={0.7}>
    <Text style={styles.optionText}>{title}</Text>
    <Text style={styles.optionArrow}>›</Text>
  </TouchableOpacity>
);

// ====== Style ======
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3F6FB" },

  header: {
    alignItems: "center",
    backgroundColor: "#1E2A78",
    paddingVertical: 40,
    borderBottomLeftRadius: 35,
    borderBottomRightRadius: 35,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  avatarBox: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    marginBottom: 10,
    borderWidth: 3,
    borderColor: "#00B8D9",
  },
  avatarImage: { width: "100%", height: "100%", resizeMode: "cover" },
  avatarLetter: { fontSize: 40, fontWeight: "700", color: "#1E2A78" },
  name: { fontSize: 22, fontWeight: "700", color: "#fff", marginTop: 4 },
  email: { fontSize: 14, color: "#C8D6F1", marginTop: 4 },
  info: { color: "#C8D6F1", marginTop: 2, fontSize: 13 },

  section: {
    backgroundColor: "#fff",
    marginHorizontal: 15,
    marginTop: 15,
    borderRadius: 16,
    paddingVertical: 8,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1E2A78",
    marginTop: 10,
    marginLeft: 20,
    marginBottom: 6,
  },
  option: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#EDF0F6",
  },
  optionText: { fontSize: 15, color: "#333", fontWeight: "500" },
  optionArrow: { fontSize: 20, color: "#A0AEC0" },

  logoutButton: {
    marginTop: 30,
    marginHorizontal: 20,
    backgroundColor: "#00B8D9",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#1E2A78",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  logoutText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});
